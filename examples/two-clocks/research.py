"""Check a fixed set of public references. No account access or Notebook writes."""
import argparse
import datetime
import hashlib
import json
from pathlib import Path
import subprocess
import time
import uuid

LAB = "https://raw.githubusercontent.com/loftwah/depot-educator-lab/28aed33287ee657abe0a6817d4e229fa5543f312/"
APP = "https://raw.githubusercontent.com/loftwah/app-composer/"
OLD = APP + "7034690a23fa718fa3a3211f0cefed814ef162e2/scripts/audit-publication.mjs"
NEW = APP + "feaf57472cd575ca12d0adb5b1d5f475bdcd46db/scripts/audit-publication.mjs"
GOOGLE = "https://developers.google.com/notebook/"
RELEASE = "https://github.com/loftwah/app-composer/issues/11#issuecomment-8013486874"
SOURCES = {
    "app.py": ("fixture", LAB + "examples/working-tree-proof/app.py", "return finished_at - queued_at"),
    "test_app.py": ("test", LAB + "examples/working-tree-proof/test_app.py", "elapsed_seconds(0, 8, 20), 20"),
    "proof.py": ("verifier", LAB + "scripts/proof.py", "[0, 1, 0]"),
    "release": ("field report", "https://api.github.com/repos/loftwah/app-composer/issues/comments/8013486874", "119.730"),
    "before": ("old source", OLD, "let result = await get(path);"),
    "after": ("revised source", NEW, "const results = await Promise.all(paths.map(get));"),
    "depot": ("vendor guide", "https://depot.dev/resources/guides/how-can-i-benchmark-build-execution-speed-across-ci-platforms", "queue time"),
    "mcp": ("consent", GOOGLE + "docs/mcp", "https://www.googleapis.com/auth/notebook"),
    "list": ("REST reference", GOOGLE + "reference/rest/v1/notebooks/list", "GET https://notebook.googleapis.com/v1/notebooks"),
    "tools": ("MCP discovery", "https://notebook.googleapis.com/mcp", "ask_notebook"),
    "roadmap": ("preview roadmap", GOOGLE + "docs/roadmap", "Generating artifacts"),
}
QUESTION = "Would a faster build machine have saved the Maestro release that took 119.730 seconds?"


def read_public(name, url):
    args = ["curl", "-q", "-fsS", "--max-time", "20"]
    if name == "tools":
        args += ["-H", "Content-Type: application/json", "-H", "Accept: application/json, text/event-stream",
                 "-d", '{"jsonrpc":"2.0","method":"tools/list","id":"trial"}']
    return subprocess.check_output([*args, url])


def decision():
    choices = [
        ("revise", "Split the clocks", "Time the build separately at the next release.",
         "Keep end-to-end verification.", "Locates the delay.", "Needs another release."),
        ("adopt", "Trial another runner", "Compare the same revision and cache state with approval.",
         "Estimate a build-only delta.", "Tests the hypothesis.", "Needs budget and a matched control."),
        ("defer", "Keep only total time", "Take no further measurements.",
         "Retain the existing release target.", "No instrumentation.", "A miss stays hard to diagnose."),
    ]
    return dict(project="Maestro DevRel", question=QUESTION,
                context="Worker upload took 44.758 seconds. The residual includes several stages. No matched remote run.",
                requestId=str(uuid.uuid5(uuid.NAMESPACE_URL, RELEASE + "/two-clocks-v1")),
                sources=[dict(label="Release report", url=RELEASE)] +
                [dict(label=SOURCES[k][0], url=SOURCES[k][1]) for k in ("before", "after", "depot", "test_app.py")],
                maxSelections=1, tags=["release", "measurement"],
                recommendation=dict(choice="revise", confidence=0.9,
                                    basis="The report cannot isolate builder time. Measure before moving any workload."),
                options=[dict(id=i, title=t, pitch=p, outcome=o, pro=a, con=b) for i, t, p, o, a, b in choices])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--live", action="store_true", help="fetch public references only")
    mode.add_argument("--mirror", type=Path, help="local directory containing the eleven responses")
    args = parser.parse_args()
    folder = args.destination
    folder.mkdir()
    started = time.monotonic()
    records = {}
    pinned = json.loads(Path(__file__).with_name("manifest.json").read_text())["sources"]
    for key, (kind, url, anchor) in SOURCES.items():
        raw = read_public(key, url) if args.live else (args.mirror / key).read_bytes()
        data = raw.decode()
        if anchor not in data:
            raise SystemExit(f"{key} needs review. Missing {anchor}")
        if key == "after" and (data.count(anchor) != 2 or SOURCES["before"][2] in data):
            raise SystemExit("Asset batch changed. Review both loops.")
        if key == "tools":
            names = {t["name"] for t in json.loads(data)["result"]["tools"]}
            if not {"ask_notebook", "read_source_content", "upload_source"} <= names:
                raise SystemExit("Review Notebook capabilities.")
        digest = hashlib.sha256(raw).hexdigest()
        if digest != pinned[key]["sha256"]:
            if key in {"app.py", "test_app.py", "proof.py", "before", "after"}:
                raise SystemExit(f"{key} no longer matches the pinned source")
            print(key, "response changed. Review before reuse.")
        records[key] = dict(kind=kind, url=url, anchor=anchor, sha256=digest)
    print("references", len(records), "seconds", round(time.monotonic() - started, 5))

    def save(name, item):
        tick = time.monotonic()
        (folder / name).write_text(json.dumps(item, indent=2) + "\n")
        print(name, "seconds", round(time.monotonic() - tick, 6))

    save("manifest.json", dict(checked=datetime.datetime.now(datetime.UTC).isoformat(),
                               origin="public" if args.live else "local mirror",
                               rights="Links and factual references only. No republication of source pages.",
                               sources=records))
    save("notebook-plan.json", dict(status="DRY RUN ONLY", question=QUESTION, evidence="manifest.json",
                                    links=[r["url"] for k, r in records.items() if k != "tools"],
                                    excluded="tools/list is a POST. Review separately. No consent or uploads."))
    save("composer.json", decision())


if __name__ == "__main__":
    main()
