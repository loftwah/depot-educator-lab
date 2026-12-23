"""Replay a synthetic pair over stdio without printing their session grants."""
import json
from pathlib import Path
import subprocess
import sys


def replay(proc):
    def send(key, org, action, **args):
        proc.stdin.write(json.dumps(dict(token=key, org=org, action=action, **args)) + "\n")
        proc.stdin.flush()
        return json.loads(proc.stdout.readline())

    rooms = [json.loads(proc.stdout.readline()) for _ in range(2)]
    for record, answer in zip(rooms, [("2210", "read", "scoped"), ("3902", "hold", "withdrawn")]):
        org = record["org"]
        admin = record["admin"]
        coach, user = [send(admin, org, "invite", role=r) for r in ("instructor", "learner")]
        assert send(coach, org, "assign") is True
        print(send(user, org, "brief"))
        assert "error" in send(user, org, "assign")
        assert "error" in send(user, "north" if org == "south" else "south", "preview")
        assert send(user, org, "help", text="Do I use the newest build?") is True
        print(send(coach, org, "history"))
        assert send(coach, org, "reply", text="Check the original tab and the latest grant.") is True
        result = send(user, org, "submit", job=answer[0], operation=answer[1], reason=answer[2])
        print(result)
        assert result["passed"] and result["assistance"] == 1
        assert send(admin, org, "offboard", member=user) is True
        assert "error" in send(user, org, "history")
        assert json.loads(send(admin, org, "export"))["room"]["attempts"] == [result]
        assert send(admin, org, "reset") is True
        assert not json.loads(send(admin, org, "export"))["room"]["attempts"]


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run with assertions enabled")
    with subprocess.Popen([sys.executable, str(Path(__file__).with_name("team.py"))],
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True) as server:
        try:
            replay(server)
        finally:
            server.stdin.close()
            server.wait(timeout=5)
