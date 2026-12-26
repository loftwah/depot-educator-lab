#!/usr/bin/env python3
"""Replay source, lockfile and base image changes with a disposable local BuildKit."""

import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time
from uuid import uuid4

HERE = Path(__file__).resolve().parent
BASE = "ruby:3.4.8-alpine3.23@sha256:8a8762cf2bbdc1501bd00811d644dbffce2b8801081b7e3295ff4134a42ef0c6"
PATCH_BASE = "ruby:3.4.9-alpine3.23@sha256:5262d250d0f79ce3494377cef4218d983588ef61f857d7387308462a3ec57708"
BUILDKIT = "moby/buildkit:v0.33.1@sha256:cec9f139f45e93c5c69c60f8b07cfad9f43f4ef6b6a6cd917527fea5ff2e3dea"
FIXTURE_FILES = (".dockerignore", "Gemfile", "Gemfile.lock", "app.rb")
# name, Dockerfile suffix, status response, Rack version, base, expected Bundler layer, bypass cache
ATTEMPTS = (
    ("before-cold", "before", "investigating", "3.2.8", BASE, False, False),
    ("before-warm", "before", "investigating", "3.2.8", BASE, True, False),
    ("before-source-edit", "before", "fixed", "3.2.8", BASE, False, False),
    ("after-first", "after", "investigating", "3.2.8", BASE, False, False),
    ("after-warm", "after", "investigating", "3.2.8", BASE, True, False),
    ("after-source-edit", "after", "fixed", "3.2.8", BASE, True, False),
    ("after-lock-edit", "after", "fixed", "3.2.9", BASE, False, False),
    ("after-base-edit", "after", "fixed", "3.2.9", PATCH_BASE, False, False),
    ("after-no-cache", "after", "fixed", "3.2.9", PATCH_BASE, False, True),
)


def docker(*args):
    return subprocess.run(["docker", *args], check=True, text=True, capture_output=True, timeout=240).stdout.strip()


def bundle_layer_cached(raw_events):
    completed = set()
    cached = set()
    for line in raw_events.splitlines():
        if not line.startswith("{"):
            continue
        for vertex in json.loads(line).get("vertexes", []):
            if vertex.get("name", "").endswith(" RUN bundle install"):
                if vertex.get("completed"):
                    completed.add(vertex["digest"])
                if vertex.get("cached"):
                    cached.add(vertex["digest"])
    if len(completed) != 1:
        raise RuntimeError("BuildKit did not report one completed bundle install step")
    return bool(completed & cached)


def run_attempt(context, builder, workspace, report_dir, attempt):
    name, layout, state, rack, base, expected_cache, bypass = attempt
    fixture = workspace / name
    fixture.mkdir()
    for filename in FIXTURE_FILES:
        shutil.copyfile(HERE / filename, fixture / filename)
    app = fixture / "app.rb"
    app.write_text(app.read_text().replace('"investigating"', f'"{state}"'))
    lock = fixture / "Gemfile.lock"
    lock.write_text(lock.read_text().replace("rack (3.2.8)", f"rack ({rack})"))
    dockerfile = HERE / f"Dockerfile.{layout}"
    output = workspace / f"{name}-output"
    flags = ("--no-cache",) if bypass else ()
    command = [
        "docker", "--context", context, "buildx", "build", "--builder", builder,
        "--progress", "rawjson", "--file", str(dockerfile), "--build-arg", f"BASE={base}",
        "--output", f"type=local,dest={output}", *flags, str(fixture),
    ]
    start = time.monotonic()
    print(f"{name:<20} ", end="", flush=True)
    build = subprocess.run(command, text=True, capture_output=True, timeout=240)
    elapsed = round(time.monotonic() - start, 3)
    events = build.stderr
    if report_dir:
        (report_dir / f"{name}.jsonl").write_text(events)
    if build.returncode:
        raise RuntimeError(f"{name} build exited {build.returncode}\n" + "\n".join(events.splitlines()[-14:]))
    response = json.loads((output / "status.json").read_text())
    expected_response = {
        "status": 200, "state": state, "rack": rack,
        "ruby": base.split(":", 1)[1].split("-", 1)[0],
    }
    if response != expected_response:
        raise RuntimeError(f"{name}: expected {expected_response}, got {response}")
    cached = bundle_layer_cached(events)
    if cached != expected_cache:
        raise RuntimeError(f"{name}: expected bundle layer cached={expected_cache}, got {cached}")
    print(f"{'CACHED' if cached else 'RAN':<6} {elapsed:>7.3f}s  HTTP {response['status']}  {state}")
    return {
        "attempt": name,
        "base": base,
        "bundle_install_cached": cached,
        "elapsed_seconds": elapsed,
        "response": response,
        "sha256": {
            path.name: hashlib.sha256(path.read_bytes()).hexdigest()
            for path in (*sorted(fixture.iterdir()), dockerfile)
        },
    }


def replay(report_dir):
    context = docker("context", "show")
    endpoint = docker("context", "inspect", context, "--format", '{{(index .Endpoints "docker").Host}}')
    if not endpoint.startswith(("unix://", "npipe://")):
        raise RuntimeError("Use a local Docker context for this exercise")
    buildx = docker("--context", context, "buildx", "version")
    engine = docker("--context", context, "version", "--format", "{{.Server.Version}} {{.Server.Os}}/{{.Server.Arch}}")
    if report_dir:
        report_dir.mkdir(parents=True)
    builder = f"docker-cache-lab-{uuid4().hex[:12]}"
    print(f"BuildKit builder: {builder}", flush=True)
    try:
        docker("--context", context, "buildx", "create", "--name", builder, "--driver", "docker-container",
               "--driver-opt", f"image={BUILDKIT}", context)
        docker("--context", context, "buildx", "inspect", builder, "--bootstrap")
        with tempfile.TemporaryDirectory(prefix="docker-cache-lab-") as workspace:
            attempts = [
                run_attempt(context, builder, Path(workspace), report_dir, attempt) for attempt in ATTEMPTS
            ]
        if report_dir:
            receipt = {"docker": engine, "buildx": buildx, "buildkit": BUILDKIT, "attempts": attempts}
            (report_dir / "receipt.json").write_text(json.dumps(receipt, indent=2) + "\n")
    finally:
        unwinding = sys.exc_info()[0] is not None
        try:
            docker("--context", context, "buildx", "rm", builder)
        except (OSError, subprocess.SubprocessError) as error:
            if not unwinding:
                raise
            print(f"{builder}: cleanup failed: {error}", file=sys.stderr)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--report-dir", type=Path, help="new directory for the BuildKit logs and JSON receipt")
    args = parser.parse_args()
    try:
        replay(args.report_dir)
    except subprocess.CalledProcessError as error:
        parser.exit(1, (error.stderr or str(error)).strip() + "\n")
    except (OSError, RuntimeError, subprocess.TimeoutExpired, ValueError) as error:
        parser.exit(1, f"{error}\n")


if __name__ == "__main__":
    main()
