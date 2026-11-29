#!/usr/bin/env python3
"""Rank complete human blind reviews provisionally; never approve or publish."""

import argparse
import json
import math
import re
from pathlib import Path


WEIGHTS = {"replay_groove": 30, "writing_flow": 25, "hook": 20, "production": 15, "lesson_retained": 10}
DEFECTS = ("clipped_syllables", "repetitive_ai_phrasing", "weak_low_end", "vocals_masked", "technical_meaning_lost", "false_claim", "needs_slides")
SHA256 = re.compile(r"^[0-9a-f]{64}$")


def review(data):
    if not isinstance(data, dict) or data.get("schema_version") != 1:
        raise ValueError("Expected a schema_version 1 review object")
    if data.get("weights") != WEIGHTS or any(type(v) is not int for v in data.get("weights", {}).values()):
        raise ValueError("Weights must be exactly 30/25/20/15/10 for the five named criteria")
    reviewer = data.get("reviewer")
    if not isinstance(reviewer, dict) or reviewer.get("type") not in {None, "human"}:
        raise ValueError("Subjective listening scores require a human reviewer; model scores are not accepted")
    variants = data.get("variants")
    if not isinstance(variants, list) or len(variants) < 2:
        raise ValueError("A blind comparison needs at least two variants")
    locked_lyrics = data.get("locked_lyric_sha256")
    if locked_lyrics is not None and not SHA256.fullmatch(str(locked_lyrics)):
        raise ValueError("locked_lyric_sha256 must be an exact digest or null while pending")
    rows, ids = [], set()
    for item in variants:
        if not isinstance(item, dict) or not isinstance(item.get("id"), str) or not item["id"].strip() or item["id"] in ids:
            raise ValueError("Every variant needs a unique blind id")
        vid = item["id"]
        ids.add(vid)
        scores = item.get("scores")
        if not isinstance(scores, dict) or set(scores) != set(WEIGHTS):
            raise ValueError(f"{vid}: include all five score fields; use null before listening")
        for key, value in scores.items():
            if value is not None and (type(value) not in (int, float) or not math.isfinite(value) or not 0 <= value <= 10):
                raise ValueError(f"{vid}: {key} must be a finite number from 0 to 10 or null")
        if any(value is not None for value in scores.values()) and reviewer.get("type") != "human":
            raise ValueError(f"{vid}: scores cannot be entered without a human reviewer type")
        defects = item.get("human_checks")
        if not isinstance(defects, dict) or set(defects) != set(DEFECTS):
            raise ValueError(f"{vid}: include every required human defect check")
        pending, rejected = [], []
        if reviewer.get("type") != "human" or not isinstance(reviewer.get("name"), str) or not reviewer["name"].strip():
            pending.append("Attributed human reviewer missing")
        for key in ("loudness_matched", "first_listen_without_captions", "human_listen_completed"):
            value = item.get(key)
            if value is not None and type(value) is not bool:
                raise ValueError(f"{vid}: {key} must be true, false or null")
            if value is None:
                pending.append(key)
            elif value is False:
                rejected.append(key + " requirement failed")
        lyric = item.get("lyric_sha256")
        audio = item.get("audio_sha256")
        for key, value in (("lyric_sha256", lyric), ("audio_sha256", audio)):
            if value is not None and not SHA256.fullmatch(str(value)):
                raise ValueError(f"{vid}: {key} must be an exact digest or null")
        if locked_lyrics is None or lyric is None:
            pending.append("Locked identical lyric revision missing")
        elif lyric != locked_lyrics:
            rejected.append("Lyrics differ from the locked comparison text")
        if audio is None:
            pending.append("Exact audio revision missing")
        for key, value in defects.items():
            if value is not None and type(value) is not bool:
                raise ValueError(f"{vid}: human check {key} must be true, false or null")
            if value is None:
                pending.append(key + " human check")
            elif value:
                rejected.append(key)
        replay = item.get("would_play_twice")
        if replay is not None and type(replay) is not bool:
            raise ValueError(f"{vid}: would_play_twice must be true, false or null")
        if replay is None:
            pending.append("Would you play it twice? unanswered")
        if not isinstance(item.get("lesson_recalled"), str) or not item["lesson_recalled"].strip():
            pending.append("Unaided lesson recall missing")
        missing_scores = [key for key, value in scores.items() if value is None]
        if missing_scores:
            pending.append("Missing scores: " + ", ".join(missing_scores))
        # Never turn unanswered criteria into zero or manufacture a listening result.
        total = None if pending else round(sum(scores[key] * weight / 10 for key, weight in WEIGHTS.items()), 2)
        rows.append({"id": vid, "status": "rejected" if rejected else "pending" if pending else "eligible",
                     "weighted_score_out_of_100": total, "pending": pending, "rejection_reasons": rejected,
                     "would_play_twice": replay})
    any_pending = any(row["pending"] for row in rows)
    ranked = sorted((row for row in rows if row["status"] == "eligible"), key=lambda row: (-row["weighted_score_out_of_100"], row["id"]))
    winner = None
    if not any_pending and ranked:
        if len(ranked) == 1 or ranked[0]["weighted_score_out_of_100"] > ranked[1]["weighted_score_out_of_100"]:
            winner = ranked[0]["id"]
    status = "pending" if any_pending else "complete" if ranked else "rejected"
    return {"status": status, "variants": rows, "ranking": [row["id"] for row in ranked],
            "provisional_preference": winner, "approved": False, "publication_performed": False,
            "limits": "Human-entered assessments, not authenticated identities or proof of factual truth. A ranking is provisional and grants no generation, spending, rights or release approval."}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", type=Path)
    parser.add_argument("--require-complete", action="store_true")
    args = parser.parse_args()
    try:
        result = review(json.loads(args.path.read_text(encoding="utf-8")))
    except (OSError, ValueError, TypeError) as error:
        print(json.dumps({"status": "invalid", "error": str(error), "approved": False}, indent=2))
        return 1
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 1 if args.require_complete and result["status"] != "complete" else 0


if __name__ == "__main__":
    raise SystemExit(main())
