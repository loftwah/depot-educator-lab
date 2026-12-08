#!/usr/bin/env python3
"""Focused checks for the issue #113 GitHub Actions evidence analyzer."""

from __future__ import annotations

import csv
import importlib.util
import json
from pathlib import Path
import sys
import tempfile
import unittest
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone

REPO = Path(__file__).resolve().parents[1]
SCRIPT = REPO / "scripts" / "github-actions-reliability.py"
EVIDENCE = REPO / "evidence" / "github-actions-reliability-20261208"
SPEC = importlib.util.spec_from_file_location("github_actions_reliability", SCRIPT)
assert SPEC and SPEC.loader
MODULE = importlib.util.module_from_spec(SPEC)
sys.modules[SPEC.name] = MODULE
SPEC.loader.exec_module(MODULE)


class HelperTests(unittest.TestCase):
    def test_component_id_not_name_matching(self) -> None:
        self.assertTrue(MODULE.has_actions_component([("br0l2tvcx85d", "Renamed by GitHub")]))
        self.assertFalse(MODULE.has_actions_component([("other-id", "Actions")]))
        self.assertFalse(MODULE.has_actions_component([]))

    def test_interval_union_merges_overlap_and_touching(self) -> None:
        start = MODULE.ANALYSIS_END - timedelta(days=1)
        segments = MODULE.merge_intervals(
            [
                (start, start + timedelta(hours=2), "b"),
                (start + timedelta(hours=1), start + timedelta(hours=3), "a"),
                (start + timedelta(hours=3), start + timedelta(hours=4), "c"),
                (start + timedelta(hours=5), start + timedelta(hours=6), "d"),
            ]
        )
        self.assertEqual(len(segments), 2)
        self.assertEqual(segments[0]["duration_seconds"], 4 * 3600)
        self.assertEqual(segments[0]["incident_ids"], ["a", "b", "c"])
        self.assertEqual(MODULE.union_seconds(segments), 5 * 3600)

    def test_affected_day_uses_exclusive_end(self) -> None:
        start = datetime(2026, 12, 1, 23, 0, tzinfo=timezone.utc)
        self.assertEqual(
            MODULE.dates_touched(start, start + timedelta(hours=2)),
            [start.date(), (start + timedelta(days=1)).date()],
        )
        self.assertEqual(
            MODULE.dates_touched(start, datetime(2026, 12, 2, tzinfo=timezone.utc)),
            [start.date()],
        )

    def test_hash_mismatch_is_rejected(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            (root / "raw").mkdir()
            (root / "raw" / "sample.json").write_text('{"ok": true}\n', encoding="utf-8")
            manifest = {
                "analysis_end_utc": "2026-12-08T00:00:00Z",
                "entries": [
                    {
                        "path": "sample.json",
                        "sha256": "0" * 64,
                        "byte_count": (root / "raw" / "sample.json").stat().st_size,
                    }
                ],
            }
            (root / "raw" / "source-manifest.json").write_text(json.dumps(manifest), encoding="utf-8")
            with self.assertRaises(MODULE.EvidenceError):
                MODULE.load_verified_manifest(root)


class SnapshotTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.temporary = tempfile.TemporaryDirectory()
        cls.output = Path(cls.temporary.name) / "data"
        cls.graphics = Path(cls.temporary.name) / "graphics"
        cls.result = MODULE.analyse(EVIDENCE, cls.output, cls.graphics)
        cls.summary = json.loads((cls.output / "summary.json").read_text(encoding="utf-8"))

    @classmethod
    def tearDownClass(cls) -> None:
        cls.temporary.cleanup()

    def test_fixed_windows_and_counts(self) -> None:
        self.assertEqual(self.summary["analysis_end_utc"], "2026-12-08T00:00:00.000Z")
        self.assertEqual(self.result["windows"]["90d"]["start_utc_inclusive"], "2026-09-09T00:00:00.000Z")
        self.assertEqual(self.result["windows"]["365d"]["start_utc_inclusive"], "2025-12-08T00:00:00.000Z")
        self.assertEqual(self.result["windows"]["90d"]["incident_count"], 28)
        self.assertEqual(self.result["windows"]["365d"]["incident_count"], 83)
        self.assertEqual(self.result["windows"]["90d"]["unique_affected_utc_days_count"], 23)
        self.assertEqual(self.result["windows"]["365d"]["unique_affected_utc_days_count"], 71)

    def test_union_and_severity_scope(self) -> None:
        ninety = self.result["windows"]["90d"]
        self.assertEqual(ninety["status_incident_duration"]["overlapping_interval_union_seconds"], 218084.57)
        self.assertEqual(ninety["status_incident_duration"]["overlap_removed_seconds"], 0.0)
        self.assertEqual(ninety["severity_counts"], {"critical": 12, "major": 5, "minor": 11, "none": 0, "unknown": 0})
        self.assertEqual(ninety["scope_counts"], {"actions_only": 7, "multi_component_github": 21, "unknown": 0})
        self.assertEqual(self.result["windows"]["365d"]["severity_counts"]["minor"], 37)

    def test_seed_timestamps_and_actions_recovery(self) -> None:
        seeds = {record["incident_id"]: record for record in self.result["seed_verification"]}
        self.assertEqual(seeds["53t083fsgv4t"]["created_at_utc"], "2026-12-07T19:29:21.279Z")
        self.assertEqual(seeds["53t083fsgv4t"]["first_monitoring_at_utc"], "2026-12-07T19:56:00.543Z")
        self.assertEqual(seeds["53t083fsgv4t"]["resolved_at_utc"], "2026-12-07T20:09:21.968Z")
        self.assertEqual(seeds["v78mpshn6902"]["created_at_utc"], "2026-12-04T01:00:28.085Z")
        self.assertEqual(seeds["v78mpshn6902"]["resolved_at_utc"], "2026-12-04T02:30:11.506Z")
        self.assertEqual(seeds["121bhnw0ptrb"]["created_at_utc"], "2026-12-02T16:26:01.677Z")
        self.assertEqual(seeds["121bhnw0ptrb"]["resolved_at_utc"], "2026-12-02T20:51:24.527Z")
        self.assertEqual(
            seeds["121bhnw0ptrb"]["actions_recovery_reported_update"]["created_at_utc"],
            "2026-12-02T19:25:31.594Z",
        )
        self.assertEqual(
            seeds["121bhnw0ptrb"]["actions_fully_recovered_update"]["created_at_utc"],
            "2026-12-02T19:52:27.156Z",
        )

    def test_source_coverage_and_depot_limit(self) -> None:
        coverage = self.result["source_coverage"]
        self.assertEqual(coverage["history_candidate_count"], 90)
        self.assertEqual(coverage["individual_record_count"], 90)
        self.assertEqual(coverage["missing_individual_records"], [])
        self.assertTrue(coverage["covers_365d_window"])
        self.assertTrue(coverage["recent_feed"]["page2_probe_identical"])
        self.assertTrue(coverage["recent_feed"]["per_page_100_probe_identical"])
        depot = self.result["depot_status_scope"]
        self.assertEqual(depot["record_count"], 25)
        self.assertTrue(depot["pagination_probe_identical"])

    def test_csv_outputs_and_partial_months(self) -> None:
        with (self.output / "incidents_90d.csv").open(encoding="utf-8", newline="") as handle:
            self.assertEqual(len(list(csv.DictReader(handle))), 28)
        with (self.output / "incidents_365d.csv").open(encoding="utf-8", newline="") as handle:
            self.assertEqual(len(list(csv.DictReader(handle))), 83)
        with (self.output / "frequency_by_day.csv").open(encoding="utf-8", newline="") as handle:
            self.assertEqual(len(list(csv.DictReader(handle))), 455)
        with (self.output / "frequency_by_month.csv").open(encoding="utf-8", newline="") as handle:
            months = list(csv.DictReader(handle))
        self.assertEqual(len(months), 17)
        ninety_months = {row["month"]: row for row in months if row["window"] == "90d"}
        self.assertEqual(ninety_months["2026-09"]["partial_month"], "True")
        self.assertEqual(ninety_months["2026-10"]["partial_month"], "False")
        self.assertEqual(ninety_months["2026-12"]["partial_month"], "True")

    def test_no_unsupported_reliability_claim(self) -> None:
        text = json.dumps(self.summary).lower()
        self.assertIn("not universal customer downtime", text)
        self.assertIn("no rate, score, availability percentage or sla", text)
        self.assertIn("vendor reliability superiority", text)

    def test_original_svg_graphics_are_well_formed(self) -> None:
        names = {
            "actions-incident-frequency-365d.svg",
            "actions-incident-timeline-90d.svg",
            "ci-failure-domains.svg",
        }
        self.assertEqual({path.name for path in self.graphics.glob("*.svg")}, names)
        for name in names:
            root = ET.parse(self.graphics / name).getroot()
            self.assertTrue(root.tag.endswith("svg"))
            self.assertIsNotNone(root.find("{http://www.w3.org/2000/svg}title"))


if __name__ == "__main__":
    unittest.main(verbosity=2)
