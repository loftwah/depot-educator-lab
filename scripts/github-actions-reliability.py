#!/usr/bin/env python3
"""Analyse saved GitHub Status snapshots for issue #113.

Python 3.11+; standard library only. This program never fetches network data.
It verifies raw/source-manifest.json, reads the saved official JSON snapshots,
and writes deterministic CSV/JSON datasets plus original SVG graphics.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import statistics
from collections import Counter
from dataclasses import dataclass
from datetime import date, datetime, time, timedelta, timezone
from pathlib import Path
from typing import Any, Iterable
from zoneinfo import ZoneInfo

SCRIPT_VERSION = "1.0.0"
ACTIONS_COMPONENT_ID = "br0l2tvcx85d"
ANALYSIS_END = datetime(2026, 12, 8, 0, 0, 0, tzinfo=timezone.utc)
WINDOWS = {
    "90d": ANALYSIS_END - timedelta(days=90),
    "365d": ANALYSIS_END - timedelta(days=365),
}
UTC = timezone.utc
AEDT = ZoneInfo("Australia/Melbourne")
SEED_IDS = ("53t083fsgv4t", "v78mpshn6902", "121bhnw0ptrb")

KNOWN_LIMITATIONS = [
    "A Statuspage incident window is the public record lifecycle, not uniform downtime for every customer or workflow.",
    "monitoring_at is the first official monitoring transition. It is not proof that every job recovered; backlogs and stale logs can remain.",
    "Counts and status hours have no denominator of workflow runs, job attempts, customers or organisations. They are not a reliability score or SLA.",
    "The recent GitHub incidents feed returns 50 records and ignored page/per_page probes; the three-month history.json pages supply the longer census.",
    "The census covers publicly accessible GitHub.com status records. GHES/data-resident incidents are included only if GitHub also published them on this status page.",
    "Component-ID filtering excludes text-only Actions effects that GitHub did not assign to component br0l2tvcx85d.",
    "Monthly RCA counts and times do not always match public status records; discrepancies are retained in FACT_CHECK.md rather than silently reconciled.",
    "Depot's public legacy API returned 25 records from 2026-05-28T23:04:51Z to 2026-12-03T23:40:32Z and ignored pagination, so it is not a matched 90/365-day comparison.",
    "Snapshots were fetched after the fixed analysis end. Records are filtered to the fixed half-open windows; later page edits may be present in the retained bytes.",
    "This pack is agent-produced source analysis, not independent human verification or production publication.",
]


class EvidenceError(RuntimeError):
    """Raised when retained evidence is missing, inconsistent or corrupted."""


@dataclass(frozen=True)
class Incident:
    incident_id: str
    name: str
    status: str
    impact: str
    created_at: datetime
    updated_at: datetime | None
    monitoring_at: datetime | None
    resolved_at: datetime | None
    components: tuple[tuple[str, str], ...]
    updates: tuple[dict[str, Any], ...]
    shortlink: str | None
    source_url: str
    raw_path: str
    raw_sha256: str

    @property
    def component_ids(self) -> set[str]:
        return {component_id for component_id, _ in self.components}

    @property
    def end_at(self) -> datetime:
        return self.resolved_at or ANALYSIS_END

    @property
    def scope(self) -> str:
        if self.component_ids == {ACTIONS_COMPONENT_ID}:
            return "actions_only"
        if ACTIONS_COMPONENT_ID in self.component_ids:
            return "multi_component_github"
        return "unknown"


def parse_timestamp(value: str | None) -> datetime | None:
    if not value:
        return None
    return datetime.fromisoformat(value.replace("Z", "+00:00")).astimezone(UTC)


def iso_utc(value: datetime | None) -> str | None:
    if value is None:
        return None
    return value.astimezone(UTC).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def iso_melbourne(value: datetime | None) -> str | None:
    if value is None:
        return None
    return value.astimezone(AEDT).isoformat(timespec="milliseconds")


def seconds_between(start: datetime | None, end: datetime | None) -> float | None:
    if start is None or end is None:
        return None
    return round((end - start).total_seconds(), 3)


def rounded(value: float | None) -> float | None:
    return None if value is None else round(value, 6)


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def read_json(path: Path) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        raise EvidenceError(f"Cannot read JSON {path}: {exc}") from exc


def has_actions_component(components: Iterable[tuple[str, str]]) -> bool:
    return any(component_id == ACTIONS_COMPONENT_ID for component_id, _ in components)


def load_verified_manifest(evidence_dir: Path) -> dict[str, Any]:
    manifest_path = evidence_dir / "raw" / "source-manifest.json"
    manifest = read_json(manifest_path)
    if parse_timestamp(manifest.get("analysis_end_utc")) != ANALYSIS_END:
        raise EvidenceError("Manifest analysis end does not match the fixed 2026-12-08T00:00:00Z end")
    entries = manifest.get("entries")
    if not isinstance(entries, list) or not entries:
        raise EvidenceError("Manifest has no entries")
    seen: set[str] = set()
    for entry in entries:
        relative = entry.get("path")
        if not isinstance(relative, str) or relative in seen:
            raise EvidenceError(f"Invalid or duplicate manifest path: {relative!r}")
        seen.add(relative)
        path = evidence_dir / "raw" / relative
        if not path.is_file():
            raise EvidenceError(f"Missing snapshot: {path}")
        actual = sha256_file(path)
        if actual != entry.get("sha256"):
            raise EvidenceError(f"SHA-256 mismatch for {relative}: {actual} != {entry.get('sha256')}")
        if path.stat().st_size != entry.get("byte_count"):
            raise EvidenceError(f"Byte-count mismatch for {relative}")
    return manifest


def entry_by_path(manifest: dict[str, Any]) -> dict[str, dict[str, Any]]:
    return {entry["path"]: entry for entry in manifest["entries"]}


def load_incidents(evidence_dir: Path, manifest: dict[str, Any]) -> tuple[list[Incident], dict[str, Any]]:
    entries = entry_by_path(manifest)
    incidents: list[Incident] = []
    excluded_without_actions: list[str] = []
    invalid_intervals: list[str] = []
    for relative, entry in sorted(entries.items()):
        if entry.get("kind") != "github_incident":
            continue
        payload = read_json(evidence_dir / "raw" / relative)
        raw = payload.get("incident")
        if not isinstance(raw, dict):
            raise EvidenceError(f"Incident payload missing incident object: {relative}")
        incident_id = raw.get("id")
        if incident_id != Path(relative).stem:
            raise EvidenceError(f"Incident ID/path mismatch: {relative} vs {incident_id!r}")
        components = tuple(
            (str(component.get("id")), str(component.get("name")))
            for component in raw.get("components", [])
        )
        if not has_actions_component(components):
            excluded_without_actions.append(incident_id)
            continue
        created = parse_timestamp(raw.get("created_at"))
        resolved = parse_timestamp(raw.get("resolved_at"))
        if created is None or (resolved is not None and resolved < created):
            invalid_intervals.append(incident_id)
            continue
        updates = tuple(raw.get("incident_updates", []))
        monitoring = parse_timestamp(raw.get("monitoring_at"))
        if monitoring is None:
            monitoring = next(
                (
                    parse_timestamp(update.get("created_at"))
                    for update in updates
                    if update.get("status") == "monitoring"
                ),
                None,
            )
        incidents.append(
            Incident(
                incident_id=incident_id,
                name=str(raw.get("name") or ""),
                status=str(raw.get("status") or ""),
                impact=str(raw.get("impact") or "unknown"),
                created_at=created,
                updated_at=parse_timestamp(raw.get("updated_at")),
                monitoring_at=monitoring,
                resolved_at=resolved,
                components=components,
                updates=updates,
                shortlink=raw.get("shortlink"),
                source_url=f"https://www.githubstatus.com/incidents/{incident_id}",
                raw_path=relative,
                raw_sha256=entry["sha256"],
            )
        )

    history_ids: list[str] = []
    history_pages: list[dict[str, Any]] = []
    for page in range(1, 6):
        relative = f"github/history-actions-page-{page}.json"
        payload = read_json(evidence_dir / "raw" / relative)
        page_ids = [
            incident["code"]
            for month in payload.get("months", [])
            for incident in month.get("incidents", [])
        ]
        history_ids.extend(page_ids)
        history_pages.append(
            {
                "page": page,
                "source_url": entries[relative]["source_url"],
                "start_time": payload.get("start_time"),
                "end_time": payload.get("end_time"),
                "actions_candidate_count": len(page_ids),
                "sha256": entries[relative]["sha256"],
            }
        )
    history_unique = list(dict.fromkeys(history_ids))
    loaded_ids = {incident.incident_id for incident in incidents}
    history_start = min(parse_timestamp(page["start_time"]) for page in history_pages)
    history_end = max(parse_timestamp(page["end_time"]) for page in history_pages)
    coverage = {
        "history_pages": history_pages,
        "history_coverage_start_utc": iso_utc(history_start),
        "history_coverage_end_utc": iso_utc(history_end),
        "covers_365d_window": history_start <= WINDOWS["365d"] and history_end >= ANALYSIS_END,
        "covers_90d_window": history_start <= WINDOWS["90d"] and history_end >= ANALYSIS_END,
        "history_candidate_count": len(history_unique),
        "individual_record_count": len(loaded_ids),
        "missing_individual_records": sorted(set(history_unique) - loaded_ids),
        "extra_individual_records": sorted(loaded_ids - set(history_unique)),
        "excluded_without_actions_component": sorted(excluded_without_actions),
        "invalid_intervals": sorted(invalid_intervals),
        "unresolved_incident_ids": sorted(i.incident_id for i in incidents if i.resolved_at is None),
    }
    if coverage["missing_individual_records"] or coverage["extra_individual_records"]:
        raise EvidenceError(f"History/individual coverage mismatch: {coverage}")
    return incidents, coverage


def overlaps_window(incident: Incident, start: datetime, end: datetime) -> bool:
    return incident.created_at < end and incident.end_at > start


def clipped_interval(incident: Incident, start: datetime, end: datetime) -> tuple[datetime, datetime]:
    return max(incident.created_at, start), min(incident.end_at, end)


def dates_touched(start: datetime, end: datetime) -> list[date]:
    if end <= start:
        return []
    last = (end - timedelta(microseconds=1)).date()
    return [start.date() + timedelta(days=offset) for offset in range((last - start.date()).days + 1)]


def merge_intervals(intervals: Iterable[tuple[datetime, datetime, str]]) -> list[dict[str, Any]]:
    ordered = sorted(intervals, key=lambda item: (item[0], item[1], item[2]))
    merged: list[list[Any]] = []
    for start, end, incident_id in ordered:
        if end <= start:
            continue
        if not merged or start > merged[-1][1]:
            merged.append([start, end, [incident_id]])
        else:
            merged[-1][1] = max(merged[-1][1], end)
            merged[-1][2].append(incident_id)
    return [
        {
            "start_utc": iso_utc(start),
            "end_utc": iso_utc(end),
            "start_melbourne": iso_melbourne(start),
            "end_melbourne": iso_melbourne(end),
            "duration_seconds": round((end - start).total_seconds(), 3),
            "duration_hours": rounded((end - start).total_seconds() / 3600),
            "incident_count": len(ids),
            "incident_ids": sorted(ids),
        }
        for start, end, ids in merged
    ]


def union_seconds(segments: Iterable[dict[str, Any]]) -> float:
    return round(sum(float(segment["duration_seconds"]) for segment in segments), 3)


def duration_stats(values: Iterable[float | None]) -> dict[str, Any]:
    present = sorted(float(value) for value in values if value is not None)
    if not present:
        return {"count": 0, "sum_seconds": None, "mean_seconds": None, "median_seconds": None, "min_seconds": None, "max_seconds": None}
    return {
        "count": len(present),
        "sum_seconds": round(sum(present), 3),
        "mean_seconds": rounded(statistics.mean(present)),
        "median_seconds": rounded(statistics.median(present)),
        "min_seconds": rounded(present[0]),
        "max_seconds": rounded(present[-1]),
    }


def severity_counts(incidents: Iterable[Incident]) -> dict[str, int]:
    counts = Counter(incident.impact for incident in incidents)
    return {key: counts.get(key, 0) for key in ("critical", "major", "minor", "none", "unknown")}


def scope_counts(incidents: Iterable[Incident]) -> dict[str, int]:
    counts = Counter(incident.scope for incident in incidents)
    return {key: counts.get(key, 0) for key in ("actions_only", "multi_component_github", "unknown")}


def component_counts(incidents: Iterable[Incident]) -> list[dict[str, Any]]:
    counts: Counter[tuple[str, str]] = Counter()
    for incident in incidents:
        counts.update(incident.components)
    return [
        {"component_id": component_id, "component_name": name, "incident_count": count}
        for (component_id, name), count in sorted(counts.items(), key=lambda item: (-item[1], item[0][0]))
    ]


def incident_row(incident: Incident, window: str, start: datetime, end: datetime) -> dict[str, Any]:
    clipped_start, clipped_end = clipped_interval(incident, start, end)
    return {
        "window": window,
        "incident_id": incident.incident_id,
        "name": incident.name,
        "status": incident.status,
        "severity": incident.impact,
        "scope": incident.scope,
        "created_at_utc": iso_utc(incident.created_at),
        "created_at_melbourne": iso_melbourne(incident.created_at),
        "first_monitoring_at_utc": iso_utc(incident.monitoring_at),
        "first_monitoring_at_melbourne": iso_melbourne(incident.monitoring_at),
        "resolved_at_utc": iso_utc(incident.resolved_at),
        "resolved_at_melbourne": iso_melbourne(incident.resolved_at),
        "status_duration_seconds": seconds_between(incident.created_at, incident.end_at),
        "created_to_monitoring_seconds": seconds_between(incident.created_at, incident.monitoring_at),
        "monitoring_to_resolution_seconds": seconds_between(incident.monitoring_at, incident.resolved_at),
        "window_clipped_start_utc": iso_utc(clipped_start),
        "window_clipped_end_utc": iso_utc(clipped_end),
        "window_clipped_duration_seconds": round((clipped_end - clipped_start).total_seconds(), 3),
        "affected_utc_dates": ";".join(day.isoformat() for day in dates_touched(clipped_start, clipped_end)),
        "component_ids": ";".join(component_id for component_id, _ in incident.components),
        "component_names": ";".join(name for _, name in incident.components),
        "source_url": incident.source_url,
        "shortlink": incident.shortlink or "",
        "raw_path": incident.raw_path,
        "raw_sha256": incident.raw_sha256,
    }


def month_ranges(start: datetime, end: datetime) -> Iterable[tuple[int, int, datetime, datetime]]:
    cursor = date(start.year, start.month, 1)
    while datetime(cursor.year, cursor.month, 1, tzinfo=UTC) < end:
        if cursor.month == 12:
            next_cursor = date(cursor.year + 1, 1, 1)
        else:
            next_cursor = date(cursor.year, cursor.month + 1, 1)
        month_start = max(datetime(cursor.year, cursor.month, 1, tzinfo=UTC), start)
        month_end = min(datetime(next_cursor.year, next_cursor.month, 1, tzinfo=UTC), end)
        yield cursor.year, cursor.month, month_start, month_end
        cursor = next_cursor


def build_window_summary(
    window: str,
    start: datetime,
    incidents: list[Incident],
) -> tuple[dict[str, Any], list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    end = ANALYSIS_END
    included = sorted(
        (incident for incident in incidents if overlaps_window(incident, start, end)),
        key=lambda incident: (incident.created_at, incident.incident_id),
    )
    rows = [incident_row(incident, window, start, end) for incident in included]

    status_intervals = [clipped_interval(incident, start, end) for incident in included]
    monitoring_intervals = [
        (max(incident.created_at, start), min(incident.monitoring_at, end), incident.incident_id)
        for incident in included
        if incident.monitoring_at is not None and incident.monitoring_at > incident.created_at
    ]
    status_union = merge_intervals((a, b, incident.incident_id) for incident, (a, b) in zip(included, status_intervals))
    monitoring_union = merge_intervals(monitoring_intervals)

    affected_dates = sorted({day for a, b in status_intervals for day in dates_touched(a, b)})
    raw_status_sum = sum(seconds_between(incident.created_at, incident.end_at) or 0 for incident in included)
    clipped_status_sum = sum((b - a).total_seconds() for a, b in status_intervals)

    timeline_rows: list[dict[str, Any]] = []
    for kind, segments in (("status_to_final_resolution", status_union), ("created_to_first_monitoring", monitoring_union)):
        for segment in segments:
            timeline_rows.append({"window": window, "interval_kind": kind, **segment})

    month_rows: list[dict[str, Any]] = []
    for year, month, month_start, month_end in month_ranges(start, end):
        starting = [incident for incident in included if month_start <= incident.created_at < month_end]
        overlapping = [incident for incident in included if incident.created_at < month_end and incident.end_at > month_start]
        days = sorted(
            {
                day
                for incident in overlapping
                for day in dates_touched(*clipped_interval(incident, month_start, month_end))
            }
        )
        full_month_start = datetime(year, month, 1, tzinfo=UTC)
        full_month_end = (
            datetime(year + 1, 1, 1, tzinfo=UTC)
            if month == 12
            else datetime(year, month + 1, 1, tzinfo=UTC)
        )
        month_rows.append(
            {
                "window": window,
                "month": f"{year:04d}-{month:02d}",
                "coverage_start_utc": iso_utc(month_start),
                "coverage_end_utc": iso_utc(month_end),
                "partial_month": month_start != full_month_start or month_end != full_month_end,
                "incident_starts_count": len(starting),
                "incidents_overlapping_count": len(overlapping),
                "affected_utc_days_count": len(days),
                "actions_only_starts": scope_counts(starting)["actions_only"],
                "multi_component_starts": scope_counts(starting)["multi_component_github"],
                **{f"severity_{key}": value for key, value in severity_counts(starting).items()},
                "incident_ids": ";".join(incident.incident_id for incident in starting),
            }
        )

    day_rows: list[dict[str, Any]] = []
    cursor = start.date()
    while datetime(cursor.year, cursor.month, cursor.day, tzinfo=UTC) < end:
        day_start = datetime(cursor.year, cursor.month, cursor.day, tzinfo=UTC)
        day_end = day_start + timedelta(days=1)
        active = [incident for incident in included if incident.created_at < day_end and incident.end_at > day_start]
        day_rows.append(
            {
                "window": window,
                "date_utc": cursor.isoformat(),
                "day_of_week": cursor.strftime("%A"),
                "incident_count": len(active),
                "actions_only_count": scope_counts(active)["actions_only"],
                "multi_component_count": scope_counts(active)["multi_component_github"],
                **{f"severity_{key}": value for key, value in severity_counts(active).items()},
                "incident_ids": ";".join(incident.incident_id for incident in active),
            }
        )
        cursor += timedelta(days=1)

    summary = {
        "window": window,
        "start_utc_inclusive": iso_utc(start),
        "end_utc_exclusive": iso_utc(end),
        "start_melbourne_inclusive": iso_melbourne(start),
        "end_melbourne_exclusive": iso_melbourne(end),
        "calendar_days": (end - start).days,
        "incident_count": len(included),
        "incident_ids": [incident.incident_id for incident in included],
        "unique_affected_utc_days_count": len(affected_dates),
        "unique_affected_utc_dates": [day.isoformat() for day in affected_dates],
        "severity_counts": severity_counts(included),
        "scope_counts": scope_counts(included),
        "affected_components": component_counts(included),
        "status_incident_duration": {
            "sum_incident_seconds_unclipped": round(raw_status_sum, 3),
            "sum_incident_seconds_clipped": round(clipped_status_sum, 3),
            "overlapping_interval_union_seconds": union_seconds(status_union),
            "overlapping_interval_union_hours": rounded(union_seconds(status_union) / 3600),
            "overlap_removed_seconds": round(clipped_status_sum - union_seconds(status_union), 3),
            "union_segment_count": len(status_union),
            "union_segments": status_union,
        },
        "created_to_first_monitoring": {
            **duration_stats(seconds_between(incident.created_at, incident.monitoring_at) for incident in included),
            "overlapping_interval_union_seconds": union_seconds(monitoring_union),
            "overlapping_interval_union_hours": rounded(union_seconds(monitoring_union) / 3600),
            "union_segment_count": len(monitoring_union),
            "missing_monitoring_at_count": sum(incident.monitoring_at is None for incident in included),
        },
        "first_monitoring_to_final_resolution": duration_stats(
            seconds_between(incident.monitoring_at, incident.resolved_at) for incident in included
        ),
        "resolved_incident_count": sum(incident.resolved_at is not None for incident in included),
        "unresolved_incident_count": sum(incident.resolved_at is None for incident in included),
        "interpretation": "Status-record intervals only; not universal customer downtime, workflow failure rate, availability percentage or SLA.",
    }
    return summary, rows, month_rows, day_rows, timeline_rows


def find_update(incident: Incident, phrase: str) -> dict[str, Any] | None:
    needle = phrase.casefold()
    matches = [
        update
        for update in incident.updates
        if needle in str(update.get("body") or "").casefold()
    ]
    if not matches:
        return None
    update = min(matches, key=lambda item: parse_timestamp(item.get("created_at")) or ANALYSIS_END)
    return {
        "status": update.get("status"),
        "created_at_utc": update.get("created_at"),
        "created_at_melbourne": iso_melbourne(parse_timestamp(update.get("created_at"))),
        "body": update.get("body"),
    }


def seed_record(incident: Incident) -> dict[str, Any]:
    record = {
        "incident_id": incident.incident_id,
        "name": incident.name,
        "severity": incident.impact,
        "scope": incident.scope,
        "created_at_utc": iso_utc(incident.created_at),
        "created_at_melbourne": iso_melbourne(incident.created_at),
        "first_monitoring_at_utc": iso_utc(incident.monitoring_at),
        "first_monitoring_at_melbourne": iso_melbourne(incident.monitoring_at),
        "resolved_at_utc": iso_utc(incident.resolved_at),
        "resolved_at_melbourne": iso_melbourne(incident.resolved_at),
        "status_duration_seconds": seconds_between(incident.created_at, incident.end_at),
        "status_duration_minutes": rounded((incident.end_at - incident.created_at).total_seconds() / 60),
        "created_to_monitoring_seconds": seconds_between(incident.created_at, incident.monitoring_at),
        "monitoring_to_resolution_seconds": seconds_between(incident.monitoring_at, incident.resolved_at),
        "components": [{"id": component_id, "name": name} for component_id, name in incident.components],
        "source_url": incident.source_url,
        "shortlink": incident.shortlink,
        "raw_path": incident.raw_path,
        "raw_sha256": incident.raw_sha256,
    }
    if incident.incident_id == "53t083fsgv4t":
        record["backlog_reported_update"] = find_update(incident, "remaining backlog")
    elif incident.incident_id == "v78mpshn6902":
        record["two_percent_delayed_starts_update"] = find_update(incident, "about 2% of Actions runs")
        record["stale_logs_update"] = find_update(incident, "stale Actions logs")
    elif incident.incident_id == "121bhnw0ptrb":
        record["actions_recovery_reported_update"] = find_update(incident, "including GitHub Actions")
        record["actions_fully_recovered_update"] = find_update(incident, "GitHub Actions has fully recovered")
        record["workflow_events_repeat_update"] = find_update(incident, "need to be repeated")
    return record


def depot_scope(evidence_dir: Path, manifest: dict[str, Any]) -> dict[str, Any]:
    entries = entry_by_path(manifest)
    feed_path = "depot/incidents.json"
    probe_path = "depot/incidents-page2-probe.json"
    feed = read_json(evidence_dir / "raw" / feed_path)
    records = feed.get("incidents", [])
    created = [parse_timestamp(record.get("created_at")) for record in records]
    return {
        "source_url": entries[feed_path]["source_url"],
        "raw_path": feed_path,
        "raw_sha256": entries[feed_path]["sha256"],
        "record_count": len(records),
        "oldest_created_at_utc": iso_utc(min(value for value in created if value is not None)),
        "newest_created_at_utc": iso_utc(max(value for value in created if value is not None)),
        "page2_probe_sha256": entries[probe_path]["sha256"],
        "pagination_probe_identical": entries[probe_path]["sha256"] == entries[feed_path]["sha256"],
        "scope_limit": "Only the 25 records exposed by the public legacy feed; pagination was ignored. No matched uptime, incident-rate or vendor-superiority comparison is made.",
    }


def svg_escape(value: Any) -> str:
    return (
        str(value)
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&apos;")
    )


def write_frequency_svg(path: Path, month_rows: list[dict[str, Any]]) -> None:
    rows = [row for row in month_rows if row["window"] == "365d"]
    width, height = 1100, 560
    left, top, plot_width, plot_height = 72, 96, 980, 330
    maximum = max(int(row["incident_starts_count"]) for row in rows)
    slot = plot_width / len(rows)
    bar_width = slot * 0.62
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-labelledby="title desc">',
        '<title id="title">GitHub Actions-component incident starts by month</title>',
        '<desc id="desc">Monthly public status incident counts from December 2025 through December 2026. December months are partial. Counts are not downtime or reliability scores.</desc>',
        '<rect width="100%" height="100%" fill="#ffffff"/>',
        '<g font-family="system-ui, sans-serif" fill="#17202a">',
        '<text x="36" y="38" font-size="24" font-weight="700">GitHub Actions-component incident starts by month</text>',
        '<text x="36" y="66" font-size="14" fill="#475569">2025-12-08 to 2026-12-08 UTC · public status records · partial December months shaded lighter</text>',
    ]
    for tick in range(0, maximum + 1, 2):
        y = top + plot_height - (tick / maximum) * plot_height
        parts.append(f'<line x1="{left}" y1="{y:.2f}" x2="{left + plot_width}" y2="{y:.2f}" stroke="#e2e8f0"/>')
        parts.append(f'<text x="{left - 14}" y="{y + 5:.2f}" text-anchor="end" font-size="12" fill="#64748b">{tick}</text>')
    for index, row in enumerate(rows):
        count = int(row["incident_starts_count"])
        bar_height = (count / maximum) * plot_height if count else 0
        x = left + slot * index + (slot - bar_width) / 2
        y = top + plot_height - bar_height
        fill = "#93c5fd" if row["partial_month"] == "True" else "#2563eb"
        parts.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{bar_width:.2f}" height="{bar_height:.2f}" rx="3" fill="{fill}"/>')
        parts.append(f'<text x="{x + bar_width / 2:.2f}" y="{y - 8:.2f}" text-anchor="middle" font-size="13" font-weight="600">{count}</text>')
        label = row["month"][2:]
        parts.append(f'<text x="{x + bar_width / 2:.2f}" y="{top + plot_height + 24}" text-anchor="end" transform="rotate(-35 {x + bar_width / 2:.2f} {top + plot_height + 24})" font-size="11" fill="#475569">{label}</text>')
    parts.extend(
        [
            f'<text x="36" y="500" font-size="13" fill="#334155">Source: official GitHub Status history and individual incident snapshots in this pack.</text>',
            '<text x="36" y="522" font-size="13" fill="#334155">Counts use exact Actions component ID br0l2tvcx85d. No workflow-run or customer denominator is available.</text>',
            '<text x="36" y="544" font-size="12" fill="#64748b">Chart data: data/frequency_by_month.csv · Fixed end 2026-12-08T00:00:00Z</text>',
            '</g></svg>',
        ]
    )
    path.write_text("\n".join(parts) + "\n", encoding="utf-8")


def write_timeline_svg(path: Path, incident_rows: list[dict[str, Any]]) -> None:
    rows = [row for row in incident_rows if row["window"] == "90d"]
    width, height = 1200, 840
    left, top, plot_width = 220, 104, 930
    row_height = 21
    plot_height = row_height * len(rows)
    start, end = WINDOWS["90d"], ANALYSIS_END
    total_seconds = (end - start).total_seconds()
    colours = {"critical": "#dc2626", "major": "#d97706", "minor": "#64748b", "none": "#0f766e", "unknown": "#7c3aed"}
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-labelledby="title desc">',
        '<title id="title">Ninety-day GitHub Actions status-incident timeline</title>',
        '<desc id="desc">Twenty-eight public status intervals containing the Actions component between 9 September and 8 December 2026 UTC. Bars are status-record windows, not universal customer downtime.</desc>',
        '<rect width="100%" height="100%" fill="#ffffff"/>',
        '<g font-family="system-ui, sans-serif" fill="#17202a">',
        '<text x="36" y="38" font-size="24" font-weight="700">Ninety-day GitHub Actions status-incident timeline</text>',
        '<text x="36" y="66" font-size="14" fill="#475569">2026-09-09T00:00:00Z to 2026-12-08T00:00:00Z · 28 records · 23 affected UTC days</text>',
    ]
    for month in (datetime(2026, 9, 1, tzinfo=UTC), datetime(2026, 10, 1, tzinfo=UTC), datetime(2026, 11, 1, tzinfo=UTC), datetime(2026, 12, 1, tzinfo=UTC), end):
        x = left + ((month - start).total_seconds() / total_seconds) * plot_width
        parts.append(f'<line x1="{x:.2f}" y1="{top - 8}" x2="{x:.2f}" y2="{top + plot_height}" stroke="#cbd5e1"/>')
        parts.append(f'<text x="{x:.2f}" y="{top - 18}" text-anchor="middle" font-size="12" fill="#475569">{month.strftime("%Y-%m-%d")}</text>')
    for index, row in enumerate(rows):
        incident_start = parse_timestamp(row["created_at_utc"])
        incident_end = parse_timestamp(row["resolved_at_utc"]) or end
        x1 = left + ((incident_start - start).total_seconds() / total_seconds) * plot_width
        x2 = left + ((incident_end - start).total_seconds() / total_seconds) * plot_width
        y = top + index * row_height
        colour = colours.get(row["severity"], colours["unknown"])
        parts.append(f'<text x="204" y="{y + 14}" text-anchor="end" font-size="11" fill="#334155">{svg_escape(row["incident_id"])}</text>')
        parts.append(f'<line x1="{left}" y1="{y + 10}" x2="{left + plot_width}" y2="{y + 10}" stroke="#f1f5f9"/>')
        parts.append(f'<rect x="{x1:.2f}" y="{y + 4}" width="{max(3, x2 - x1):.2f}" height="12" rx="2" fill="{colour}"><title>{svg_escape(row["incident_id"])} · {svg_escape(row["name"])} · {svg_escape(row["severity"])}</title></rect>')
    legend_y = top + plot_height + 34
    for index, severity in enumerate(("critical", "major", "minor")):
        x = 220 + index * 150
        parts.append(f'<rect x="{x}" y="{legend_y - 12}" width="18" height="12" rx="2" fill="{colours[severity]}"/>')
        parts.append(f'<text x="{x + 26}" y="{legend_y - 1}" font-size="12" fill="#334155">{severity}</text>')
    parts.extend(
        [
            f'<text x="36" y="{legend_y + 38}" font-size="13" fill="#334155">Source: official GitHub Status individual incident snapshots in this pack.</text>',
            f'<text x="36" y="{legend_y + 60}" font-size="13" fill="#334155">Bars are created_at to resolved_at. They are not uniform customer downtime, workflow failure rates or SLA measurements.</text>',
            f'<text x="36" y="{legend_y + 82}" font-size="12" fill="#64748b">Chart data: data/incidents_90d.csv and data/timeline_intervals.csv</text>',
            '</g></svg>',
        ]
    )
    path.write_text("\n".join(parts) + "\n", encoding="utf-8")


def write_failure_domains_svg(path: Path) -> None:
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="650" viewBox="0 0 1200 650" role="img" aria-labelledby="title desc">',
        '<title id="title">CI release failure domains</title>',
        '<desc id="desc">Original conceptual diagram showing GitHub source and dispatch dependencies, Depot GitHub Actions runners, Depot CI orchestration, and external dependencies.</desc>',
        '<rect width="100%" height="100%" fill="#ffffff"/>',
        '<defs><marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L0,6 L9,3 z" fill="#475569"/></marker></defs>',
        '<g font-family="system-ui, sans-serif" fill="#17202a">',
        '<text x="36" y="40" font-size="24" font-weight="700">Where a release can be blocked</text>',
        '<text x="36" y="68" font-size="14" fill="#475569">Original conceptual diagram · architecture boundaries, not a reliability ranking</text>',
        '<rect x="55" y="120" width="270" height="120" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>',
        '<text x="80" y="158" font-size="18" font-weight="700">GitHub source and events</text>',
        '<text x="80" y="188" font-size="14">push · pull request · schedule</text>',
        '<text x="80" y="212" font-size="14">repository/API availability</text>',
        '<rect x="430" y="105" width="300" height="125" rx="12" fill="#fee2e2" stroke="#dc2626" stroke-width="2"/>',
        '<text x="455" y="143" font-size="18" font-weight="700">GitHub Actions control plane</text>',
        '<text x="455" y="173" font-size="14">dispatch · dependencies · checks</text>',
        '<text x="455" y="197" font-size="14">logs · workflow triggers</text>',
        '<rect x="430" y="300" width="300" height="125" rx="12" fill="#dbeafe" stroke="#2563eb" stroke-width="2"/>',
        '<text x="455" y="338" font-size="18" font-weight="700">Depot CI control plane</text>',
        '<text x="455" y="368" font-size="14">own orchestration for eligible</text>',
        '<text x="455" y="392" font-size="14">Depot-hosted workflows</text>',
        '<rect x="855" y="105" width="290" height="125" rx="12" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>',
        '<text x="880" y="143" font-size="18" font-weight="700">Depot Actions runners</text>',
        '<text x="880" y="173" font-size="14">compute for GitHub Actions jobs</text>',
        '<text x="880" y="197" font-size="14">still waits for GitHub dispatch</text>',
        '<rect x="855" y="300" width="290" height="125" rx="12" fill="#dcfce7" stroke="#16a34a" stroke-width="2"/>',
        '<text x="880" y="338" font-size="18" font-weight="700">Depot CI execution</text>',
        '<text x="880" y="368" font-size="14">jobs can run independently of</text>',
        '<text x="880" y="392" font-size="14">GitHub Actions orchestration</text>',
        '<line x1="325" y1="165" x2="420" y2="165" stroke="#475569" stroke-width="2" marker-end="url(#arrow)"/>',
        '<line x1="730" y1="165" x2="845" y2="165" stroke="#475569" stroke-width="2" marker-end="url(#arrow)"/>',
        '<line x1="325" y1="205" x2="350" y2="205" stroke="#475569" stroke-width="2"/>',
        '<line x1="350" y1="205" x2="350" y2="360" stroke="#475569" stroke-width="2"/>',
        '<line x1="350" y1="360" x2="420" y2="360" stroke="#475569" stroke-width="2" marker-end="url(#arrow)"/>',
        '<line x1="730" y1="360" x2="845" y2="360" stroke="#475569" stroke-width="2" marker-end="url(#arrow)"/>',
        '<rect x="55" y="485" width="1090" height="80" rx="12" fill="#f8fafc" stroke="#94a3b8" stroke-dasharray="6 5"/>',
        '<text x="80" y="518" font-size="17" font-weight="700">External dependencies remain</text>',
        '<text x="80" y="545" font-size="14">package/CDN downloads · container registry · identity and secrets · deploy target · required checks and approvals</text>',
        '<line x1="580" y1="425" x2="580" y2="475" stroke="#475569" stroke-width="2" marker-end="url(#arrow)"/>',
        '<line x1="1000" y1="425" x2="1000" y2="475" stroke="#475569" stroke-width="2" marker-end="url(#arrow)"/>',
        '<text x="36" y="602" font-size="13" fill="#334155">Sources: Depot CI vs. Depot GitHub Actions runners; How to use Depot as an alternative to GitHub; GitHub October 2026 availability report.</text>',
        '<text x="36" y="624" font-size="12" fill="#64748b">Depot documentation is vendor-published architecture guidance, not independent outage or customer-impact evidence.</text>',
        '</g></svg>',
    ]
    path.write_text("\n".join(parts) + "\n", encoding="utf-8")


def write_graphics(graphics_dir: Path, incident_rows: list[dict[str, Any]], month_rows: list[dict[str, Any]]) -> None:
    graphics_dir.mkdir(parents=True, exist_ok=True)
    write_frequency_svg(graphics_dir / "actions-incident-frequency-365d.svg", month_rows)
    write_timeline_svg(graphics_dir / "actions-incident-timeline-90d.svg", incident_rows)
    write_failure_domains_svg(graphics_dir / "ci-failure-domains.svg")
    paths = sorted(graphics_dir.glob("*.svg"))
    (graphics_dir / "SHA256SUMS").write_text(
        "".join(f"{sha256_file(path)}  {path.name}\n" for path in paths),
        encoding="utf-8",
    )


def write_csv(path: Path, rows: list[dict[str, Any]], fieldnames: list[str]) -> None:
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def output_checksums(output_dir: Path) -> None:
    paths = sorted(path for path in output_dir.iterdir() if path.is_file() and path.name != "SHA256SUMS")
    (output_dir / "SHA256SUMS").write_text(
        "".join(f"{sha256_file(path)}  {path.name}\n" for path in paths),
        encoding="utf-8",
    )


def analyse(evidence_dir: Path, output_dir: Path, graphics_dir: Path | None = None) -> dict[str, Any]:
    manifest = load_verified_manifest(evidence_dir)
    incidents, coverage = load_incidents(evidence_dir, manifest)
    by_id = {incident.incident_id: incident for incident in incidents}
    missing_seeds = sorted(set(SEED_IDS) - set(by_id))
    if missing_seeds:
        raise EvidenceError(f"Missing seed incidents: {missing_seeds}")

    output_dir.mkdir(parents=True, exist_ok=True)
    summaries: dict[str, Any] = {}
    all_incident_rows: list[dict[str, Any]] = []
    all_month_rows: list[dict[str, Any]] = []
    all_day_rows: list[dict[str, Any]] = []
    all_timeline_rows: list[dict[str, Any]] = []
    for window, start in WINDOWS.items():
        summary, incident_rows, month_rows, day_rows, timeline_rows = build_window_summary(window, start, incidents)
        summaries[window] = summary
        all_incident_rows.extend(incident_rows)
        all_month_rows.extend(month_rows)
        all_day_rows.extend(day_rows)
        all_timeline_rows.extend(timeline_rows)
        write_csv(output_dir / f"incidents_{window}.csv", incident_rows, list(incident_rows[0]) if incident_rows else [])

    write_csv(output_dir / "frequency_by_month.csv", all_month_rows, list(all_month_rows[0]))
    write_csv(output_dir / "frequency_by_day.csv", all_day_rows, list(all_day_rows[0]))
    write_csv(output_dir / "timeline_intervals.csv", all_timeline_rows, list(all_timeline_rows[0]))

    metric_rows: list[dict[str, Any]] = []
    for window, summary in summaries.items():
        metrics = {
            "incident_count": summary["incident_count"],
            "unique_affected_utc_days_count": summary["unique_affected_utc_days_count"],
            "status_union_seconds": summary["status_incident_duration"]["overlapping_interval_union_seconds"],
            "status_union_hours": summary["status_incident_duration"]["overlapping_interval_union_hours"],
            "created_to_monitoring_union_seconds": summary["created_to_first_monitoring"]["overlapping_interval_union_seconds"],
            "actions_only_count": summary["scope_counts"]["actions_only"],
            "multi_component_github_count": summary["scope_counts"]["multi_component_github"],
        }
        for metric, value in metrics.items():
            metric_rows.append({"window": window, "metric": metric, "value": value})
    write_csv(output_dir / "summary_metrics.csv", metric_rows, ["window", "metric", "value"])

    recent = read_json(evidence_dir / "raw" / "github" / "incidents.json")
    recent_records = recent.get("incidents", [])
    entries = entry_by_path(manifest)
    result = {
        "schema_version": 1,
        "script_version": SCRIPT_VERSION,
        "script_sha256": sha256_file(Path(__file__)),
        "analysis_end_utc": iso_utc(ANALYSIS_END),
        "analysis_end_melbourne": iso_melbourne(ANALYSIS_END),
        "source_manifest_created_at_utc": manifest["manifest_created_at_utc"],
        "source_manifest_created_at_melbourne": manifest["manifest_created_at_aedt"],
        "method": {
            "windows": "Half-open UTC intervals [start, end); an incident is included when its status interval overlaps the window.",
            "actions_selection": "Exact component ID br0l2tvcx85d in each individual official incident record; never name matching alone.",
            "duration": "created_at to resolved_at, or to the fixed analysis end while unresolved. monitoring_at is reported separately.",
            "affected_day": "A UTC calendar date touched by a clipped status interval, using an exclusive end.",
            "union": "Overlapping or touching status intervals are merged before summing time.",
            "frequency": "Monthly incident starts and overlapping counts are both supplied; daily counts use interval overlap.",
            "timezones": "UTC is canonical. Melbourne local timestamps use Australia/Melbourne: AEDT (UTC+11) in December and AEST (UTC+10) outside daylight saving; the offset is explicit in every value.",
            "denominators": "No run/customer/job-attempt denominators are available, so no rate, score, availability percentage or SLA is calculated.",
        },
        "source_coverage": {
            **coverage,
            "manifest_entry_count": manifest["entry_count"],
            "raw_byte_count": sum(entry["byte_count"] for entry in manifest["entries"]),
            "recent_feed": {
                "source_url": entries["github/incidents.json"]["source_url"],
                "record_count": len(recent_records),
                "oldest_created_at_utc": min(record["created_at"] for record in recent_records),
                "newest_created_at_utc": max(record["created_at"] for record in recent_records),
                "sha256": entries["github/incidents.json"]["sha256"],
                "page2_probe_identical": entries["github/incidents-page2-probe.json"]["sha256"] == entries["github/incidents.json"]["sha256"],
                "per_page_100_probe_identical": entries["github/incidents-per-page-100-probe.json"]["sha256"] == entries["github/incidents.json"]["sha256"],
            },
            "official_html_snapshots": [
                {
                    "path": entry["path"],
                    "source_url": entry["source_url"],
                    "final_url": entry["final_url"],
                    "canonical_url": entry.get("canonical_url"),
                    "published_at_utc": entry.get("published_at_utc"),
                    "title": entry.get("title"),
                    "fetched_at_utc": entry["fetched_at_utc"],
                    "fetched_at_melbourne": entry["fetched_at_aedt"],
                    "sha256": entry["sha256"],
                }
                for entry in manifest["entries"]
                if entry["path"].startswith("html/")
            ],
        },
        "windows": summaries,
        "seed_verification": [seed_record(by_id[incident_id]) for incident_id in SEED_IDS],
        "depot_status_scope": depot_scope(evidence_dir, manifest),
        "known_limitations": KNOWN_LIMITATIONS,
        "claims_not_supported": [
            "Universal customer downtime equal to status incident duration",
            "Workflow failure rate or availability percentage",
            "SLA breach or compliance determination",
            "Depot customer impact or lack of impact during GitHub incidents",
            "Vendor reliability superiority or a reliability score",
        ],
    }
    (output_dir / "summary.json").write_text(json.dumps(result, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    output_checksums(output_dir)
    if graphics_dir is not None:
        write_graphics(graphics_dir, all_incident_rows, all_month_rows)
    return result


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--evidence-dir",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "evidence" / "github-actions-reliability-20261208",
    )
    parser.add_argument("--output-dir", type=Path)
    parser.add_argument("--graphics-dir", type=Path)
    args = parser.parse_args()
    evidence_dir = args.evidence_dir.resolve()
    output_dir = (args.output_dir or evidence_dir / "data").resolve()
    graphics_dir = (args.graphics_dir or evidence_dir / "graphics").resolve()
    result = analyse(evidence_dir, output_dir, graphics_dir)
    print(
        json.dumps(
            {
                "analysis_end_utc": result["analysis_end_utc"],
                "90d": {
                    "incidents": result["windows"]["90d"]["incident_count"],
                    "affected_days": result["windows"]["90d"]["unique_affected_utc_days_count"],
                    "status_union_hours": result["windows"]["90d"]["status_incident_duration"]["overlapping_interval_union_hours"],
                },
                "365d": {
                    "incidents": result["windows"]["365d"]["incident_count"],
                    "affected_days": result["windows"]["365d"]["unique_affected_utc_days_count"],
                    "status_union_hours": result["windows"]["365d"]["status_incident_duration"]["overlapping_interval_union_hours"],
                },
                "output_dir": str(output_dir),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
