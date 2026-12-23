"""Private replay history in the local editorial ledger. No publishing path."""

import argparse
from contextlib import closing
from datetime import datetime, timezone
from hashlib import sha256
import json
import sys

if __package__:
    from . import intel
else:
    import intel

# Source → claim → dependent exercises. A source change calls for investigation.
CLAIMS = {
    "app edit invalidates install": (
        ["examples/docker-cache/Dockerfile.before"],
        ["clinic/source", "make docker-cache"]),
    "repair reuses install except on lock changes": (
        ["examples/docker-cache/Dockerfile.after", "examples/docker-cache/Gemfile.lock"],
        ["clinic/source", "clinic/lock", "make docker-cache"]),
    "CI does not host the Worker": (
        ["docs/COMPOSER_BUILD_COMPARISON.md"], ["clinic/worker"]),
}
FIELDS = "thread owner wording evidence revision task help outcome decision reason".split()


def dependencies(root):
    result = {}
    for claim, (paths, uses) in CLAIMS.items():
        for path in paths:
            source = root / path
            digest = sha256(source.read_bytes()).hexdigest() if source.is_file() else None
            result[path] = dict(digest=digest, claim=claim, affects=uses)
    return result


def setup(db):
    db.execute("PRAGMA secure_delete=ON")
    db.execute("""CREATE TABLE IF NOT EXISTS replays (
        id INTEGER PRIMARY KEY AUTOINCREMENT, thread TEXT NOT NULL,
        recorded TEXT NOT NULL, previous INTEGER, record TEXT NOT NULL)""")


def record(db, item, root=intel.ROOT):
    if not isinstance(item, dict) or set(item) != set(FIELDS):
        raise ValueError("Supply only " + ", ".join(FIELDS))
    for field in FIELDS:
        if not isinstance(item[field], str):
            raise ValueError(field)
        intel.bounded(item[field], 2000)
    if item["outcome"] not in ("failed", "passed", "inconclusive"):
        raise ValueError("Choose failed, passed or inconclusive")
    if item["decision"] not in ("correct", "ask", "retest", "stop", "defer", "keep"):
        raise ValueError("Unknown decision")
    if item["decision"] == "keep" and item["outcome"] != "passed":
        raise ValueError("A successful replay is required")
    thread = item["thread"]
    now = datetime.now(timezone.utc).isoformat()
    data = json.dumps(dict(item, sources=dependencies(root)))
    with db:
        return db.execute("""INSERT INTO replays(thread, recorded, previous, record)
            SELECT ?, ?, max(id), ? FROM replays WHERE thread=?""",
                          (thread, now, data, thread)).lastrowid


def review(db, thread, root=intel.ROOT):
    current = dependencies(root)
    history = []
    for row in db.execute("SELECT * FROM replays WHERE thread=? ORDER BY id", (thread,)):
        data = json.loads(row["record"])
        previous = data["sources"]
        changes = {p: current.get(p, previous.get(p)) for p in current.keys() | previous.keys()
                   if current.get(p) != previous.get(p) or not current.get(p, {}).get("digest")}
        history.append(dict(data, id=row["id"], recorded=row["recorded"],
                            previous=row["previous"], needs_review=changes))
    if not history:
        raise ValueError("No such thread")
    last = history[-1]
    return dict(history=history, inbox={key: last[key] for key in
                ("id", "task", "owner", "revision", "decision", "reason", "needs_review")})


def decision(report):
    """Allow only the action enum out of the private row."""
    action = report["inbox"]["decision"]
    title = {
        "correct": "Correct the exercise", "ask": "Ask for a clearer reproduction",
        "retest": "Repeat the exercise", "stop": "Stop this experiment",
        "defer": "Wait for evidence", "keep": "Keep the tested path",
    }[action]
    payload = intel.brief({
        "url": "https://github.com/loftwah/depot-educator-lab/tree/main/examples/clinic",
        "title": title, "observation": "Check the private replay before deciding.",
        "next_test": "Repeat the recorded task with the same input and assistance.",
    }, None)
    payload.update(project="Maestro", tags=["replay"], question=title + "?")
    payload["options"][0]["title"] = title
    payload["options"][0]["id"] = action
    payload["options"][0]["outcome"] = "Record the decision and its evidence locally."
    payload["options"][0]["pitch"] = "Follow the recommendation in the private replay."
    payload.pop("recommendation")
    payload.pop("requestId")
    return payload


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["add", "review", "decision", "forget"])
    parser.add_argument("thread", nargs="?")
    args = parser.parse_args()
    if args.action != "add" and not args.thread:
        parser.error("Supply the exact local thread key")
    with closing(intel.database(intel.DEFAULT_DB)) as db:
        setup(db)
        if args.action == "add":
            print(record(db, json.load(sys.stdin)))
        elif args.action == "decision":
            print(json.dumps(decision(review(db, args.thread)), indent=2))
        elif args.action == "review":
            print(json.dumps(review(db, args.thread), indent=2))
        else:
            with db:
                print(db.execute("DELETE FROM replays WHERE thread=?", (args.thread,)).rowcount)


if __name__ == "__main__":
    main()
