import hashlib
import json
from pathlib import Path
import unittest

from scripts.manifest import validate_manifest, ready_issues


BASE = Path(__file__).resolve().parents[1] / "evidence/support-shift"


class CreatorKitTests(unittest.TestCase):
    def setUp(self):
        self.record = json.loads((BASE / "manifest.json").read_text())

    def test_issue_feedback_and_access_stay_separate(self):
        self.assertEqual(validate_manifest(self.record), [])
        self.assertIn("Owner has not opened the publishing gate", ready_issues(self.record, BASE))
        self.assertEqual(self.record["evidence"]["independent_replay"]["status"], "pending")
        self.assertEqual(self.record["outcome"]["human_starts"], 0)
        self.assertIsNone(self.record["outcome"]["human_rate"])
        observation = self.record["feedback"][0]
        self.assertNotEqual(observation["target_revision_sha256"], self.record["artifact"]["revision_sha256"])
        observation["original_text"] += " This change was never reported."
        self.assertTrue(any("wording" in issue for issue in validate_manifest(self.record)))

    def test_elapsed_time_and_first_useful_action(self):
        evidence = self.record["evidence"]["local_replay"]
        raw = (BASE / evidence["receipt_path"]).read_bytes()
        self.assertEqual(hashlib.sha256(raw).hexdigest(), evidence["receipt_sha256"])
        run = json.loads(raw)
        self.assertTrue(run["synthetic"])
        self.assertEqual(run["source"], self.record["source"]["revision"])
        script = (BASE / self.record["artifact"]["path"]).read_bytes()
        self.assertEqual(hashlib.sha256(script).hexdigest(), run["script_sha256"],
                         "The exercise changed. Recheck the support handoff before reusing it.")
        self.assertEqual(run["script_sha256"], self.record["source"]["working_tree_sha256"])
        self.assertEqual(run["script_sha256"], self.record["artifact"]["revision_sha256"])
        attempts = run["attempts"]
        self.assertEqual([row["pass"] for row in attempts], [False, False, True, True])
        self.assertEqual(attempts[1]["job"], attempts[2]["job"])
        self.assertNotEqual(attempts[1]["explanation"], attempts[2]["explanation"])
        self.assertEqual(attempts[2]["slot"], self.record["outcome"]["synthetic_first_result_slot"])
        self.assertEqual(attempts[3]["slot"], self.record["outcome"]["synthetic_transfer_slot"])
        self.assertEqual(attempts[3]["action"], "hold")
        for row in attempts:
            self.assertAlmostEqual(row["elapsed_since_start_s"], row["utc_epoch"] - run["started"])
        self.assertGreater(attempts[1]["elapsed_since_start_s"], attempts[1]["decision_s"] + 1)
