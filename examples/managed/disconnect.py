"""Offline customer boundary rehearsal. Writes only a newly created evidence directory."""

import hashlib
import http.server
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request


def digest(data):
    return hashlib.sha256(data).hexdigest()


def main(destination):
    root = Path(destination)
    root.mkdir(mode=0o700, parents=True)
    editor = Path(__file__).resolve().parent.parent / "last-call"
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=editor, text=True).strip()
    master = (editor / "splice.js").read_bytes()
    depot = {"role": "offline fixture", "available": True, "events": []}
    # The dependency is public lab source. Its private endpoint exists only for this exercise.
    pin = digest(master)
    artifact = root / "accepted.js"

    class Dependency(http.server.BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            status = 404
            if self.path == f"/package/{pin}":
                status = 200 if depot["available"] else 503
            self.send_response(status)
            self.end_headers()
            if status == 200:
                self.wfile.write(master)

    service = http.server.HTTPServer(("127.0.0.1", 0), Dependency)
    worker = threading.Thread(target=service.serve_forever, daemon=True)
    worker.start()
    fetch = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    url = f"http://127.0.0.1:{service.server_port}/package/{pin}"

    def trial(label, available, expected):
        start = time.monotonic()
        depot["available"] = available
        event = {"attempt": label, "check": "header", "published": False}
        try:
            with fetch.open(url, timeout=5) as response:
                dependency = response.read()
                event["package"] = response.status
        except urllib.error.HTTPError as error:
            event["package"] = error.code
            event["outcome"] = "hold"
            error.close()
        else:
            if digest(dependency) != pin:
                raise ValueError("Refuse an unpinned package")
            with tempfile.TemporaryDirectory() as scratch:
                folder = Path(scratch)
                (folder / "splice.js").write_bytes(dependency)
                (folder / "fixture.cjs").write_bytes((editor / "fixture.cjs").read_bytes())
                test = subprocess.run(
                    ["node", "fixture.cjs", "header"], cwd=folder, capture_output=True, text=True
                )
                (root / (label + ".log")).write_text(test.stdout + test.stderr)
                event["exit"] = test.returncode
                if test.returncode or "header" not in test.stdout:
                    raise ValueError("Keep the previous dependency. Check the log.")
                event["outcome"] = "eligible"
                if label == "baseline":
                    with artifact.open("xb") as output:
                        output.write(dependency)
                elif dependency != artifact.read_bytes():
                    raise ValueError("Restore or requalify the original")
        event["retained"] = digest(artifact.read_bytes())
        event["elapsed_ms"] = round((time.monotonic() - start) * 1000, 1)
        depot["events"].append(event)
        if event["package"] != expected or event["retained"] != pin:
            raise RuntimeError(event)
        print(label, event["package"], event["outcome"], event["retained"][:12])

    try:
        trial("baseline", True, 200)
        trial("disconnected", False, 503)
        trial("recovered", True, 200)
    finally:
        service.shutdown()
        worker.join()
        service.server_close()
    record = {
        "revision": revision,
        "node": subprocess.check_output(["node", "--version"], text=True).strip(),
        "python": sys.version.split()[0],
        "input_sha256": {name: digest((editor / name).read_bytes()) for name in ("fixture.cjs", "splice.js")},
        "rehearsal_sha256": digest(Path(__file__).read_bytes()),
        "listener_closed": True,
        **depot,
    }
    (root / "evidence.json").write_text(json.dumps(record, indent=2) + "\n")


if __name__ == "__main__":
    main(sys.argv[1])
