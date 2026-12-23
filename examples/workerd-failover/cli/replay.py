"""make checkpoint-replay (macOS/Linux, Python 3.11+, Node 22.23+, pnpm 10).

Can a retry after restart save a second build? Inspect saved and replayed.
A SQLite Durable Object should restore two rows and finish with four.
This tests one local runtime, without a Cloudflare account or cluster.

Configuration reference: https://developers.cloudflare.com/cf/wrangler/migrate/
"""
from contextlib import contextmanager
import http.client
import json
import os
from pathlib import Path
import shutil
import signal
import socket
import subprocess
import tempfile
import time

ROOT = Path(__file__).resolve().parent


def request(port, path, method="GET"):
    client = http.client.HTTPConnection("127.0.0.1", port, timeout=3)
    try:
        client.request(method, path)
        response = client.getresponse()
        return response.status, response.read()
    finally:
        client.close()


@contextmanager
def server(workspace):
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    process = subprocess.Popen(
        [workspace / "node_modules/.bin/cf", "dev", "--", "--ip", "127.0.0.1", "--port", str(port)], cwd=workspace,
        start_new_session=True,
    )
    try:
        deadline = time.monotonic() + 25
        while time.monotonic() < deadline:
            if process.poll() is not None:
                raise RuntimeError(f"cf dev exited with {process.returncode}")
            try:
                status, panel = request(port, "/")
            except ConnectionRefusedError:
                time.sleep(0.2)
                continue
            if status != 200 or b"<title>Durable Job Lab</title>" not in panel:
                raise RuntimeError("Missing job panel")
            yield port
            return
        raise TimeoutError("No local job panel within 25 seconds")
    finally:
        try:
            os.killpg(process.pid, signal.SIGTERM)
        except ProcessLookupError:
            pass
        try:
            process.wait(timeout=10)
        except subprocess.TimeoutExpired:
            os.killpg(process.pid, signal.SIGKILL)
            process.wait()
            raise


def check(port, step, status, **expected):
    path = "/api/jobs/checkpoint"
    if step:
        path += f"/steps/{step}"
    code, body = request(port, path, "POST" if step else "GET")
    data = json.loads(body)
    print(code, data, flush=True)
    if code != status or any(data.get(key) != value for key, value in expected.items()):
        raise RuntimeError(f"{path} expected {status} and {expected}")


def run(workspace):
    for name in ("package.json", "pnpm-lock.yaml"):
        shutil.copyfile(ROOT / name, workspace / name)
    for name in ("worker.mjs", "panel.mjs", "wrangler.json"):
        shutil.copyfile(ROOT.parent / "app" / name, workspace / name)
    subprocess.run(["pnpm", "install", "--frozen-lockfile"], cwd=workspace, check=True)
    subprocess.run(["pnpm", "run", "preview"], cwd=workspace, check=True)
    (workspace / "wrangler.json").unlink()
    # The container reads panel.mjs directly. The generated noBundle build omits it.
    shutil.copyfile(ROOT / "cloudflare.config.ts", workspace / "cloudflare.config.ts")
    for command in ("build", "dry-run"):
        subprocess.run(["pnpm", "run", command], cwd=workspace, check=True)
    saved = []
    with server(workspace) as port:
        check(port, None, 200, saved=[])
        check(port, "build", 409, expected="intake", saved=[])
        for step in ("intake", "build"):
            saved.append(dict(step=step, sequence=len(saved) + 1))
            check(port, step, 200, replayed=False, saved=saved)
    with server(workspace) as port:
        check(port, None, 200, saved=saved)
        check(port, "build", 200, replayed=True, saved=saved)
        for step in ("inspect", "complete"):
            saved.append(dict(step=step, sequence=len(saved) + 1))
            check(port, step, 200, replayed=False, saved=saved)
        check(port, None, 200, saved=saved)


if __name__ == "__main__":
    started = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="cf-job-") as folder:
        run(Path(folder))
    print(json.dumps({"checkpoints": 4, "restarts": 1, "duplicateWrites": 0,
                      "elapsedSeconds": round(time.monotonic() - started, 2)}))
