#!/usr/bin/env python3
"""Validate an editable lesson record; readiness is a local preflight, not authority."""

import argparse
import hashlib
import json
import math
import re
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit


SHA256 = re.compile(r"^[0-9a-f]{64}$")
REVISION = re.compile(r"^[0-9a-f]{40}(?:[0-9a-f]{24})?$")


def digest(value):
    return hashlib.sha256(value).hexdigest()


def text(value):
    return isinstance(value, str) and bool(value.strip())


def number(value):
    return type(value) in (int, float) and math.isfinite(value)


def https(value):
    if not isinstance(value, str):
        return False
    try:
        url = urlsplit(value)
        return url.scheme == "https" and bool(url.hostname) and not url.username and not url.password
    except ValueError:
        return False


def timestamp(value):
    if not isinstance(value, str):
        return None
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
        return parsed if parsed.utcoffset() is not None else None
    except ValueError:
        return None


def validate_decision(data):
    errors = []
    if data.get("schema_version") != 1 or data.get("document_type") != "editorial_decision":
        errors.append("Unsupported editorial decision schema")
    if not text(data.get("id")) or not text(data.get("question")):
        errors.append("Decision needs an id and question")
    options = data.get("options")
    if not isinstance(options, dict) or set(options) != {"A", "B", "C"}:
        errors.append("Decision needs options A, B and C")
    elif any(not text(value) for value in options.values()):
        errors.append("Each option needs editable descriptive text")
    suggested = data.get("suggested_pick")
    if suggested is not None and suggested not in {"A", "B", "C"}:
        errors.append("Suggested pick must be A, B or C")
    chosen = data.get("chosen_pick")
    if chosen is not None and chosen not in {"A", "B", "C"}:
        errors.append("Chosen pick must be A, B or C")
    revision = data.get("artifact_revision_sha256")
    if revision is not None and not (isinstance(revision, str) and SHA256.fullmatch(revision)):
        errors.append("Decision artifact revision must be a SHA-256 or null")
    if data.get("status") == "decided":
        if chosen is None or revision is None:
            errors.append("A decided record needs a chosen pick and exact artifact revision")
        if data.get("actor_type") != "human" or not text(data.get("actor")):
            errors.append("A decided record needs an attributed human decision")
        if not text(data.get("idempotency_key")) or not text(data.get("rationale")):
            errors.append("A decided record needs an idempotency key and rationale")
    elif data.get("status") != "draft":
        errors.append("Decision status must be draft or decided")
    if data.get("publishing_gate") is not False:
        errors.append("An editorial decision alone cannot open the publishing gate")
    return errors


def validate_manifest(data):
    if not isinstance(data, dict):
        return ["The document must be a JSON object"]
    if data.get("document_type") == "editorial_decision":
        return validate_decision(data)
    errors = []
    if data.get("schema_version") != 1 or data.get("document_type") != "episode_manifest":
        errors.append("Unsupported episode manifest schema")
    for key in ("id", "title", "owner"):
        if not text(data.get(key)):
            errors.append(f"{key} must be non-empty text")
    if data.get("status") not in {"draft", "in_review", "approved"}:
        errors.append("status must be draft, in_review or approved")
    if data.get("independent_lab") is not True:
        errors.append("This manifest must identify the independent lab")
    if type(data.get("publishing_gate")) is not bool:
        errors.append("publishing_gate must be a boolean")
    source, artifact, evidence, rights = (data.get(k) for k in ("source", "artifact", "evidence", "rights"))
    if not all(isinstance(item, dict) for item in (source, artifact, evidence, rights)):
        return errors + ["source, artifact, evidence and rights must be objects"]
    if not https(source.get("repository")):
        errors.append("source.repository must be an HTTPS URL without credentials")
    for label, value, regex in (
        ("source.revision", source.get("revision"), REVISION),
        ("source.working_tree_sha256", source.get("working_tree_sha256"), SHA256),
        ("artifact.revision_sha256", artifact.get("revision_sha256"), SHA256),
    ):
        if value is not None and not (isinstance(value, str) and regex.fullmatch(value)):
            errors.append(f"{label} must be an exact hash or null for a draft")
    duration = artifact.get("duration_seconds")
    if duration is not None and (not number(duration) or duration <= 0):
        errors.append("artifact.duration_seconds must be positive or null")
    if type(artifact.get("uncut")) is not bool:
        errors.append("artifact.uncut must be a boolean")
    revision = artifact.get("revision_sha256")
    claims = data.get("claims")
    if not isinstance(claims, list) or not claims:
        errors.append("At least one scoped claim is required")
        claims = []
    seen = set()
    remote_claim_verified = False
    for index, claim in enumerate(claims):
        if not isinstance(claim, dict):
            errors.append(f"claim {index} must be an object")
            continue
        cid = claim.get("id")
        if not text(cid) or cid in seen:
            errors.append(f"claim {index} needs a unique id")
        else:
            seen.add(cid)
        if not text(claim.get("statement")) or not https(claim.get("source_url")):
            errors.append(f"claim {index} needs text and an HTTPS source URL")
        status = claim.get("status")
        if status not in {"proposed", "verified", "unverified", "illustrative"}:
            errors.append(f"claim {index} has an invalid status")
        if claim.get("evidence_kind") not in {"local_fixture", "remote_run", "official_source", "limitation", "illustration"}:
            errors.append(f"claim {index} has an invalid evidence_kind")
        if status == "verified":
            if claim.get("reviewer_type") != "human" or not text(claim.get("reviewer")):
                errors.append(f"verified claim {index} needs a human source reviewer")
            if not timestamp(claim.get("checked_at_utc")):
                errors.append(f"verified claim {index} needs an offset-aware checked_at_utc")
            if claim.get("evidence_kind") == "illustration":
                errors.append(f"illustration claim {index} cannot be marked verified")
            remote_claim_verified |= claim.get("evidence_kind") == "remote_run"
    for kind in ("local_replay", "remote_run", "independent_replay"):
        item = evidence.get(kind)
        if not isinstance(item, dict):
            errors.append(f"evidence.{kind} must be an object")
            continue
        if item.get("status") not in {"pending", "unverified", "verified"}:
            errors.append(f"evidence.{kind} has an invalid status")
        if item.get("status") == "verified":
            if not text(item.get("receipt_path")) or not SHA256.fullmatch(str(item.get("receipt_sha256", ""))):
                errors.append(f"verified {kind} needs a local receipt path and SHA-256")
            if kind == "remote_run" and (not text(item.get("run_id")) or not https(item.get("run_url"))):
                errors.append("verified remote_run needs an actual run id and HTTPS run URL")
            if kind == "independent_replay":
                if item.get("reviewer_type") != "human" or not text(item.get("reviewer")) or item.get("independent") is not True:
                    errors.append("independent_replay needs an attributed independent human")
                if item.get("reviewer") == data.get("owner"):
                    errors.append("The owner cannot count as the independent replay reviewer")
                if not revision or item.get("artifact_revision_sha256") != revision:
                    errors.append("independent replay must bind the exact artifact revision")
                if not source.get("revision") or item.get("source_revision") != source.get("revision"):
                    errors.append("independent replay must bind the exact source revision")
                if not source.get("working_tree_sha256") or item.get("working_tree_sha256") != source.get("working_tree_sha256"):
                    errors.append("independent replay must bind the exact working-tree inputs")
    remote = evidence.get("remote_run")
    if remote_claim_verified and (not isinstance(remote, dict) or remote.get("status") != "verified"):
        errors.append("A verified remote-run claim cannot rely on local or unverified evidence")
    feedback = data.get("feedback")
    if not isinstance(feedback, list):
        errors.append("feedback must be an array")
        feedback = []
    for index, item in enumerate(feedback):
        if not isinstance(item, dict):
            errors.append(f"feedback {index} must be an object")
            continue
        if not SHA256.fullmatch(str(item.get("target_revision_sha256", ""))):
            errors.append(f"feedback {index} needs an exact target revision")
        wording = item.get("original_text")
        if not text(wording) or item.get("original_text_sha256") != digest(wording.encode("utf-8")):
            errors.append(f"feedback {index} wording does not match its retained digest")
        start, end = item.get("start_ms"), item.get("end_ms")
        if start is not None or end is not None:
            if type(start) is not int or type(end) is not int or start < 0 or end < start:
                errors.append(f"feedback {index} has an invalid timecode range")
            elif revision == item.get("target_revision_sha256") and number(duration) and end > duration * 1000:
                errors.append(f"feedback {index} extends beyond its target artifact")
    decision = data.get("owner_decision")
    if decision is not None:
        if not isinstance(decision, dict):
            errors.append("owner_decision must be an object or null")
        else:
            if decision.get("action") not in {"approved", "changes_requested", "rejected"}:
                errors.append("owner_decision action is invalid")
            if decision.get("reviewer_type") != "human" or decision.get("reviewer") != data.get("owner"):
                errors.append("owner_decision must be attributed to the human owner")
            if not text(decision.get("idempotency_key")):
                errors.append("owner_decision needs an idempotency key")
            if decision.get("action") == "approved" and (not revision or decision.get("artifact_revision_sha256") != revision):
                errors.append("Owner approval is stale or does not bind the exact artifact revision")
    approval = data.get("publication_approval")
    if approval is not None and not isinstance(approval, dict):
        errors.append("publication_approval must be an object or null")
    if data.get("publishing_gate") is True and not isinstance(approval, dict):
        errors.append("publishing_gate cannot be true without a publication approval record")
    if rights.get("status") not in {"unreviewed", "cleared", "blocked"}:
        errors.append("rights.status must be unreviewed, cleared or blocked")
    if data.get("status") == "approved" and (not isinstance(decision, dict) or decision.get("action") != "approved"):
        errors.append("An approved status requires an owner decision")
    return errors


def ready_issues(data, base, now=None):
    errors = validate_manifest(data)
    if errors:
        return errors
    if data.get("document_type") != "episode_manifest":
        return ["An editorial decision cannot authorise a publication"]
    now = now or datetime.now(timezone.utc)
    if data.get("status") != "approved":
        errors.append("The lesson is still a draft or in review")
    source, artifact, evidence = (data[k] for k in ("source", "artifact", "evidence"))
    revision = artifact.get("revision_sha256")
    for field in ("revision", "working_tree_sha256"):
        if not source.get(field):
            errors.append(f"Source {field} is missing")
    if not revision:
        errors.append("Exact artifact revision is missing")
    if not number(artifact.get("duration_seconds")) or not 60 <= artifact["duration_seconds"] <= 90 or artifact.get("uncut") is not True:
        errors.append("P0 requires one 60–90 second uncut proof segment")
    checks = [(artifact.get("path"), revision, "artifact")]
    for kind in ("local_replay", "independent_replay"):
        item = evidence[kind]
        if item.get("status") != "verified":
            errors.append(f"{kind} is not verified")
        checks.append((item.get("receipt_path"), item.get("receipt_sha256"), kind))
    if evidence["remote_run"]["status"] == "verified":
        item = evidence["remote_run"]
        checks.append((item.get("receipt_path"), item.get("receipt_sha256"), "remote_run"))
    elif data.get("remote_unverified_label") is not True:
        errors.append("Unverified Depot execution needs a visible remote-unverified label")
    for relative, expected, label in checks:
        if not text(relative) or not expected:
            errors.append(f"{label} file path or digest is missing")
            continue
        try:
            path = (Path(base) / relative).resolve()
            actual = None
            if path.is_file():
                with path.open("rb") as handle:
                    actual = hashlib.file_digest(handle, "sha256").hexdigest()
            if actual != expected:
                errors.append(f"{label} file is missing or its bytes changed")
        except (OSError, ValueError):
            errors.append(f"{label} file could not be checked")
    for claim in data["claims"]:
        if claim["status"] not in {"verified", "illustrative"}:
            errors.append(f"Claim {claim['id']} has not passed source review")
        if claim["status"] == "illustrative" and claim.get("visible_illustrative_label") is not True:
            errors.append(f"Illustrative claim {claim['id']} needs an explicit visible label")
    decision = data.get("owner_decision") or {}
    if decision.get("action") != "approved" or decision.get("artifact_revision_sha256") != revision:
        errors.append("Exact owner-reviewed artifact is not approved")
    rights = data["rights"]
    if rights.get("status") != "cleared" or rights.get("reviewer_type") != "human" or not text(rights.get("reviewer")) or rights.get("artifact_revision_sha256") != revision or not text(rights.get("evidence")):
        errors.append("Rights need human review, evidence and the exact artifact revision")
    approval = data.get("publication_approval") or {}
    if data.get("publishing_gate") is not True:
        errors.append("Owner has not opened the publishing gate")
    if approval.get("reviewer_type") != "human" or approval.get("reviewer") != data["owner"]:
        errors.append("Publication approval needs the human owner")
    if approval.get("artifact_revision_sha256") != revision or not revision:
        errors.append("Publication approval does not bind the exact revision")
    if approval.get("capability") != "publish" or not text(approval.get("idempotency_key")):
        errors.append("Publication approval needs publish scope and an idempotency key")
    if not https(data.get("destination")) or approval.get("destination") != data.get("destination"):
        errors.append("Publication approval needs the exact HTTPS destination")
    expires = timestamp(approval.get("expires_at_utc"))
    if expires is None or expires <= now:
        errors.append("Publication approval is missing an expiry or has expired")
    if data.get("caption_reviewed") is not True or data.get("technical_reviewed") is not True:
        errors.append("Caption and technical reviews are incomplete")
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("command", choices=("validate", "ready"))
    parser.add_argument("path", type=Path)
    args = parser.parse_args()
    try:
        data = json.loads(args.path.read_text(encoding="utf-8"))
        errors = ready_issues(data, args.path.parent) if args.command == "ready" else validate_manifest(data)
    except (OSError, ValueError, TypeError) as error:
        errors = [str(error)]
    result = {"check": args.command, "status": "blocked" if errors else "passed", "errors": errors,
              "publication_performed": False, "identity_authenticated": False, "media_metadata_verified": False,
              "limits": "Local consistency/readiness preflight only. It cannot authenticate reviewers, probe media duration, prove rights or source truth, enforce idempotency across history, or authorise publication."}
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
