"""Replay an actual local cancellation and reconcile archived usage boundaries."""
import hashlib
import json
from pathlib import Path
import platform
import subprocess
import sys
from tempfile import TemporaryDirectory
from time import monotonic

ROOT = Path(__file__).resolve().parents[2]
FIXTURE = ROOT/"examples/working-tree-proof"
COMMAND = [sys.executable, "-B", "-m", "unittest", "-v", "test_app.py"]
WARN, CAP = 0.4, 0.8


def run(folder, change, source):
    (folder/"app.py").write_text(source)
    t0 = monotonic()
    events = []
    with subprocess.Popen(COMMAND, cwd=folder, stdout=subprocess.PIPE, stderr=subprocess.STDOUT) as job:
        try:
            log = job.communicate(timeout=WARN)[0]
        except subprocess.TimeoutExpired:
            events.append(["alert", monotonic()-t0])
            try:
                log = job.communicate(timeout=max(0, CAP-(monotonic()-t0)))[0]
            except subprocess.TimeoutExpired:
                events.append(["stop", monotonic()-t0])
                job.kill()
                log = job.communicate()[0]
        ended = job.poll() is not None
    return dict(change=change, events=events, wall_s=monotonic()-t0,
                exit=job.returncode, reaped=ended, assertion="12 != 20" in log.decode(),
                input_sha256=hashlib.sha256(source.encode()).hexdigest())


def trial():
    with TemporaryDirectory() as tmp:
        folder = Path(tmp)
        test = (FIXTURE/"test_app.py").read_bytes()
        (folder/"test_app.py").write_bytes(test)
        app = (FIXTURE/"app.py").read_text()
        rows = [run(folder, "failure", app.replace("finished_at - queued_at", "finished_at - started_at")),
                run(folder, "idle", app+"\nimport time\ntime.sleep(20)\n"),
                run(folder, "restore", app)]
        if not (rows[0]["exit"]==1 and rows[0]["assertion"] and rows[1]["exit"]<0
                and len(rows[1]["events"])==2 and rows[2]["exit"]==0
                and all(r["reaped"] for r in rows)):
            raise RuntimeError(rows)
    return dict(runtime=platform.python_version(), machine=platform.machine(),
                command=["python3",*COMMAND[1:]], test_sha256=hashlib.sha256(test).hexdigest(),
                alert_s=WARN, limit_s=CAP, attempts=rows, workspace_removed=not folder.exists(),
                verified_changes=1, wall_s_per_change=sum(r["wall_s"] for r in rows),
                new_provider_cost_usd=0, operating_cost=None)


def archive():
    directory = ROOT/"evidence"
    mac = json.loads((directory/"composer-build-local.json").read_text())
    trial = json.loads((directory/"depot-trial-20261204.json").read_text())
    runs = trial["runs"][:3]
    remote = runs[2]
    pin = mac["source"]
    if not (remote["commit"]==pin["commit"] and
            remote["pnpm_lock_sha256"]==pin["input_sha256"]["pnpm-lock.yaml"]):
        raise ValueError("source or lock mismatch")
    return dict(source=pin["commit"], local_s=[r["duration_seconds"]["elapsed"] for r in mac["attempts"]],
                depot_s=remote["elapsed_seconds_run_boundary"], github_s=None,
                usage_window_run_ids=[r["run_id"] for r in runs],
                execution_s=sum(r["execution_seconds_run_boundary"] for r in runs),
                period_sandbox_minutes=trial["provider_usage_after"]["organization_sandbox_minutes"],
                allocated_charge=None, verdict="collect")


if __name__ == "__main__":
    print(json.dumps(dict(pilot=trial(), archive=archive()),indent=2))
