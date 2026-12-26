"""An interrupted radio release. All Git operations stay in a new local sandbox."""
from hashlib import sha256
import json
from pathlib import Path
from subprocess import run
import tempfile
from time import perf_counter
from threading import Thread
from queue import Queue
import os
import shutil

HERE = Path(__file__).resolve().parent


def check(condition, reason):
    if not condition:
        raise RuntimeError(reason)


def replay():
    root = Path(tempfile.mkdtemp(prefix="last-call-"))
    print("Local evidence", root, flush=True)
    origin, mirror, desk = (root / name for name in ("origin.git", "backup.git", "desk"))
    entries = []
    env = dict(PATH=os.environ["PATH"], HOME=str(root), GIT_CONFIG_NOSYSTEM="1",
               GIT_ALLOW_PROTOCOL="file", LC_ALL="C", GIT_TERMINAL_PROMPT="0")
    jobs = Queue()

    def cmd(*args, at=root, expect=True):
        started = perf_counter()
        result = run([str(x) for x in args], cwd=at, env=env, capture_output=True, text=True, timeout=30)
        duration = perf_counter() - started
        entries.append(dict(command=[str(x).replace(str(root), ".") for x in args],
                            directory=str(at.relative_to(root)), seconds=duration, code=result.returncode,
                            output=(result.stdout + result.stderr).strip().replace(str(root), ".")))
        check((result.returncode == 0) == expect, entries[-1])
        return result.stdout.strip()

    def git(*args, **kwargs):
        return cmd("git", *args, **kwargs)

    def ref(repo):
        return git("rev-parse", "refs/heads/main", at=repo)

    def update(text):
        (desk / "rundown.txt").write_text(text)
        git("add", "rundown.txt", "splice.js", "fixture.cjs", at=desk)
        git("-c", "user.name=Desk", "-c", "user.email=desk@example.invalid",
            "commit", "-m", "Schedule the next programme", at=desk)
        git("push", "origin", "main", at=desk)

    def event(remote):
        rows = (remote / "events").read_text().splitlines()
        return rows[-1].split()

    gate = """#!/bin/sh
while read old new ref; do
  if [ "$ref" = refs/heads/main ]; then
    echo "$ref $new" >> events
  fi
done
"""
    try:
        for remote in (origin, mirror):
            git("init", "--bare", "-b", "main", remote)
            hook = remote / "hooks/post-receive"
            hook.write_text(gate)
            hook.chmod(0o700)
        git("init", "-b", "main", desk)
        git("remote", "add", "origin", origin.as_uri(), at=desk)
        for name in ("splice.js", "fixture.cjs"):
            shutil.copyfile(HERE/name, desk/name)
        update("First shift")
        git("push", mirror.as_uri(), "main", at=desk)
        first = ref(origin)
        check(first == ref(mirror), "Initial replica mismatch")
        update("Late change")
        published = perf_counter()
        next_id = ref(origin)
        check(first != next_id and ref(mirror) == first, "Did not reproduce a stale mirror")
        line, requested = event(origin)
        check(line == "refs/heads/main" and requested == next_id, "Wrong trigger")
        check(event(mirror)[1] != requested, "The backup should be one push behind")
        print("Requested", next_id, "but the backup still has", first)
        git("push", mirror.as_uri(), "main", at=desk)
        check(next_id == ref(mirror) == event(mirror)[1], "Sync incomplete")
        observed = perf_counter() - published
        # A cold clone and two warm reads of each identical revision.
        reads = []
        for remote in (origin, mirror):
            target = root / remote.stem
            git("clone", remote.as_uri(), target)
            reads.append([remote.stem, "clone", entries[-1]["seconds"]])
            for _ in range(2):
                git("fetch", "origin", at=target)
                reads.append([remote.stem, "fetch", entries[-1]["seconds"]])
                check(ref(target) == requested, "Different source")
        # Take the synthetic source out of service. The reader has a mirror but no new event.
        outage = root / "unavailable.git"
        origin.rename(outage)
        try:
            git("ls-remote", origin.as_uri(), expect=False)
            check(git("rev-parse", "HEAD", at=root/"backup") == requested, "Mirror changed")
            rows = []

            def worker():
                while True:
                    job = jobs.get()
                    if not job:
                        return
                    name, queued = job
                    began = perf_counter()
                    target = root / name
                    names = json.loads(cmd("node", "fixture.cjs", "--list", at=target))
                    cmd("node", "fixture.cjs", *names, at=target)
                    rows.append(dict(check="edit-integrity", checkout=name, sha=ref(target),
                                     queue=began-queued, seconds=perf_counter()-began, tests=names))

            # Both checkouts are readable. Neither can stand in for approval.
            for name in ("backup", "origin"):
                jobs.put((name, perf_counter()))
            jobs.put(None)
            thread = Thread(target=worker)
            thread.start()
            thread.join()
            check(len(rows) == 2 and rows[0]["tests"] == rows[1]["tests"], "Inconsistent checks")
            check(all(row["sha"] == requested for row in rows), "Wrong build")
            bundle = root / "rescue.bundle"
            git("bundle", "create", bundle, "--all", at=mirror)
            git("clone", bundle, root/"restore")
            check(ref(root/"restore") == requested, "Wrong recovered revision")
            git("fsck", "--full", at=root/"restore")
        finally:
            outage.rename(origin)
        git("remote", "set-url", "origin", origin.as_uri(), at=root/"restore")
        git("fetch", "origin", at=root/"restore")
        check(git("rev-parse", "origin/main", at=root/"restore") == requested, "Stale source")
        published_ids = set()

        def admit(source, sha, approval, checks):
            if source != "origin" or sha != requested or approval != sha or sha in published_ids:
                return False
            if not any(row["check"] == "edit-integrity" and row["sha"] == sha and
                       row["checkout"] == "origin" for row in checks):
                return False
            published_ids.add(sha)
            return True

        for source, revision, approval, proof, expected in [
            ("backup", requested, requested, rows, False), ("origin", requested, first, rows, False),
            ("origin", requested, requested, [], False), ("origin", requested, requested, rows, True),
            ("origin", requested, requested, rows, False),
        ]:
            check(admit(source, revision, approval, proof) == expected, "Publication authority mismatch")
        result = dict(synthetic=True, release="local simulation", original=first, requested=requested,
                      canonical="origin", backup="backup", ref=line, sync_observation=observed,
                      reads=reads, jobs=rows, admitted=list(published_ids),
                      recovered=ref(root/"restore"), bundle_sha256=sha256(bundle.read_bytes()).hexdigest())
        (root/"source.json").write_text(json.dumps(result, indent=2))
        print("Both checkouts passed. One accepted event. Recovered", requested)
        return root, result
    finally:
        (root/"commands.json").write_text(json.dumps(entries, indent=2))


if __name__ == "__main__":
    replay()
