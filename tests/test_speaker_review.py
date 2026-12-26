import json
import io
from contextlib import redirect_stdout
import subprocess
import sys
import unittest
from datetime import datetime, timezone

from scripts.speaker_review import SOURCE, CHECKS, FIELDS, cues, review, rehearse

NOW = datetime(2026, 12, 23, tzinfo=timezone.utc)


class SpeakerReview(unittest.TestCase):
    def setUp(self):
        self.book = json.loads(SOURCE.read_text())

    def test_never_authorise_or_print_copy(self):
        notes = {name: True for name in CHECKS}
        notes.update({field: "private words" for field in FIELDS})
        notes.update(call="gdg", revision=1, contact="contact@example.invalid", policy=False)
        self.book["calls"]["gdg"]["limits"] = {"title": {"words": 1}}
        result = review(self.book, "gdg", NOW, notes)
        self.assertEqual(result["status"], "needs review")
        self.assertEqual(result["fields"]["title"], {"words": 2, "characters": 13})
        self.assertIn("policy", result["follow_up"])
        self.assertIn("title exceeds limit", result["follow_up"])
        self.assertNotIn("private words", json.dumps(result))
        self.assertNotIn("contact@", json.dumps(result))

    def test_missing_and_wrong_scope(self):
        for notes in ({}, {"call": "cloud", "revision": 1, "funding": True},
                      {"call": "gdg", "revision": 0, "funding": True}):
            report = review(self.book, "gdg", NOW, notes)
            for gap in ("affiliation", "funding", "abstract", "policy"):
                self.assertIn(gap, report["follow_up"])

    def test_deadline_in_local_zone(self):
        close = datetime(2027, 1, 30, 1, tzinfo=timezone.utc)
        report = review(self.book, "data", close)
        self.assertEqual(report["status"], "expired")
        self.assertIn("refresh sources", report["follow_up"])

    def test_remote_deadline_changes_day(self):
        result = review(self.book, "remote", NOW)
        self.assertEqual(result["deadline_local"]["melbourne"], "2027-01-22T10:59:00+11:00")
        self.assertEqual(result["format"], "online")

    def test_no_submission_mode(self):
        cmd = [sys.executable, "scripts/speaker_review.py", "--review", "gdg", "--submit"]
        attempt = subprocess.run(cmd, capture_output=True)
        self.assertEqual(attempt.returncode, 2)
        self.assertFalse(attempt.stdout)

    def test_cue_drift(self):
        for duration in (5, 10, 30, 45):
            clock = iter([0, 60, 120, 185, 240, duration * 60 + 7])
            out = io.StringIO()
            with redirect_stdout(out):
                rehearse(self.book, duration, clock.__next__, lambda _: None)
            self.assertIn(f"{duration:02}:00 stop · actual {duration * 60 + 7}s · +7s", out.getvalue())

    def test_slot_and_recovery(self):
        for duration in (5, 10, 30, 45):
            self.assertEqual(list(cues(self.book, duration))[-1], f"{duration:02}:00 stop")
        self.book["cutsMinutes"]["5"].pop()
        with self.assertRaises(ValueError):
            list(cues(self.book, 5))
        self.book["cutsMinutes"]["10"][-1] += 1
        with self.assertRaises(ValueError):
            list(cues(self.book, 10))
