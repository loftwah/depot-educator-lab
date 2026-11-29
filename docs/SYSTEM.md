# The smallest useful evidence and review system

**TL;DR:** Keep the exact revision, proof, original feedback, owner decision and published receipt together. Existing tools and a manifest handle the first lessons. The [educator studio proposal](EDUCATOR_STUDIO.md) describes the broader media, SEO, social and Decisions ambition; this page defines the evidence and future service contract it must preserve.

**Status: manifest-first, public-shareable independent interview workflow.** The repository contains editable records, a local synthetic proof and validation commands. It does not implement a hosted admin panel, REST service, MCP server, authentication system, publication service or scheduled watch. Policy fields are not runtime enforcement.

## What we need to preserve

An episode needs a short, inspectable chain: the problem, exact revision, evidence, original feedback, owner decision and eventual publication receipt. Keep those references together in [episode-manifest.json](../templates/episode-manifest.json). Use [editorial-decision.json](../templates/editorial-decision.json), [benchmark-run.json](../templates/benchmark-run.json) and [replay-report.md](../templates/replay-report.md) for the relevant evidence. Copy the templates before editing; do not overwrite the blank originals.

An exact revision is the source commit **plus working-tree input hashes**, the script/lyric revision, and the hashes of the outputs being reviewed. A commit identifier alone cannot identify an uncommitted demonstration or a changed video export. Store identifiers, approved synthetic data and small records here; keep large media in an approved location and record its exact hash and access boundary.

## One episode, end to end

| Step | Owner | Action | Exit evidence |
| --- | --- | --- | --- |
| 1. Brief | Dean | Choose one audience, problem, takeaway, falsifiable claim and next action. State what is local, illustrative or unverified. | Episode record; claim source; named technical reviewer; unresolved questions. |
| 2. Reproduce | Engineer or delegated agent | Run the smallest useful check with synthetic inputs. Retain failures and recovery. | Source/patch identity, versions, real logs, result and cost status. |
| 3. Shape | Dean | Draft the lesson around the actual result. Engineer supplies problem, rough take and commit; Dean owns production. | [Engineer handoff](../templates/engineer-handoff.md), script/cut revision and output hashes. |
| 4. Review | Independent replay reviewer and technical/editorial reviewers | Replay the documented path, then review the exact cut. Keep factual checks separate from edit preferences. | Replay report, claim decisions, original timecoded feedback and alternative edit comparison where useful. |
| 5. Decide | Named owner | Approve this revision, request specific changes, reject or defer with a reason. | Decision bound to exact bytes, destination, purpose and applicable rights. |
| 6. Publish and inspect | Authorised publisher only | After separate approval, publish the approved revision and verify the result at its destination. | Platform asset/URL, output hash, approved revision, publisher, local/UTC time and observed verification. |

The current lab covers independent preparation, the public-shareable repository and local checks. Steps requiring contact, remote/paid execution, generation or publication need the relevant authority. Recording a proposed owner in a file does not create that authority.

## Feedback keeps its context

For every concern retain an ID, original words, author, received time, exact artifact revision and optional start/end timecodes. Use millisecond offsets from the start of the reviewed media; preserve the original displayed timecode as well when supplied. A comment about revision A remains attached to A after revision B is made.

Replies should identify which part was accepted, rejected or left unresolved and why. Link the proposed fix and new evidence. Never replace a blunt original comment with an agent's polite paraphrase. If timing shifts in a new edit, add a mapping to the new time range; do not rewrite the original range. Redact unauthorised private information before importing feedback, preserving a record that a redaction occurred.

An approval of revision A does not approve B. Re-exporting media changes the output hash; the owner must review the intended new artifact. A source correction must mark affected claims and outputs for review, even if the edit still looks good.

## Separate states prevent inflated completion claims

| Dimension | Examples | What it cannot imply |
| --- | --- | --- |
| Technical evidence | Local replay complete; remote unverified; remote result retained. | A local fixture does not prove Depot execution. |
| Independent replay | Agent machine replay; independent human replay; another environment replay. | A second agent on the same machine is not a human or cross-platform result. |
| Editorial | Draft; factual review complete; owner approved exact revision. | A factually valid cut may still be a poor lesson. |
| Rights and budget | Not applicable; unknown; approved for stated scope. | A subscription does not authorise spending or branded release. |
| Publication | None; requested; published with receipt; stale/withdrawn. | A repository commit or preview does not establish an approved public media release. |

`python3 scripts/manifest.py validate PATH` checks a record's supported structure. `python3 scripts/manifest.py ready PATH` reports the implemented readiness checks. Read the command output and implementation before claiming a gate is enforced. Neither command can independently establish human consent, legal rights, a true performance claim or live destination behaviour.

## Existing tools first

Use this repository's issue queue for material safe to share, this repository for sanitised manifests, the normal editor for the cut, and an approved media location for preview. Confidential review belongs in an authorised private system; keep only a safe reference here. One stable episode ID connects them. At most two implementation units are active at once. Do not build a gallery, a second asset manager or a new identity system to avoid making the first lesson.

**Suggested decision threshold for an admin view:** complete at least three real handoffs; observe the same retrieval/review problem on at least two occasions; record at least 15 minutes of avoidable aggregate effort. These are proposed pilot thresholds, not company targets. If they are met, propose the smallest view that removes the measured step, its cost and a way to compare the next three handoffs. The evidence may instead favour a better template or a link convention.

An approved first view would show one episode, its exact current revision, claim evidence, unresolved timecoded comments and the owner's decision. It should link to the tools that own the source and media. It does not need to become a production platform.

## Future service contract — proposed, not implemented

If a service becomes justified and authorised, UI, REST and MCP must use the **same domain service**, validation and permission checks. There must not be a more powerful agent route hidden behind a different interface.

| Intent | Proposed REST shape | Proposed MCP capability | Authority |
| --- | --- | --- | --- |
| Read episode/evidence | `GET /episodes/{id}`; `GET /runs/{id}` | `get_episode`; `get_run` | Authenticated, scoped reader. |
| Propose a revision | `POST /episodes/{id}/proposals` | `propose_revision` | Scoped agent or human proposer; cannot approve or publish. |
| Record a review decision | `POST /revisions/{id}/decisions` | Owner-only equivalent, if needed | Named authorised reviewer/owner; exact revision required. |
| Publish approved bytes | `POST /publications` | Separately granted publisher capability, if needed | Valid owner approval for exact revision and destination. |

Every mutation carries an expected revision, an idempotency key and a canonical request digest. The service derives the actor and tenant from its authenticated principal, not a caller-supplied role. A grant binds capability, resource scope, destination/environment, expiry and any spend limit. Revoking a grant must stop the next protected operation. A queued action must recheck authority before its irreversible step.

| Proposed acceptance case | Required behaviour |
| --- | --- |
| Same key, same payload | Return the original operation/receipt; do not duplicate a proposal or publication. |
| Same key, changed payload | Explicit conflict; do not execute the changed request. |
| Expected revision is stale | Conflict with no write; reread and preserve the newer human work. |
| Reader requests publish or crosses resource scope | Denial; no artifact or side effect leaks. |
| Grant expired or revoked | Next protected action denied and recorded. Test with a real scoped principal when implemented. |
| Billable operation has uncertain outcome | Inspect by existing operation ID first; no blind resubmission. |

These are design acceptance criteria. No revocation, idempotency or multi-tenant security proof is claimed in this starter.

## Intel and freshness

Use [intel/seed.jsonl](intel/seed.jsonl) to record an official source, publication-date precision, observed Melbourne/UTC time, affected claim, impact and next test. Dedupe by source plus release/version or claim revision. Feed the existing public watch; this lab creates no schedule and does not claim access to Depot's internal plans.

On a source change, identify affected episodes and ask whether to retest, add a correction, replace an example or retire the claim. The source may have changed without invalidating the lesson. Preserve the earlier claim and decision so the correction is understandable.

Public-source context and current uncertainties are in [RESEARCH.md](RESEARCH.md). Measurement definitions are in [MEASUREMENT.md](MEASUREMENT.md). The next work remains the P0 proof, an independently replayed lesson and one engineer handoff.

**Call to action:** complete one real episode record with existing tools, measure the repeated review or retrieval cost, and then choose the smallest justified improvement with its owner. The API shapes above are design proposals, not live endpoints.
