"""Local CI workshop. Use a fresh directory per invocation. All times in seconds."""
from argparse import ArgumentParser
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
from pathlib import Path
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from secrets import token_hex
from time import perf_counter as now
import json
import shutil
import subprocess as sub
import xml.etree.ElementTree as ET

HERE = Path(__file__).resolve().parent


def plan(names, n, history):
    if not names or len(set(names)) != len(names) or not 1 <= n <= len(names):
        raise ValueError("Invalid candidate list or shard count")
    if not set(names).issubset(history):
        # First run or renamed test. Use contiguous equal counts until timings exist.
        return [names[i*len(names)//n:(i+1)*len(names)//n] for i in range(n)], "count"
    groups = [[] for _ in range(n)]
    for name in sorted(names, key=history.get, reverse=True):
        min(groups, key=lambda group: (sum(history[x] for x in group), len(group))).append(name)
    return groups, "history"


def run(root, n, history=None, broken=False, rename=False):
    start = now()
    root = root.resolve()
    root.mkdir(parents=True)
    store = root / "reports"
    store.mkdir()
    for name in ("fixture.cjs", "splice.js"):
        shutil.copyfile(HERE / name, root / name)
    src = root / "splice.js"
    if broken:
        original = src.read_text()
        src.write_text(original.replace("number(40, bytes);", "number(40, bytes - 2);"))
        if original == src.read_text():
            raise RuntimeError("The failure fixture changed")
    discovery = ["node", "fixture.cjs", "--list"]
    names = json.loads(sub.check_output(discovery, cwd=root))
    if rename:
        names[names.index("clock")] = "sample_clock"
    groups, policy = plan(names, n, history or {})
    if sorted(sum(groups, [])) != sorted(names):
        raise ValueError("Candidate coverage changed")
    key = token_hex(24)
    routes = {f"/{key}/{i}":store / f"{i}.xml" for i in range(n)}

    class Collector(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_POST(self):
            path = routes.get(self.path)
            size = self.headers.get("Content-Length", "")
            if not path or not size.isdecimal() or not 0 < int(size) <= 1048576:
                return self.send_error(400)
            self.connection.settimeout(3)
            data = self.rfile.read(int(size))
            if len(data) != int(size):
                return self.send_error(400)
            try:
                with path.open("xb") as report:
                    report.write(data)
            except FileExistsError:
                return self.send_error(409)
            self.send_response(201)
            self.end_headers()

    server = ThreadingHTTPServer(("127.0.0.1", 0), Collector)
    receiver = Thread(target=server.serve_forever, args=(0.01,), daemon=True)
    receiver.start()
    ready = now()

    def worker(index):
        began = now()
        directory = root / str(index)
        directory.mkdir()
        for name in ("fixture.cjs", "splice.js"):
            shutil.copyfile(root / name, directory / name)
        command = ["node", "--test-reporter=junit", "fixture.cjs", *groups[index]]
        executing = now()
        job = sub.run(command, cwd=directory, capture_output=True)
        finished = now()
        (directory / "stderr.txt").write_bytes(job.stderr)
        report = directory / "junit.xml"
        report.write_bytes(job.stdout)
        # Publish even a failed job's report to the local collector.
        dest = store / f"{index}.xml"
        client = HTTPConnection(*server.server_address, timeout=5)
        try:
            client.request("POST", f"/{key}/{index}", body=report.read_bytes())
            status = client.getresponse().status
        finally:
            client.close()
        if status != 201 or dest.read_bytes() != job.stdout:
            raise RuntimeError("Report upload failed")
        timings, failures = {}, []
        try:
            for case in ET.parse(dest).iter("testcase"):
                name = case.attrib["name"]
                if name in timings or len(case):
                    failures.append(name)
                timings[name] = float(case.attrib["time"])
        except (ET.ParseError, ValueError, KeyError):
            failures.append("invalid JUnit")
        if sorted(timings) != sorted(groups[index]):
            failures.append("incomplete JUnit")
        end = now()
        return dict(command=command, queue=began-ready, setup=executing-began, runtime=finished-executing,
                    transfer=end-finished, elapsed=end-ready, compute=end-began, code=job.returncode,
                    http_status=status, report=str(dest.relative_to(root)), failures=failures, timings=timings)

    try:
        with ThreadPoolExecutor(n) as pool:
            jobs = list(pool.map(worker, range(n)))
    finally:
        server.shutdown()
        server.server_close()
        receiver.join()
    elapsed = now()-start
    ok = all(not job["failures"] and job["code"] == 0 for job in jobs)
    receipt = dict(node=sub.check_output(["node","--version"], text=True).strip(), discovery=discovery,
                   inputs={f.name: sha256(f.read_bytes()).hexdigest() for f in (src,root/"fixture.cjs",Path(__file__))},
                   synthetic=True, candidates=names, policy=policy, history=history, jobs=jobs,
                   slowest=max(range(n), key=lambda i: jobs[i]["elapsed"]), wall=elapsed,
                   compute=sum(j["compute"] for j in jobs), ok=ok)
    (root/"receipt.json").write_text(json.dumps(receipt, indent=2))
    print(root.name, policy, "jobs", n, "wall", round(elapsed,3), "sum", round(receipt["compute"],3),
          "PASS" if ok else "FAIL", [j["failures"] for j in jobs], flush=True)
    return receipt


def learned(receipt):
    return {k:v for job in receipt["jobs"] for k,v in job["timings"].items()}


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("--shards", type=int, default=1)
    parser.add_argument("--history", type=Path)
    parser.add_argument("--broken", action="store_true")
    parser.add_argument("--rename", action="store_true")
    args = parser.parse_args()
    prior = learned(json.loads(args.history.read_text())) if args.history else {}
    raise SystemExit(0 if run(args.output,args.shards,prior,args.broken,args.rename)["ok"] else 1)
