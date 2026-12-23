"""Exercise a fixed-destination request broker with two disposable loopback services."""
from contextlib import contextmanager
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from secrets import token_hex
from threading import Thread
from time import perf_counter
import json


@contextmanager
def service(grants):
    events = []

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            self.authorise("read")

        def do_POST(self):
            self.authorise("publish")

        def authorise(self, action):
            rights = grants.get(self.headers.get("Authorization"), ())
            code = 200 if action in rights and self.path == "/rundown" else 403
            events.append([action, code])
            self.send_response(code)
            self.end_headers()
            if code == 200:
                self.wfile.write(b"Late change")

    server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    thread = Thread(target=server.serve_forever, args=(0.01,), daemon=True)
    thread.start()
    try:
        yield server.server_address, events
    finally:
        server.shutdown()
        server.server_close()
        thread.join()


def replay():
    start = perf_counter()
    reader, guest = token_hex(16), token_hex(16)
    grants = {reader: {"read"}}
    records = []
    with service(grants) as (target, events), service({}) as (other, excluded):
        # Only this broker has the test destinations. This is an application boundary,
        # not a firewall or a sandbox for running untrusted code.
        destinations = {"programme": target, "archive": other}
        policies = [set(), {"programme"}, set(), {"programme"}]

        def job(revision, destination, identity, method, expected):
            allowed = policies[revision].copy()
            result = "blocked"
            if destination in allowed:
                http = HTTPConnection(*destinations[destination], timeout=2)
                try:
                    http.request(method, "/rundown", headers={"Authorization": identity})
                    response = http.getresponse()
                    result = response.status
                    body = response.read()
                    if body != (b"Late change" if result == 200 else b""):
                        raise RuntimeError("Data handling mismatch")
                finally:
                    http.close()
            records.append(dict(policy=revision, target=destination, method=method,
                                actor="editor" if identity == reader else "guest", result=result))
            if result != expected:
                raise RuntimeError("Review required", records[-1])

        job(0, "programme", reader, "GET", "blocked")
        job(1, "programme", reader, "GET", 200)
        job(1, "programme", guest, "GET", 403)
        job(1, "programme", reader, "POST", 403)
        job(2, "programme", reader, "GET", "blocked")
        job(3, "programme", reader, "GET", 200)
        job(3, "archive", reader, "GET", "blocked")
        pending = (3, "programme", reader, "GET", 403)
        del grants[reader]
        job(*pending)
    if excluded or len(events) != 5:
        raise RuntimeError("Destination count mismatch")
    evidence = dict(local=True, jobs=records, seconds=perf_counter()-start,
                    delivered=len(events), excluded_hits=len(excluded),
                    denials=len([x for x in records if x["result"] != 200]),revocations=1)
    if any(token in json.dumps(evidence) for token in (reader, guest)):
        raise RuntimeError("Do not export secrets")
    return evidence


if __name__ == "__main__":
    print(json.dumps(replay(), indent=2))
