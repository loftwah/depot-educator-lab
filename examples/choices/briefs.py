"""Prepare proposals for Maestro Decisions. Never write a response or call a service."""
import json
from pathlib import Path
import sys
import uuid

HERE = Path(__file__).resolve().parent
LAB = "https://github.com/loftwah/depot-educator-lab/"
OWNER = "https://github.com/loftwah/app-composer/issues/2295"
# Value is the consequence of a bad choice. Readiness names the available proof.
NOW = {
    "DL-03": ("option-b", "Which failure should someone investigate after the first build?",
              "A listener opened Mirrors but heard After Hours. A build can pass while a button starts the wrong song. The cache exercise isolates one cause faster, but cannot tell us what a listener heard.",
              "High", "Working fixture", .79, "examples/clinic/index.html"),
    "DL-16": ("option-b", "Which story should we let people play first?",
              "Two customers can each send an event called A. A green check for one customer hides a missing click for the other. The CI game can expose that error today. The song still needs a lyric decision.",
              "Medium", "Runnable example", .73, "examples/linkarooie-academy/replay.cjs"),
    "DL-39": ("option-a", "How should we run the first guest session?",
              "A pair can inspect a failed change and exchange one repair note offline. A livestream would show the work to more people but would leave less room for the guest to try again.",
              "High", "Rehearsal only", .61, "examples/clinic/workshop.html"),
}


TRIALS = {
    "DL-03": [
        ("Change one source file and watch the install step.", "Identify which layer lost its cache."),
        ("Follow the Mirrors link and start the recording.", "Name the song and timestamp the listener actually heard."),
        ("Leave a running job and come back from a second session.", "Recover its result without launching a second job."),
    ],
    "DL-16": [
        ("Pair the approved track with a build trace.", "Point to the step that ran again and explain why."),
        ("Predict how many clicks Fern and Moss should see.", "Find the missing click and replay the repair."),
        ("Follow one feature from its first failure to release.", "Locate the evidence that changed the design."),
    ],
    "DL-39": [
        ("Exchange a repair note with one guest.", "A second person can repeat the check offline."),
        ("Ask for a failing example in a discussion.", "The author confirms whether the reply solved it."),
        ("Take one build from failure to a working change live.", "A viewer can repeat the change after the stream."),
    ],
}


def records():
    source = json.loads((HERE / "proposals.json").read_text())
    costs = (HERE / "tradeoffs.txt").read_text().splitlines()
    if sorted(source) != [f"DL-{n:02}" for n in range(1, 41)]:
        raise ValueError("Source IDs have changed")
    for (key, row), line in zip(sorted(source.items()), costs, strict=True):
        status = "reserve"
        links = [{"label": "Original proposals", "url": LAB + "issues/41"},
                 {"label": "Maestro direction", "url": OWNER}]
        if key in NOW:
            status = "review"
            choice, question, basis, value, readiness, confidence, path = NOW[key]
            links.append({"label": readiness, "url": LAB + "blob/25fae91ec685ab3a82473d561ad0e583c189fea8/" + path})
            context = f"{value} impact. {readiness}. {basis} {row['test']}"
        else:
            choice, question, basis, confidence = "option-a", row["question"], row["basis"], .35
            context = f"Earlier proposal for review. {row['test']}"
        if key in {"DL-04", "DL-20", "DL-31", "DL-32", "DL-33"}:
            status = "history"
            context = "Historical options only. Maestro already has a home, a Decisions service and a distribution plan. Academy opens empty. No separate vendor programme is planned."
        if key == "DL-03":
            links.append({"label": "Wrong song and verified repair",
                          "url": "https://github.com/loftwah/loftwahfm/issues/199#issuecomment-8002228663"})
        if key == "DL-32":
            links.append({"label": "Returned result", "url": LAB + "pull/140"})
        options = []
        for code, title, pair in zip(("option-a", "option-b", "option-c"), row["options"], line.split(" | "), strict=True):
            pro, con = pair.split(" / ")
            pitch, outcome = (TRIALS[key][len(options)] if key in TRIALS
                              else (f"{title}. {pro}.", row["test"]))
            options.append(dict(id=code, title=title, pitch=pitch, outcome=outcome, pro=pro, con=con))
        payload = dict(project="Maestro DevRel", question=question, context=context,
                       maxSelections=3, sources=links, options=options,
                       requestId=str(uuid.uuid5(uuid.NAMESPACE_URL, LAB + "issues/41#" + key + "-v2")),
                       tags=[key, status], recommendation=dict(choice=choice, confidence=confidence, basis=basis))
        yield payload


if __name__ == "__main__":
    items = {item["tags"][0]: item for item in records()}
    if sys.argv[1:] == ["--all"]:
        print(json.dumps(list(items.values()), indent=2, ensure_ascii=False))
    elif len(sys.argv) == 1:
        print(json.dumps([items[key] for key in NOW], indent=2, ensure_ascii=False))
    else:
        raise SystemExit("Use --all for the historical import rehearsal")
