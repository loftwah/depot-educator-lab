import tempfile
from pathlib import Path
import unittest

from scripts import intel, learning


class ReplayTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.db = intel.database(self.root / "private")
        self.addCleanup(self.db.close)
        learning.setup(self.db)
        for path in learning.dependencies(self.root):
            source = self.root / path
            source.parent.mkdir(parents=True, exist_ok=True)
            source.write_text(path)
        self.item = dict(thread="phone", owner="lab", wording="  original\nwords  ",
                         evidence="local capture", revision="a", task="open session",
                         help="none", outcome="failed", decision="correct", reason="missing draft")

    def test_private_thread(self):
        first = learning.record(self.db, self.item, self.root)
        learning.record(self.db, dict(self.item, revision="b", outcome="passed",
                                     decision="keep", evidence="independent check"), self.root)
        self.assertEqual(self.db.execute("SELECT count(*) FROM signals").fetchone()[0], 0)
        brief = str(learning.decision(learning.review(self.db, "phone", self.root)))
        for text in ("independent check", "local capture", "original", "phone"):
            self.assertNotIn(text, brief)
        history = learning.review(self.db, "phone", self.root)["history"]
        self.assertEqual(history[0]["wording"], self.item["wording"])
        self.assertEqual(history[1]["previous"], first)
        self.assertEqual(history[1]["needs_review"], {})
        path = "examples/docker-cache/Dockerfile.before"
        (self.root / path).write_text("changed")
        updated = learning.review(self.db, "phone", self.root)
        self.assertEqual(updated["history"][0]["sources"], history[0]["sources"])
        changes = updated["inbox"]["needs_review"]
        self.assertEqual(list(changes), [path])
        self.assertEqual(changes[path]["affects"], ["clinic/source", "make docker-cache"])
        (self.root / path).unlink()
        self.assertIn(path, learning.review(self.db, "phone", self.root)["inbox"]["needs_review"])

    def test_inconclusive(self):
        for choice in ("defer", "stop"):
            learning.record(self.db, dict(self.item, outcome="inconclusive", decision=choice), self.root)
        with self.assertRaises(ValueError):
            learning.record(self.db, dict(self.item, decision="keep"), self.root)
        with self.assertRaises(ValueError):
            learning.record(self.db, dict(self.item, person="unexpected"), self.root)
