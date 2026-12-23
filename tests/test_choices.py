import json
import subprocess
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parents[1] / "examples" / "choices"


def read(*args):
    return json.loads(subprocess.check_output([sys.executable, HERE / "briefs.py", *args]))


class Briefs(unittest.TestCase):
    def test_current_and_historical_import(self):
        full = read("--all")
        self.assertEqual(len(full), 40)
        self.assertEqual(len({item["requestId"] for item in full}), 40)
        self.assertEqual(read(), [item for item in full if item["tags"][1] == "review"])
        self.assertEqual([item["tags"][0] for item in read()], ["DL-03", "DL-16", "DL-39"])
        self.assertEqual(full[31]["tags"], ["DL-32", "history"])
        self.assertIn("pull/140", full[31]["sources"][-1]["url"])
        self.assertTrue(all("selected" not in item for item in full))
        self.assertEqual(full[2]["recommendation"]["choice"], "option-b")
        original = json.loads((HERE / "proposals.json").read_text())
        self.assertIn("Cache invalidation", original["DL-03"]["basis"])
        self.assertNotEqual(full[2]["recommendation"]["basis"], original["DL-03"]["basis"])
