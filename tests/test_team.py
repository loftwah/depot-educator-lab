import json
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "examples/linkarooie-academy"))
import team
sys.path.pop(0)


class WorkspaceTests(unittest.TestCase):
    def setUp(self):
        self.s = team.Service()
        self.call = self.s.handle
        self.a = self.s.provision("north", 0, "Blue shift", 1)
        self.b = self.s.provision("south", 1, "Gold shift", 2)
        self.u = self.call(self.a, "north", "invite", role="learner")
        self.i = self.call(self.a, "north", "invite", role="instructor")
        self.answer = dict(job="2210", operation="read", reason="scoped")
        self.call(self.i, "north", "assign")

    def test_boundary(self):
        for op in ("preview", "history", "help", "export", "submit", "search", "reset"):
            with self.assertRaises(PermissionError):
                self.call(self.u, "south", op)
        for token, op in [(self.u, "reply"), (self.i, "submit"), (self.u, "export")]:
            with self.assertRaises(PermissionError):
                self.call(token, "north", op)
        self.assertEqual(self.call(self.u, "north", "search", text="Gold"), [])
        self.assertEqual(self.call(self.u, "north", "search", text="blue"), ["Blue shift"])
        self.assertNotIn("Moss", self.call(self.u, "north", "preview"))
        self.call(self.u, "north", "help", text="Need the old tab")
        self.assertNotIn("old tab", self.call(self.b, "south", "export"))

    def test_revoke(self):
        job = self.call(self.u, "north", "queue", **self.answer)
        self.call(self.a, "north", "offboard", member=self.u)
        with self.assertRaises(PermissionError):
            self.s.execute(job)
        with self.assertRaises(PermissionError):
            self.call(self.u, "north", "brief")
        with self.assertRaises(ValueError):
            self.call(self.a, "north", "invite", role="learner")
        self.assertEqual(self.call(self.i, "north", "history")["attempts"], [])

    def test_recovery(self):
        job = self.call(self.u, "north", "queue", **self.answer)
        self.assertTrue(self.s.execute(job)["passed"])
        with self.assertRaises(ValueError):
            self.call(self.u, "north", "submit", **self.answer)
        backup = self.call(self.a, "north", "export")
        self.assertNotIn(self.u, backup)
        second = team.Service()
        with self.assertRaises(ValueError):
            second.recover("south", backup)
        damaged = json.loads(backup)
        damaged["room"]["preview"] = ""
        with self.assertRaises(ValueError):
            second.recover("north", json.dumps(damaged))
        admin = second.recover("north", backup)
        self.assertEqual(second.handle(admin, "north", "export"), backup)
        with self.assertRaises(PermissionError):
            second.handle(self.u, "north", "preview")
        self.call(self.a, "north", "reset")
        self.assertFalse(json.loads(self.call(self.a, "north", "export"))["room"]["attempts"])
        with self.assertRaises(PermissionError):
            self.call(self.i, "north", "history")

    def test_dependency(self):
        before = self.call(self.u, "north", "preview")
        self.s.refresh("next")
        self.assertEqual(before, self.call(self.u, "north", "preview"))
        self.assertEqual(self.call(self.u, "north", "brief")["review"], "next")
        with self.assertRaises(ValueError):
            self.call(self.u, "north", "submit", **self.answer)
