import importlib.util
import json
import tempfile
import unittest
from datetime import datetime, timezone
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location("educator_manifest", ROOT / "scripts" / "manifest.py")
manifest = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(manifest)


def draft():
    return json.loads((ROOT / "templates" / "episode-manifest.json").read_text())


def reviewed_fixture(directory):
    """Synthetic records exercise the gate; they are not real media or approvals."""
    data = draft()
    data["status"] = "approved"
    for filename, content in (("cut.mp4", b"synthetic test bytes, not a film"), ("local.json", b"local test receipt"), ("independent.json", b"independent test receipt")):
        (directory / filename).write_bytes(content)
    revision = manifest.digest((directory / "cut.mp4").read_bytes())
    data["source"]["revision"] = "a" * 40
    data["source"]["working_tree_sha256"] = "b" * 64
    data["artifact"] = {"path": "cut.mp4", "revision_sha256": revision, "duration_seconds": 75, "uncut": True}
    for claim in data["claims"]:
        claim.update(status="verified", reviewer_type="human", reviewer="test-owner", checked_at_utc="2026-01-01T00:00:00Z")
    data["evidence"]["local_replay"] = {"status": "verified", "receipt_path": "local.json", "receipt_sha256": manifest.digest((directory / "local.json").read_bytes())}
    data["evidence"]["independent_replay"] = {
        "status": "verified", "reviewer_type": "human", "reviewer": "independent-test-person", "independent": True,
        "source_revision": "a" * 40, "working_tree_sha256": "b" * 64, "artifact_revision_sha256": revision,
        "receipt_path": "independent.json", "receipt_sha256": manifest.digest((directory / "independent.json").read_bytes())
    }
    data["owner_decision"] = {"action": "approved", "reviewer_type": "human", "reviewer": "loftwah", "artifact_revision_sha256": revision, "idempotency_key": "test-decision"}
    data["rights"] = {"status": "cleared", "reviewer_type": "human", "reviewer": "test-owner", "artifact_revision_sha256": revision, "evidence": "Synthetic rights record for a unit test only"}
    data["technical_reviewed"] = data["caption_reviewed"] = data["publishing_gate"] = True
    data["destination"] = "https://example.com/synthetic-test-only"
    data["publication_approval"] = {"reviewer_type": "human", "reviewer": "loftwah", "artifact_revision_sha256": revision,
        "capability": "publish", "idempotency_key": "test-publication", "destination": data["destination"], "expires_at_utc": "2099-01-01T00:00:00Z"}
    return data


class ManifestTests(unittest.TestCase):
    def test_draft_is_valid_but_cannot_pass_readiness(self):
        data = draft()
        self.assertEqual(manifest.validate_manifest(data), [])
        self.assertTrue(manifest.ready_issues(data, ROOT))

    def test_false_remote_claim_cannot_use_local_evidence(self):
        data = draft()
        data["claims"][0].update(status="verified", evidence_kind="remote_run", reviewer_type="human", reviewer="test", checked_at_utc="2026-01-01T00:00:00Z")
        self.assertTrue(any("remote-run claim" in error for error in manifest.validate_manifest(data)))

    def test_remote_verified_without_a_real_run_reference_is_rejected(self):
        data = draft()
        data["evidence"]["remote_run"]["status"] = "verified"
        errors = manifest.validate_manifest(data)
        self.assertTrue(any("actual run id" in error for error in errors))
        self.assertTrue(any("receipt path" in error for error in errors))

    def test_stale_owner_approval_is_rejected(self):
        data = draft()
        data["artifact"]["revision_sha256"] = "a" * 64
        data["owner_decision"] = {"action": "approved", "reviewer_type": "human", "reviewer": "loftwah", "artifact_revision_sha256": "b" * 64, "idempotency_key": "test"}
        self.assertTrue(any("stale" in error for error in manifest.validate_manifest(data)))

    def test_changed_original_feedback_or_out_of_range_timecode_is_rejected(self):
        data = draft()
        data["artifact"].update(revision_sha256="a" * 64, duration_seconds=70)
        data["feedback"] = [{"target_revision_sha256": "a" * 64, "original_text": "Changed wording", "original_text_sha256": manifest.digest(b"Original wording"), "start_ms": 1, "end_ms": 71000}]
        errors = manifest.validate_manifest(data)
        self.assertTrue(any("wording" in error for error in errors))
        self.assertTrue(any("beyond" in error for error in errors))

    def test_byte_change_invalidates_preflight_even_when_review_metadata_matches(self):
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            data = reviewed_fixture(base)
            self.assertEqual(manifest.ready_issues(data, base), [])
            (base / "cut.mp4").write_bytes(b"changed synthetic cut")
            self.assertTrue(any("bytes changed" in error for error in manifest.ready_issues(data, base)))

    def test_agent_or_owner_replay_does_not_count_as_independent_human(self):
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            data = reviewed_fixture(base)
            data["evidence"]["independent_replay"]["reviewer_type"] = "agent"
            self.assertTrue(manifest.ready_issues(data, base))
            data["evidence"]["independent_replay"].update(reviewer_type="human", reviewer="loftwah")
            self.assertTrue(any("owner cannot" in error for error in manifest.ready_issues(data, base)))

    def test_expired_or_wrong_destination_approval_is_rejected(self):
        with tempfile.TemporaryDirectory() as folder:
            base = Path(folder)
            data = reviewed_fixture(base)
            data["publication_approval"].update(expires_at_utc="2025-01-01T00:00:00Z", destination="https://example.org/different")
            errors = manifest.ready_issues(data, base, datetime(2026, 1, 1, tzinfo=timezone.utc))
            self.assertTrue(any("expired" in error for error in errors))
            self.assertTrue(any("destination" in error for error in errors))

    def test_editorial_decision_cannot_open_the_publication_gate(self):
        data = json.loads((ROOT / "templates" / "editorial-decision.json").read_text())
        self.assertEqual(manifest.validate_manifest(data), [])
        data["publishing_gate"] = True
        self.assertTrue(manifest.validate_manifest(data))


if __name__ == "__main__":
    unittest.main()
