#!/usr/bin/env python3
"""Exercise one disposable job across two local replicas and an explicit stop command."""
import argparse
from collections import Counter
import http.client
import json
import secrets
import subprocess
import time
from urllib.parse import urlparse


def request(base, path, method="GET"):
    target = urlparse(base)
    connection = http.client.HTTPConnection(target.hostname, target.port, timeout=2.5)
    try:
        connection.request(method, path)
        response = connection.getresponse()
        try:
            data = json.loads(response.read())
        except (ValueError, UnicodeError):
            data = {}
        return response.status, data
    except (OSError, http.client.HTTPException):
        return 0, {}
    finally:
        connection.close()


def expect(condition, message):
    if not condition:
        raise SystemExit(message)


def run(first, second, stop):
    job = "release-" + secrets.token_hex(5)
    path = "/api/jobs/" + job
    expected = [{"step": step, "sequence": n} for n, step in enumerate(
        ("intake", "build", "inspect", "complete"), start=1
    )]
    expect(request(first, path) == (200, {"id": job, "saved": []}), "First replica is unavailable")
    wrong_status, _ = request(first, path + "/steps/build", "POST")
    expect(wrong_status == 409, "An out-of-order checkpoint must be rejected")
    for step in ("intake", "build"):
        status, result = request(first, path + "/steps/" + step, "POST")
        expect(status == 200 and not result.get("replayed"), f"{step} was not saved")
    before = {"id": job, "saved": expected[:2]}
    expect(request(second, path) == (200, before), "Second replica did not observe both checkpoints")
    print(json.dumps({"event": "before-stop", **before}), flush=True)

    began = time.monotonic()
    subprocess.run(stop, check=True, timeout=25)
    stopped_by = min(time.monotonic() + 7, began + 32)
    while request(first, "/")[0] == 200:
        expect(time.monotonic() < stopped_by, "The first replica still serves HTTP after the stop command")
        time.sleep(0.3)
    responses = Counter()
    deadline = began + 55
    while time.monotonic() < deadline:
        status, state = request(second, path)
        if status == 200:
            expect(state == before, "Recovered state differs from acknowledged state")
            break
        responses[status or "no-response"] += 1
        time.sleep(0.4)
    else:
        raise SystemExit("The second replica did not recover within 55 seconds")
    print(json.dumps({"event": "recovered", **state, "elapsedSeconds": round(time.monotonic() - began, 2),
                      "unavailableReads": {str(key): count for key, count in responses.items()}}), flush=True)

    for step in ("inspect", "complete"):
        status, result = request(second, path + "/steps/" + step, "POST")
        expect(status == 200 and not result.get("replayed"), f"{step} did not save after failover")
    status, result = request(second, path + "/steps/complete", "POST")
    expect(status == 200 and result.get("replayed") and result.get("saved") == expected,
           "A repeat request changed completed state")
    print(json.dumps({"event": "complete", **result, "outOfOrderStatus": wrong_status}), flush=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("first")
    cli.add_argument("second")
    cli.add_argument("stop", nargs=argparse.REMAINDER, help="explicit command to stop the first lab replica")
    args = cli.parse_args()
    stop = args.stop[1:] if args.stop[:1] == ["--"] else args.stop
    if not stop or any(urlparse(url).hostname != "127.0.0.1" or urlparse(url).scheme != "http"
                       for url in (args.first, args.second)):
        cli.error("provide two HTTP loopback URLs and the stop command")
    if (urlparse(args.first).port or 80) == (urlparse(args.second).port or 80):
        cli.error("the two replica ports must differ")
    run(args.first, args.second, stop)
