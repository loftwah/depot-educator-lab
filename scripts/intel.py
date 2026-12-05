#!/usr/bin/env python3
"""Capture editorial leads and prepare a private Composer Decisions payload."""

import argparse
from contextlib import closing
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import sqlite3
from urllib.parse import urlsplit, urlunsplit
from uuid import NAMESPACE_URL, uuid5


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_DB = ROOT / ".lab-runs" / "editorial-intel.sqlite3"
CHANNELS = ("owner", "social", "release", "docs", "community")


def bounded(value, limit):
    value = value.strip()
    if not 1 <= len(value) <= limit:
        raise ValueError(f"Enter between 1 and {limit} characters")
    return value


def source_url(value):
    parts = urlsplit(bounded(value, 2048))
    if parts.scheme != "https" or not parts.hostname or parts.username or parts.password:
        raise ValueError("Enter an HTTPS source URL without credentials")
    if any(character.isspace() for character in value):
        raise ValueError("Enter an HTTPS source URL without whitespace")
    if parts.hostname in ("twitter.com", "www.twitter.com", "x.com", "www.x.com"):
        post = re.fullmatch(r"/(?:[^/]+|i/web)/status/(\d+)/?", parts.path)
        if post:
            return f"https://x.com/i/status/{post[1]}"
    return urlunsplit(parts._replace(netloc=parts.netloc.lower()))


def database(path):
    if not path.exists():
        path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
        path.touch(mode=0o600)
    db = sqlite3.connect(path)
    db.row_factory = sqlite3.Row
    db.execute("""
        CREATE TABLE IF NOT EXISTS signals (
          id INTEGER PRIMARY KEY, url TEXT UNIQUE NOT NULL, title TEXT NOT NULL,
          channel TEXT NOT NULL, observation TEXT NOT NULL, next_test TEXT NOT NULL,
          captured_utc TEXT NOT NULL
        )
    """)
    return db


def capture(db, args):
    url = source_url(args.url)
    with db:
        db.execute("""
            INSERT INTO signals (url, title, channel, observation, next_test, captured_utc)
            VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(url) DO NOTHING
        """, (url, bounded(args.title, 100), args.channel, bounded(args.observation, 320),
              bounded(args.next_test, 320), datetime.now(timezone.utc).isoformat(timespec="seconds")))
    return dict(db.execute("SELECT * FROM signals WHERE url = ?", (url,)).fetchone())


def brief(signal, case):
    context = f"{signal['observation']}\nNext test: {signal['next_test']}"
    sources = [{"label": signal["title"], "url": signal["url"]}]
    if case:
        context += f"\nAcademy workbench: #case/{case}"
        sources.append({
            "label": "Academy case source",
            "url": "https://github.com/loftwah/depot-educator-lab/blob/main/academy/workbench/arcade-cases.js",
        })
    options = [
        {"id": "replay-first", "title": "Replay it first",
         "pitch": signal["next_test"], "outcome": "A recorded result for the exact input.",
         "pro": "Gives the viewer a check they can run.", "con": "Takes time to produce and review."},
        {"id": "hold-for-evidence", "title": "Hold for evidence",
         "pitch": "Keep the lead and wait for a better test or primary source.",
         "outcome": "The lead stays in the research queue.", "pro": "Avoids turning a hunch into a claim.",
         "con": "The story may lose its news value."},
    ]
    return {
        "project": "Depot Educator Lab",
        "question": f"Should this lead become a runnable lesson? {signal['title']}",
        "context": context,
        "reviewCopy": {"title": signal["title"],
                       "explanation": "Choose whether to run the experiment or wait for stronger evidence."},
        "category": "Discovery", "tags": ["Depot", "editorial-intel"],
        "maxSelections": 1, "sources": sources,
        "options": options,
        "recommendation": {"choice": "replay-first", "confidence": 0.7,
                           "basis": "Start with the smallest repeatable test before commissioning a cut."},
        "requestId": str(uuid5(NAMESPACE_URL, f"depot-educator-lab:editorial-intel:{signal['url']}:{case or ''}")),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--db", type=Path, default=DEFAULT_DB)
    commands = parser.add_subparsers(dest="command", required=True)
    add = commands.add_parser("capture", help="save an owner or research lead to the local queue")
    add.add_argument("url")
    add.add_argument("--title", required=True)
    add.add_argument("--channel", choices=CHANNELS, required=True)
    add.add_argument("--observation", required=True)
    add.add_argument("--next-test", required=True)
    commands.add_parser("list", help="list captured leads as JSON")
    proposal = commands.add_parser("brief", help="print a payload for composer-decisions__add")
    proposal.add_argument("id", type=int)
    proposal.add_argument("--case", choices=("missing-eight", "missing-file", "agent-green"))
    args = parser.parse_args()
    try:
        with closing(database(args.db)) as db:
            if args.command == "capture":
                result = capture(db, args)
            elif args.command == "list":
                result = [dict(row) for row in db.execute("SELECT * FROM signals ORDER BY id DESC")]
            else:
                signal = db.execute("SELECT * FROM signals WHERE id = ?", (args.id,)).fetchone()
                if signal is None:
                    raise ValueError("No signal with that ID")
                result = brief(signal, args.case)
    except (ValueError, sqlite3.Error) as error:
        parser.error(str(error))
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
