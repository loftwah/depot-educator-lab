# What earns a place in this lab

**TL;DR:** Transfer the useful evidence and review practices through a bounded pilot. [How the existing work fits Depot](EXISTING_WORK_FIT.md) adds the role/customer mapping, current owning issues and product compatibility checks. The source observations below retain their original audit checkpoint.

Read-only source review: **2026/11/29 16:08 AEDT (Australia/Melbourne) / 2026/11/29 05:08 UTC**. Confidence in the source observations below: **96%**; confidence in their transfer value: **85%**, an editorial judgement pending the pilot. No source project's checks, live permissions, production data or release paths were executed during this review. A documented capability and passing test source are not a fresh runtime result.

## Decision

Carry the small evidence contract: exact input/output revision, original human feedback, proposed change, owner review and a destination receipt. Keep the lab as files and existing production tools. Build a decision interface only after one independently replayed lesson and one engineer handoff reveal measurable friction. The existing personal platform and its records stay with their owners.

This is the public source-sharing edition following Dean's visibility clarification. GitHub metadata was checked: App Composer, Media Studio, Prints and Foilbury are public repositories; Protocol 11 is private. Public implementation references below are limited to the public sources. No private-source commit, file path, excerpt or implementation observation is included. The Protocol 11 row records only a generic proposal from the owner brief.

## Sources and selective transfer

| Source / inspected revision | Source-observed pattern worth adopting | Adaptation and limit |
| --- | --- | --- |
| [App Composer](https://github.com/loftwah/app-composer/tree/a6669fc491044fb6ee4ffa76bc43e5b70d508aaf) | [Owner feedback contract](https://github.com/loftwah/app-composer/blob/a6669fc491044fb6ee4ffa76bc43e5b70d508aaf/src/lib/owner-feedback-contract.ts) binds the target revision and original note; mutation request IDs, thread revisions and linked delivery attempts are explicit. [Share feedback](https://github.com/loftwah/app-composer/blob/a6669fc491044fb6ee4ffa76bc43e5b70d508aaf/src/lib/share-feedback.ts) checks the current artwork/film revision before saving. | Adopt the shape, not personal notes, identities or an EmDash clone. The inspected film target is specifically `keep-a-copy`, with positions capped at **35,000 ms**. It cannot be assumed to support the proposed 60–90 second P0 film. Generic film identity and duration-bound validation need their own scoped implementation if adopted. |
| [Media Studio](https://github.com/loftwah/composer-media-studio/tree/d7ca41b2233c006c5cdda57677568de52032661e) | A **separate repository** owning its source, media and providers. [Manifest sealing](https://github.com/loftwah/composer-media-studio/blob/d7ca41b2233c006c5cdda57677568de52032661e/src/lib/portable-manifest.ts) fingerprints the manifest; [footage receipts](https://github.com/loftwah/composer-media-studio/blob/d7ca41b2233c006c5cdda57677568de52032661e/src/lib/footage-export-receipts.ts) bind source hash, plan revision and frame settings. They distinguish server-verified inputs from browser-reported render evidence. | Reuse provenance concepts and existing editors. A hash proves byte consistency, not rights or truth. This inspected scene-export path caps scenes at **60 seconds**, with HD scenes at **3–10 seconds**. Preserve the uncut 60–90 second P0 master outside this path until supported workflow evidence exists. No model job was run. |
| [Prints/Rune](https://github.com/loftwah/prints-desktop/tree/c07ef840c8455c996e8b8dbc36c3878654653afc) | [Agent workspace guide](https://github.com/loftwah/prints-desktop/blob/c07ef840c8455c996e8b8dbc36c3878654653afc/docs/agent-workspace.md) and [domain implementation](https://github.com/loftwah/prints-desktop/blob/c07ef840c8455c996e8b8dbc36c3878654653afc/src/workspace.rs) separate native workspace state from transport. Grants distinguish read and edit, writes require expected revision, and revocation immediately invalidates the active bearer. Exact comparison notes retain pair identity and human reasons; agent suggestions become stale after changed human notes. | Adopt stable IDs, revision conflicts, attribution and explicit revocation. Keep the Rust/Rune app and its user workspace separate. Local revision tokens are concurrency controls, not substitutes for a cryptographic artifact digest. The guide leaves original export as a human action. |
| [Foilbury](https://github.com/loftwah/card-collector-bot/tree/a8280c6eb2792314832b62b50d6ce709ad4fd946) | Canonical repo is `loftwah/card-collector-bot`, resolved through [Composer's portfolio mapping](https://github.com/loftwah/app-composer/blob/a6669fc491044fb6ee4ffa76bc43e5b70d508aaf/src/lib/portfolio-projects.ts). [Agent guide](https://github.com/loftwah/card-collector-bot/blob/a8280c6eb2792314832b62b50d6ce709ad4fd946/docs/AGENT_GUIDE.md) describes one authorised command layer behind UI/REST/CLI/MCP, request-digest idempotency and revision conflicts. [Grant tests](https://github.com/loftwah/card-collector-bot/blob/a8280c6eb2792314832b62b50d6ce709ad4fd946/tests/workers/admin-grants.test.ts) exercise revoked capability denial against a stale session. | This is the best service-boundary reference if the lab later earns an app. Transfer synthetic contract examples only; no accounts, collections, wallet records or keys. A persona's UI role never grants an agent more authority. Do not copy its economy or multiplayer machinery. |
| Protocol 11 — owner-held private source | **Proposed design lesson, not public implementation evidence:** preserve the Bun game stack named in the brief, use deterministic synthetic rules/interaction checks and keep experimental controls separate from a released experience. | Any private audit belongs in the owner's local session. The public lab can demonstrate exact artifact receipts, recovery and isolation with its own synthetic examples; it must not imply these examples reproduce private project internals. |

## Luna: keep the useful contract and preserve Dean's stack

Inspected revision: [`6f9428f67c62a76548507391ab16c86bfe6c97f2`](https://github.com/ImLunaHey/project-standards/tree/6f9428f67c62a76548507391ab16c86bfe6c97f2). The [playbook](https://github.com/ImLunaHey/project-standards/blob/6f9428f67c62a76548507391ab16c86bfe6c97f2/AGENT_PLAYBOOK.md), [test standard](https://github.com/ImLunaHey/project-standards/blob/6f9428f67c62a76548507391ab16c86bfe6c97f2/standards/testing.md), [GitHub standard](https://github.com/ImLunaHey/project-standards/blob/6f9428f67c62a76548507391ab16c86bfe6c97f2/standards/github.md) and [machine manifest](https://github.com/ImLunaHey/project-standards/blob/6f9428f67c62a76548507391ab16c86bfe6c97f2/standards.json) were read.

| Keep | Adapt deliberately |
| --- | --- |
| Explicit new/audit/migration modes and primary profiles | This lab is a Python standard-library `content-lab`; no new backend or frontend runtime is needed. |
| Focused PRs, Conventional titles, original project instructions | Initial source setup and public sharing are authorised by the latest owner clarification. Subsequent migrations are PR-only; merging/deploying needs an authorised lane. |
| Behaviour and failure-mode tests, deterministic temporary state, meaningful boundaries | Keep real Astro/Workers, Vite/React, Bun and Rust/Rune checks. No blanket coverage target or wholesale test-framework replacement. |
| Matched before/after evidence for UI work | Match clip revisions/timecodes for media. Real footage and independent replay remain separate evidence. |
| Least-privilege CI and local/CI command parity | Do not install a new hosted CI or paid runner lane merely to follow a template. |
| Shared accessible controls, semantic tokens and explicit visual identity | Do not silently impose another repo's Rust backend, TanStack, toolkit bans or dependency-major changes. |

These are observations about published standards, not assumptions about Luna's personal preferences or Depot approval.

## The three measures remain separate

| Measure | What the pilot records | What it cannot prove |
| --- | --- | --- |
| Technical | Clean replay by another person; exact failure and fix; environment, timings, costs and limitations | A local run cannot establish Depot speed, reliability or customer outcomes. |
| Lesson | Whether the learner can explain the claim and reproduce the next action; retention through the proof segment where real analytics exist | An attractive edit, a Clef score or a view count alone cannot establish learning or activation. |
| Production | Dean/engineer minutes, handoff/revision count, rendering/generation spend and stale-claim repair time | A small pilot cannot establish a programme-wide cost saving. |

Track activation and repeat use only after defining the actual successful action and observation window with Depot. Until then, treat them as design questions. Record sample size and missing telemetry; never populate empty analytics with zero.

## The useful next audit

Run [APP_COMPOSER_HANDOFF.md](APP_COMPOSER_HANDOFF.md) in the existing Composer checkout. Ask for one public-source report and at most three candidate transfers, with the 35-second/60-second constraints explicitly checked. Any optional private-source observations stay in the owner's local session and do not enter this repository. The handoff authorises no migration, live access, media publication, new scheduled watch or external message.
