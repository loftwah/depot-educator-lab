import json
import os
from pathlib import Path
import sqlite3
import subprocess
import sys
import tempfile
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / "examples/linkarooie-academy/support.py"


class SupportTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.db = Path(self.temp.name) / ".lab-runs/support-1.sqlite"
        self.call("start", 1)

    def call(self, command, code=0):
        process = subprocess.run([sys.executable, SCRIPT, "1", *command.split()],
                                 cwd=self.temp.name, capture_output=True, text=True,
                                 env={**os.environ, "TOKEN": "fictional-private-value"}, timeout=5)
        self.assertEqual(process.returncode, code, process.stderr)
        self.assertNotIn("fictional-private-value", process.stdout + process.stderr)
        return process.stdout

    def inspect(self):
        return json.loads(self.call("inspect"))

    def test_replay_and_transfer(self):
        initial = self.inspect()
        self.call("start", 1)
        self.assertEqual(initial, self.inspect())
        self.call("try 2 2210 read green", 1)
        self.call("try 3 2210 read scoped")
        self.call("try 3 2210 hold withdrawn", 2)
        self.call("try 4 3902 read scoped", 1)
        self.call("try 5 3902 hold withdrawn")
        result = self.inspect()
        self.call("try 5 3902 hold withdrawn")
        self.assertEqual(result, self.inspect())
        self.assertEqual(result["status"], "complete")
        self.assertEqual([x["pass"] for x in result["attempts"]], [False, False, True, False, True])
        self.assertIn("checkout timed out", json.dumps(result))
        self.assertNotIn("parser exited", json.dumps(result))
        self.assertEqual(list(self.db.parent.iterdir()), [self.db])

    def test_lease_and_writer_lock(self):
        db = sqlite3.connect(self.db)
        self.addCleanup(db.close)
        db.execute("BEGIN IMMEDIATE")
        self.call("try 2 2210 read scoped", 2)
        data = json.loads(db.execute("SELECT receipt FROM mission").fetchone()[0])
        data["expires"] = 1
        db.execute("UPDATE mission SET receipt=?", (json.dumps(data),))
        db.commit()
        self.call("try 2 2210 read scoped", 2)
        self.assertEqual(self.inspect()["status"], "expired")
        self.assertEqual(len(self.inspect()["attempts"]), 1)

    def test_stop_and_restart(self):
        self.call("stop")
        revoked = self.inspect()
        self.call("stop")
        self.call("start", 1)
        self.call("try 2 2210 read scoped", 2)
        self.assertEqual(revoked, self.inspect())
        self.assertEqual(revoked["status"], "revoked")

    def test_budget(self):
        for slot in range(2, 13):
            self.call(f"try {slot} 2211 read green", 1)
        self.call("try 13 2210 read scoped", 2)
        self.assertEqual(self.inspect()["status"], "exhausted")
