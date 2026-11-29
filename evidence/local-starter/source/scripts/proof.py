#!/usr/bin/env python3
"""Run and verify a real local working-tree regression. Standard library only.

No network, credentials, remote compute, publishing or media generation.
Receipts detect changes to retained bytes; they are not signed attestations.
"""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
import hashlib
import json
import os
from pathlib import Path
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import time
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "examples" / "working-tree-proof"
GOOD = "return finished_at - queued_at  # total elapsed includes queue"
BAD = "return finished_at - started_at  # intentional demo regression"
SOURCE_PATHS = (
    "examples/working-tree-proof/app.py",
    "examples/working-tree-proof/test_app.py",
    "scripts/proof.py",
    ".depot/workflows/proof.yml",
)


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def stamps() -> dict:
    now = datetime.now(timezone.utc)
    return {
        "utc": now.strftime("%Y/%m/%d %H:%M:%S UTC"),
        "melbourne": now.astimezone(ZoneInfo("Australia/Melbourne")).strftime(
            "%Y/%m/%d %H:%M:%S %Z (Australia/Melbourne)"
        ),
    }


def execute(args: list[str], cwd: Path, *, check: bool = True) -> subprocess.CompletedProcess:
    env = dict(os.environ, PYTHONDONTWRITEBYTECODE="1")
    result = subprocess.run(args, cwd=cwd, env=env, stdout=subprocess.PIPE,
                            stderr=subprocess.STDOUT, text=True, timeout=60)
    if check and result.returncode:
        raise RuntimeError(f"Command failed: {args[0]}\n{result.stdout}")
    return result


def git(work: Path, *args: str) -> str:
    return execute(["git", "-c", "core.hooksPath=/dev/null", "-c",
                    "commit.gpgsign=false", *args], work).stdout.strip()


def source_identity() -> dict:
    files = {name: sha((ROOT / name).read_bytes()) for name in SOURCE_PATHS}
    digest = sha(json.dumps(files, sort_keys=True, separators=(",", ":")).encode())
    head = execute(["git", "rev-parse", "HEAD"], ROOT, check=False)
    return {
        "snapshot_sha256": digest,
        "files": files,
        "lab_git_commit": head.stdout.strip() if head.returncode == 0 else None,
        "identity_note": "File hashes identify these exact working-tree inputs. A commit alone is insufficient.",
    }


def job(directory: Path = FIXTURE) -> int:
    print("Synthetic timeline test; output below is actual test execution.", flush=True)
    print(f"Python {platform.python_version()} | {platform.system()} {platform.machine()}", flush=True)
    print(f"app.py sha256={sha((directory / 'app.py').read_bytes())}", flush=True)
    result = execute([sys.executable, "-B", "-m", "unittest", "-v", "test_app.py"],
                     directory, check=False)
    print(result.stdout, end="", flush=True)
    return result.returncode


def change(broken: bool) -> None:
    path = FIXTURE / "app.py"
    original = path.read_text()
    old, new = (GOOD, BAD) if broken else (BAD, GOOD)
    if original.count(old) != 1:
        raise ValueError("Expected demo line is absent or ambiguous; refusing to overwrite an unrelated edit.")
    path.write_text(original.replace(old, new, 1))
    print("Introduced one uncommitted demo regression." if broken else "Restored the one demo line; no commit made.")


def run(output: Path) -> Path:
    if sys.version_info < (3, 11):
        raise RuntimeError("Python 3.11+ is required")
    if shutil.which("git") is None:
        raise RuntimeError("Git is required for the real uncommitted-diff proof")
    if output.exists():
        raise ValueError(f"Output already exists: {output}. Use a new path to retain earlier runs.")
    if GOOD not in (FIXTURE / "app.py").read_text():
        raise ValueError("Start from the fixed fixture; run the documented fix command first.")
    output.mkdir(parents=True)
    started_at, timer = stamps(), time.perf_counter()
    source = source_identity()
    artifacts: list[dict] = []

    def retain(name: str, data: bytes) -> dict:
        path = output / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        item = {"path": name, "sha256": sha(data), "bytes": len(data)}
        artifacts.append(item)
        return item

    for name in SOURCE_PATHS:
        retain("source/" + name, (ROOT / name).read_bytes())
    phases = []
    with tempfile.TemporaryDirectory(prefix="educator-proof-") as tmp:
        work = Path(tmp)
        for name in ("app.py", "test_app.py"):
            shutil.copyfile(FIXTURE / name, work / name)
        # Empty template and disabled hooks keep the fixture independent of user hooks.
        execute(["git", "init", "--quiet", "--template=", "--initial-branch=proof"], work)
        git(work, "add", "app.py", "test_app.py")
        git(work, "-c", "user.name=Educator Lab Fixture", "-c",
            "user.email=fixture@invalid.example", "commit", "--quiet", "-m", "Synthetic known-good baseline")
        baseline_head = git(work, "rev-parse", "HEAD")
        original = (work / "app.py").read_text()
        for label, expected in (("baseline", 0), ("regression", 1), ("fixed", 0)):
            if label == "regression":
                (work / "app.py").write_text(original.replace(GOOD, BAD, 1))
            elif label == "fixed":
                (work / "app.py").write_text(original)
            patch = git(work, "diff", "--binary", "HEAD")
            status = git(work, "status", "--porcelain")
            before = stamps()
            phase_timer = time.perf_counter()
            result = execute([sys.executable, "-B", "-m", "unittest", "-v", "test_app.py"],
                             work, check=False)
            duration = time.perf_counter() - phase_timer
            log = retain(f"{label}.log", result.stdout.encode())
            diff = retain(f"{label}.patch", patch.encode())
            app = retain(f"{label}.app.py", (work / "app.py").read_bytes())
            phase = {
                "name": label, "exit_code": result.returncode, "expected_exit_code": expected,
                "expectation_met": result.returncode == expected,
                "fixture_head": git(work, "rev-parse", "HEAD"),
                "working_tree_status": status, "started_at": before, "finished_at": stamps(),
                "execution_seconds": round(duration, 6), "queue_seconds": None,
                "log": log["path"], "patch": diff["path"], "app": app["path"],
            }
            phases.append(phase)
            print(f"[{label}] actual exit={result.returncode}; expected={expected}; {duration:.3f}s")
            print(result.stdout, end="")
    receipt = {
        "schema_version": 1, "kind": "local-working-tree-replay", "run_id": output.name,
        "status": "passed" if all(p["expectation_met"] for p in phases) else "failed",
        "claim_scope": "Local synthetic fixture only; no Depot run, speed comparison, video or human replay.",
        "remote": {"status": "unverified", "provider": "Depot CI", "run_id": None, "run_url": None},
        "source": source, "fixture_baseline_commit": baseline_head,
        "environment": {
            "python": sys.version, "git": execute(["git", "--version"], ROOT).stdout.strip(),
            "os": platform.platform(), "architecture": platform.machine(),
            "logical_cpu_count": os.cpu_count(), "hardware_equivalence": "not established",
            "region": None, "depot_cli": "not invoked", "dependencies": "Python standard library only",
        },
        "cache": {"intended": "not benchmarked", "observed": "not measured"},
        "started_at": started_at, "finished_at": stamps(),
        "total_harness_seconds": round(time.perf_counter() - timer, 6),
        "measurement_note": "Wall duration of local test processes, not provider performance. Queue is unobserved.",
        "cost": {"currency": None, "actual": None, "estimated": None,
                 "external_billable_calls": 0, "note": "No external calls; local compute cost unmeasured."},
        "phases": phases, "artifacts": artifacts,
        "independent_replay": {"status": "pending", "reviewer": None},
        "human_recording": {"status": "pending", "uncut_seconds": None},
        "approval": None, "publication_receipt": None,
        "integrity_limit": "Unsigned local manifest: hashes detect edited bytes, not fabrication by an author.",
    }
    path = output / "receipt.json"
    path.write_text(json.dumps(receipt, indent=2) + "\n")
    verify(path)
    print(f"\nReceipt: {path}\nLOCAL VERIFIED / DEPOT REMOTE UNVERIFIED")
    return path


def verify(path: Path) -> dict:
    data = json.loads(path.read_text())
    if data.get("schema_version") != 1 or data.get("kind") != "local-working-tree-replay":
        raise ValueError("Unsupported receipt")
    if data.get("remote") != {"status": "unverified", "provider": "Depot CI", "run_id": None, "run_url": None}:
        raise ValueError("A local fixture cannot assert remote verification")
    phases = data.get("phases", [])
    if [p.get("name") for p in phases] != ["baseline", "regression", "fixed"]:
        raise ValueError("Expected all three retained phases in order")
    if [p.get("exit_code") for p in phases] != [0, 1, 0] or data.get("status") != "passed":
        raise ValueError("Expected actual pass-fail-pass exits")
    base = path.parent.resolve()
    observed = {}
    for item in data.get("artifacts", []):
        relative = Path(item["path"])
        target = (base / relative).resolve()
        if relative.is_absolute() or not target.is_relative_to(base) or target.is_symlink():
            raise ValueError("Unsafe artifact path")
        if item["path"] in observed:
            raise ValueError("Duplicate artifact path")
        raw = target.read_bytes()
        if sha(raw) != item["sha256"] or len(raw) != item["bytes"]:
            raise ValueError(f"Artifact integrity mismatch: {item['path']}")
        observed[item["path"]] = raw
    source_files = data["source"]["files"]
    if set(source_files) != set(SOURCE_PATHS):
        raise ValueError("Missing source identities")
    for name, digest in source_files.items():
        if sha(observed["source/" + name]) != digest:
            raise ValueError("Source identity mismatch")
    if sha(json.dumps(source_files, sort_keys=True, separators=(",", ":")).encode()) != data["source"]["snapshot_sha256"]:
        raise ValueError("Snapshot identity mismatch")
    if any(p["fixture_head"] != data["fixture_baseline_commit"] for p in phases):
        raise ValueError("The fixture commit changed between phases")
    if phases[0]["working_tree_status"] or phases[2]["working_tree_status"]:
        raise ValueError("Known-good and restored phases must be clean")
    if "app.py" not in phases[1]["working_tree_status"]:
        raise ValueError("No uncommitted regression recorded")
    for p in phases:
        if p["log"] not in observed or p["patch"] not in observed or p["app"] not in observed:
            raise ValueError("Phase artifact is not hashed")
        if p["execution_seconds"] < 0:
            raise ValueError("Invalid elapsed measurement")
    failed_log = observed[phases[1]["log"]].decode()
    if "test_elapsed_includes_queue" not in failed_log or "FAILED (failures=1)" not in failed_log:
        raise ValueError("Expected the named assertion failure, not a crash or skipped check")
    if BAD.encode() not in observed[phases[1]["app"]] or GOOD.encode() not in observed[phases[2]["app"]]:
        raise ValueError("Expected regression and repaired source")
    if observed[phases[0]["app"]] != observed[phases[2]["app"]]:
        raise ValueError("Fixed source differs from baseline")
    if not observed[phases[1]["patch"]] or observed[phases[0]["patch"]] or observed[phases[2]["patch"]]:
        raise ValueError("Unexpected working-tree diff sequence")
    return data


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    r = sub.add_parser("run", help="Retain actual local pass-fail-pass in an isolated Git fixture")
    r.add_argument("--output", type=Path, default=None)
    v = sub.add_parser("verify", help="Verify the retained bytes and local proof structure")
    v.add_argument("receipt", type=Path)
    for name in ("job", "break", "fix", "fingerprint"):
        sub.add_parser(name)
    args = parser.parse_args()
    try:
        if args.command == "run":
            name = datetime.now(timezone.utc).strftime("run-%Y%m%dT%H%M%S-%fZ")
            run(args.output or ROOT / ".lab-runs" / name)
        elif args.command == "verify":
            verify(args.receipt)
            print("Receipt integrity and local pass-fail-pass verified; authenticity and human replay remain separate.")
        elif args.command == "job":
            return job()
        elif args.command in ("break", "fix"):
            change(args.command == "break")
        else:
            print(json.dumps(source_identity(), indent=2))
        return 0
    except (ValueError, KeyError, OSError, RuntimeError, subprocess.TimeoutExpired) as error:
        print(f"Proof error: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
