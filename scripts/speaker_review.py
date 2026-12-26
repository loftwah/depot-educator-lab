"""Read-only local review. Output includes neither speaker copy nor contact details."""

import argparse
import json
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

SOURCE = Path(__file__).resolve().parents[1] / "templates/speaker-review.json"
FIELDS = ("title", "summary", "abstract", "outline", "takeaways", "story", "bio")
CHECKS = ("affiliation", "funding", "rights", "privacy", "policy", "authorship")


def review(book, key, now, worksheet=None):
    call = book["calls"][key]
    notes = worksheet or {}
    blockers = []
    if (type(notes.get("revision")) is not int or
            (notes.get("call"), notes.get("revision")) != (key, book["revision"])):
        blockers.append("missing or outdated review")
        notes = {}
    stamp = datetime.fromisoformat(book["reviewed"]).replace(tzinfo=timezone.utc)
    if not stamp <= now < stamp + timedelta(days=7):
        blockers.append("refresh sources")
    if not call["deadline"]:
        blockers.append("confirm rolling dates")
    elif now >= datetime.fromisoformat(call["deadline"]):
        blockers.append("closed")
    if call["firstPageOnly"]:
        blockers.append("check full form")
    if call["cut"] not in call["slots"]:
        blockers.append("check duration")
    for field in CHECKS:
        if notes.get(field) is not True:
            blockers.append(field)
    diff = {}
    for field in FIELDS:
        value = notes.get(field)
        if not isinstance(value, str) or not value.strip():
            diff[field] = "missing"
            blockers.append(field)
        else:
            words = len(value.split())
            diff[field] = {"words": words, "characters": len(value)}
            limits = call["limits"].get(field, {})
            if any(diff[field][unit] > cap for unit, cap in limits.items()):
                blockers.append(field + " exceeds limit")
    dates = {}
    if call["deadline"]:
        close = datetime.fromisoformat(call["deadline"])
        dates["utc"] = close.astimezone(timezone.utc).isoformat()
        dates["melbourne"] = close.astimezone(ZoneInfo("Australia/Melbourne")).isoformat()
    return {
        "call": key,
        "source": call["source"],
        "reviewed": book["reviewed"],
        "revision": book["revision"],
        "audience": call["fit"],
        "topic": call["topic"],
        "format": call["format"],
        "deadline": call["deadline"],
        "deadline_local": dates,
        "minutes": call["cut"],
        "owner": "speaker",
        "approval": "manual only",
        "accessibility": "confirm privately",
        "status": "expired" if "closed" in blockers else "needs review",
        "follow_up": blockers,
        "extra": call["extra"],
        "fields": diff,
    }


def cues(book, minutes):
    clock = 0
    intervals = book["cutsMinutes"][str(minutes)]
    if len(intervals) != len(book["beats"]):
        raise ValueError("Missing cue")
    for beat, interval in zip(book["beats"], intervals):
        if type(interval) is not int or interval < 1:
            raise ValueError("Invalid interval")
        yield f"{clock:02}:00 {beat}"
        clock += interval
    if clock != minutes:
        raise ValueError("Slot mismatch")
    yield f"{clock:02}:00 stop"


def rehearse(book, minutes, clock=time.monotonic, advance=input):
    plan = list(cues(book, minutes))
    start = clock()
    print(plan[0])
    for cue in plan[1:]:
        advance("Press Enter for the next cue ")
        elapsed = round(clock() - start)
        drift = elapsed - int(cue.split(":")[0]) * 60
        print(f"{cue} · actual {elapsed}s · {drift:+d}s from plan")


def main():
    book = json.loads(SOURCE.read_text())
    parser = argparse.ArgumentParser(allow_abbrev=False)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--review", choices=book["calls"])
    mode.add_argument("--cues", type=int, choices=[int(n) for n in book["cutsMinutes"]])
    parser.add_argument("--rehearse", action="store_true")
    parser.add_argument("--worksheet", type=Path)
    args = parser.parse_args()
    if args.cues:
        if args.worksheet:
            parser.error("worksheets only apply to reviews")
        if args.rehearse:
            rehearse(book, args.cues)
        else:
            print(*list(cues(book, args.cues)), sep="\n")
        return
    if args.rehearse:
        parser.error("choose a slot with --cues")
    try:
        notes = json.loads(args.worksheet.read_text()) if args.worksheet else {}
        if not isinstance(notes, dict):
            raise ValueError
    except (ValueError, OSError):
        parser.error("unreadable worksheet")
    print(json.dumps(review(book, args.review, datetime.now(timezone.utc), notes), indent=2))


if __name__ == "__main__":
    main()
