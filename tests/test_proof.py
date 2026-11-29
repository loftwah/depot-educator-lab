import contextlib
import importlib.util
import io
import json
from pathlib import Path
import tempfile
import unittest

SPEC = importlib.util.spec_from_file_location("proof", Path(__file__).resolve().parents[1] / "scripts/proof.py")
proof = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(proof)


class ProofTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.out = Path(cls.temp.name) / "run"
        with contextlib.redirect_stdout(io.StringIO()):
            cls.receipt = proof.run(cls.out)

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def test_real_regression_keeps_head_and_restores_source(self):
        r = proof.verify(self.receipt)
        self.assertEqual([p["exit_code"] for p in r["phases"]], [0, 1, 0])
        self.assertEqual(len({p["fixture_head"] for p in r["phases"]}), 1)
        self.assertEqual(r["independent_replay"]["status"], "pending")

    def test_modified_log_is_rejected(self):
        log = self.out / "regression.log"
        original = log.read_bytes()
        try:
            log.write_text("Pretend everything passed")
            with self.assertRaisesRegex(ValueError, "integrity"):
                proof.verify(self.receipt)
        finally:
            log.write_bytes(original)

    def test_local_cannot_be_relabeled_remote(self):
        r = json.loads(self.receipt.read_text())
        r["remote"]["status"] = "verified"
        alt = self.out / "invalid.json"
        alt.write_text(json.dumps(r))
        with self.assertRaisesRegex(ValueError, "remote"):
            proof.verify(alt)

    def test_existing_output_is_preserved(self):
        with self.assertRaisesRegex(ValueError, "already exists"):
            proof.run(self.out)


if __name__ == "__main__":
    unittest.main()
