"""Replay isolated laptop, agent and CI workspaces on one local host.

python3 replay.py --second-node /absolute/path/to/another/node
python3 replay.py --uncached
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import time

ROOT = Path(__file__).resolve().parent
CACHE = Path(".turbo/cache")


def run(workspace, *args, env=None):
    started = time.perf_counter()
    output = subprocess.run(args, cwd=workspace, env=env, check=True, text=True,
                            stdout=subprocess.PIPE, timeout=90)
    return output.stdout.strip(), round((time.perf_counter() - started) * 1000, 2)


def digest(path):
    with path.open("rb") as source:
        return hashlib.file_digest(source, "sha256").hexdigest()


def size(folder):
    return sum(p.stat().st_size for p in folder.rglob("*") if p.is_file())


def copy_cache(source, destination):
    started = time.perf_counter()
    shutil.copytree(source, destination, dirs_exist_ok=True)
    return round((time.perf_counter() - started) * 1000, 2)


def rewrite(path, old, new):
    source = path.read_text()
    if source.count(old) != 1:
        raise ValueError(f"Expected a single {old!r} in {path.name}")
    path.write_text(source.replace(old, new))


def replay(root, options):
    fixture = root / "install"
    fixture.mkdir()
    for file in ("package.json", "package-lock.json", ".gitignore", "turbo.json"):
        shutil.copyfile(ROOT / file, fixture / file)
    shutil.copytree(ROOT / "packages", fixture / "packages",
                    ignore=shutil.ignore_patterns("node_modules", ".turbo", "dist"))
    npm = shutil.which("npm")
    node = Path(run(fixture, "node", "-p", "process.execPath")[0])
    if not npm:
        raise RuntimeError("Install npm before running the fixture")
    _, install_ms = run(fixture, npm, "ci", "--ignore-scripts", "--no-audit", "--no-fund")
    print(json.dumps({"npm": run(fixture, npm, "-v")[0], "installMs": install_ms,
                      "lock": digest(fixture / "package-lock.json"),
                      "turbo": run(fixture, "node_modules/.bin/turbo", "--version")[0]}))
    store = root / "trusted-writer"
    store.mkdir()
    validated = {}
    card_keys = {}

    def trial(name, expected, *, runtime=node, verdict="ready", title="Release",
              label="Verified", mode="local:r", omitted=False, stale=False):
        working = root / name
        shutil.copytree(fixture, working, symlinks=True)
        # Resolve the actual runtime used inside npm tasks, including a second Node installation.
        env = dict(PATH=f"{runtime.parent}:{os.environ['PATH']}", HOME=str(working.parent),
                   VERDICT=verdict, TURBO_TELEMETRY_DISABLED="1")
        version = run(working, runtime, "--version")[0]
        env["NODE_TOOLCHAIN"] = version
        rewrite(working / "packages/card/build.mjs", '"Release"', json.dumps(title))
        rewrite(working / "packages/label/build.mjs", '"Verified"', json.dumps(label))
        if omitted:
            rewrite(working / "turbo.json", '"env"', '"passThroughEnv"')
        cache = working / CACHE
        download_ms = copy_cache(store, cache) if mode != "local:" else 0
        _, build_ms = run(working, "node_modules/.bin/turbo", "run", "build",
                          "--summarize", "--cache=" + mode, env=env)
        summary, = (working / ".turbo/runs").glob("*.json")
        tasks = json.loads(summary.read_text())["tasks"]
        outcomes = {t["package"].split("/")[-1]: t["cache"]["status"] for t in tasks}
        if outcomes != dict(zip(("label", "card"), expected, strict=True)):
            raise AssertionError((name, outcomes, expected))
        card = working / "packages/card/dist/index.html"
        data = json.loads((working / "packages/label/dist/label.json").read_text())
        if data["runtime"] != version:
            raise AssertionError((version, data))
        wanted = label if verdict == "ready" else "Hold"
        if card.read_text() != f"<h1>{title}</h1><strong>{label if stale else wanted}</strong>":
            raise AssertionError((name, card.read_text(), wanted))
        upload_ms = copy_cache(cache, store) if mode == "local:rw" else 0
        validated[name] = digest(card)
        card_keys[name] = next(t["hash"] for t in tasks if t["package"] == "@fixture/card")
        timings = {t["package"]: t["execution"]["endTime"] - t["execution"]["startTime"] for t in tasks}
        print(json.dumps({"case": name, "node": version, "verdict": verdict,
                          "keys": {t["package"]: t["hash"] for t in tasks}, "observed": outcomes,
                          "taskMs": timings, "readCopyMs": download_ms, "writeCopyMs": upload_ms, "buildMs": build_ms,
                          "cacheBytes": size(store), "output": card.read_text(), "stale": stale,
                          "sha256": validated[name]}), flush=True)

    cold = ("MISS", "MISS")
    warm = ("HIT", "HIT")
    if options.uncached:
        trial("bypass", cold, mode="local:", verdict="held")
        return
    trial("laptop", cold, mode="local:rw")
    trial("agent", warm)
    trial("ci", warm)
    trial("source", ("HIT", "MISS"), title="Candidate")
    trial("dependency", cold, label="Ready")
    if options.second_node:
        second = options.second_node.expanduser().resolve(strict=True)
        if run(root, second, "-v")[0] == run(root, node, "-v")[0]:
            raise ValueError("Choose a different Node version")
        trial("toolchain", cold, runtime=second)
    else:
        print(json.dumps({"toolchainTest": "skipped", "reason": "Supply --second-node"}))
    trial("clean", cold, mode="local:")
    trial("bad-writer", ("HIT", "MISS"), omitted=True, mode="local:rw")
    trial("bad-read", warm, omitted=True, verdict="held", stale=True)
    trial("rebuild", cold, mode="local:", verdict="held")
    trial("correct-key", ("HIT", "MISS"), verdict="held")
    if card_keys["bad-writer"] != card_keys["bad-read"] or card_keys["correct-key"] == card_keys["bad-read"]:
        raise AssertionError("Expected a collision followed by a new key")
    if len({validated[k] for k in ("laptop", "agent", "ci", "clean", "bad-read")}) != 1:
        raise AssertionError("Expected identical original bytes, including the deliberately stale copy")
    if validated["rebuild"] != validated["correct-key"] or validated["rebuild"] == validated["bad-read"]:
        raise AssertionError("Recovery did not produce the held card")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--second-node", type=Path)
    parser.add_argument("--uncached", action="store_true")
    with tempfile.TemporaryDirectory(prefix="maestro-cache-") as folder:
        replay(Path(folder), parser.parse_args())
