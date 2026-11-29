# The Depot educator studio — a proposed direction

**TL;DR:** I want to build the best version of the feedback, evidence and sharing workflow I have explored with App Composer, for Depot's mission. One useful technical idea should become a runnable example, a clear video, a searchable article and a suitable social package, with its evidence and approvals intact. Start by delivering that loop with existing tools. Build a focused admin view and shared API/MCP service when the repeated work makes the investment worthwhile.

This is an independent proposal, not an approved company product, a deployed application or a requirement imposed on Depot. The working title is descriptive only. The core ambition is a company-owned education and production capability with an agreed scope, owner, budget and maintenance plan.

The [existing-work map](EXISTING_WORK_FIT.md) shows which current projects supply a teaching workload, a production pattern or experience relevant to the role. It links their owning issues and distinguishes source observations, historical release receipts and proposed Depot experiments. Use that map when choosing the first concrete lesson.

## The outcome I want

The viewer should understand a real problem, trust the demonstrated result and know what to do next. The contributor should be able to supply a problem, rough take and commit without becoming a full-time content producer. The editor should find the right source, cut, comment and decision without chasing several disconnected conversations. The team should be able to see which lessons help people start, return and succeed.

My hypothesis is that Depot can win more of the time between **code written and evidence trusted**, while allowing teams to adopt at their actual bottleneck. That interpretation is informed by the [CI thesis](https://depot.dev/blog/ci-is-changing), [product positioning](https://depot.dev/) and [role description](https://jobs.ashbyhq.com/depot/51593744-cd6a-47a2-9365-febefe0e1f70). It needs a customer and editorial conversation, not an assumption that every audience should migrate everything.

The long-term system serves that result. It should reduce the time spent finding, reviewing, packaging, publishing and refreshing useful work while retaining accountability.

## What transfers from the existing projects

| Existing experience | Useful transfer | What must be agreed or rebuilt |
| --- | --- | --- |
| App Composer and Share | Stable share surface, source/evidence references, feedback tied to a specific output, reusable social packaging. | Company identity, audience journey, data ownership, access and current long-video support. |
| Media Studio | Brief-to-scene-to-output records, manifests, preview and export receipts. | Actual render/storage costs, export limits, rights, accessibility and authorised publishing. |
| Prints/Rune | Explicit artifacts, reproducible packaging and native workflow lessons. | Only capabilities relevant to this production workflow; no forced framework migration. |
| Foilbury | Clear task states and recoverable, owner-visible automation. | New company-specific requirements and permission boundaries. |
| Protocol 11 | Independently expressed lessons about iteration, feedback and recovery. | No private implementation, source or data transfer is authorised by this proposal. |

The [read-only transfer audit](TRANSFER_AUDIT.md) records what was actually inspected and its limits. Personal stacks remain Astro/Workers, Vite/React, Bun and Rust/Rune where used. A Depot implementation would use the team's agreed stack and services, rather than inherit every personal choice. Reuse of code, designs, names or assets needs explicit ownership/licensing agreement. A clean adaptation of the ideas is a viable starting point.

## One useful lesson package

Give each lesson a durable ID. Its source revision, uncommitted inputs where relevant, evidence, editorial revision and output hashes identify what is actually being reviewed. Produce only the derivatives useful for the chosen audience and channels.

| Part | Contents | Done when |
| --- | --- | --- |
| Brief | Audience, real pain, one takeaway, factual claim, clear limits, first action, source and reviewer. | The owner agrees what the lesson is meant to change. |
| Proof | Working example, direct and agent paths where applicable, versions, logs, failures, conditions and receipt. | A reviewer can reproduce the intended behaviour or see the precise remaining limit. |
| Main lesson | Real voice/face/terminal as useful, purposeful diagrams, legible proof, original or cleared audio. | Technical and editorial reviewers approve the exact cut. |
| Companion page | Human-authored explanation within the current editorial policy, transcript, steps, prerequisites, troubleshooting, source links and next action. | A reader can complete the task without depending on the video. |
| Selected derivatives | Captioned vertical cut, relevant social graphics, thumbnail/title options and accessible text. | Each preserves the original claim's scope and points to the canonical lesson. |
| Review and release record | Original feedback, timecodes, chosen variant, rights, owner approval, platform receipt and correction owner. | The authorised publisher can identify the approved bytes and verify the result. |
| Observation | Independent replay, retention through proof, useful clicks/actions, repeat use and effort. | The window, denominator, data gaps and next decision are recorded. |

An approved video package can include a 16:9 hero, 9:16 cut, clean master, SRT/VTT, transcript/lyric sheet, art and crop specifications, and companion proof. A social image may need 1:1 or 4:5 variants and an article preview image; choose and verify the destination's current specifications at export time. These are packaging options, not a requirement to publish every format for every lesson.

## SEO and topic selection

Start from a specific question someone needs answered: why a job is queued, how to identify a cache invalidation, how to choose a runner, or how an agent can obtain a test result with limited permissions. Combine public product changes with authorised, sanitised input from Support, Solutions and Engineering. Do not import private customer tickets into the public lab.

For each topic, record the intended reader, their existing workflow, the task, search intent, evidence needed and useful next step. Prefer a small set of connected lessons that answer the task thoroughly. Titles and thumbnails must describe the actual result; a larger number alone is not an adequate angle.

The companion article becomes the canonical learning destination, linking the runnable example, original evidence, video, transcript, caveats and related troubleshooting. Use clear headings and descriptive links. Review metadata, previews, accessibility, crawlability and redirects in the actual publishing system; choose structured data only when the page meets its current requirements. The first job is useful, correct content, not a speculative search-ranking promise.

Candidate topic sequence, subject to the priority audience:

1. **Why did a 12-second job take 20 seconds?** Queue versus execution, using the existing synthetic proof.
2. **What changed between two apparently identical builds?** A separate cold/warm/invalidated fixture with one visible changed input; the current P0 is not this cache benchmark.
3. **Can an agent prove one change without release access?** A scoped job, direct fallback and clear authority boundaries.
4. **Does this workload need a larger runner?** A matched experiment with real cost and failures retained, if an account and budget are authorised.

Choose one audience first. The [customer map](CUSTOMER_MAP.md) covers GitHub Actions users, Docker/native Arm teams, platform/FinOps and agent teams without treating them as one persona.

## Social graphics and distribution

I would like a Share-style view where the approved lesson produces suitable cards and previews: a clear problem, one true takeaway, a legible evidence tag, destination copy and a direct route to the proof. A common original visual system can connect the series while each platform gets a deliberately composed crop. Generated illustration should be labelled where needed and must never masquerade as a real UI, log or customer result.

Prepare a draft distribution package for the selected channel: approved title/copy, exact asset hash, captions/alt text, canonical destination, tracking convention, intended account and proposed schedule. An authorised owner approves the destination and revision. The publication adapter verifies the receipt and stores the final URL and platform ID.

Begin with one channel and a manual reviewed export. Add an approved scheduling integration only after the workflow is useful and the account owner agrees its scopes. Separate draft, approve, publish and analyse capabilities. An agent should be able to prepare a complete package without holding a general social-account credential. No automatic replies or outreach are part of this plan.

Retries must not duplicate a post or charge. Use stable operation IDs and idempotency where the provider supports it; where it does not, retain an internal operation record and inspect the provider's actual state before retrying an uncertain result. Stop the queue when access is revoked. Editing a title, claim or asset after approval creates a new revision to review.

## Clef, image decisions and feedback

The studio should make A/B/C comparison practical for thumbnails, social cards, hooks, cuts and storyboards. The proposed Decisions record contains the task, criteria and weights, exact variant hashes, source/evidence references, blind labels, reviewer responses, recommendation, owner pick and reason. It can include multiple images and timecoded media feedback without reducing the choice to a text description.

Clef can rank eligible variants against declared criteria. Its result is a recommendation with provenance, never factual validation or automatic publishing authority. Reject a beautiful variant if its claim is false. A human checks technical meaning, visual accessibility and context. For music, retain the separate [human blind-listen rubric](BLIND_REVIEW.md); captions, loudness and lyrics must be controlled before comparing treatments.

Preserve the original feedback and its exact reviewed revision. Show what was accepted, changed or rejected and why. If a later edit shifts a timecode, record a mapping to the new version while retaining the original comment. Owner approval must bind the new output, not silently carry forward from an earlier cut.

No Clef connection or image Decisions endpoint is implemented in this lab. The first prototype can use the existing templates and side-by-side artifacts. The actual tool contracts and permitted data must be discovered before integrating a service.

## Media and knowledge management

Keep media in the company's approved asset store, with the source of truth and access rules agreed before uploads. Keep masters separate from review proxies and platform derivatives. Each asset record should identify the owner, lesson, revision, checksum, media properties, source/input rights, allowed use, retention and expiry where relevant.

Record prompts, exposed model/version, generation IDs and actual costs for authorised AI assets. Record human authorship, voice consent, source licences and music/sample rights. Store only secret references; keys and tokens never belong in manifests, prompts, screen recordings or Git. A downloaded asset needs a rights and provenance record, not just a filename.

Use the same lesson ID across the repository, editor, storage, feedback, decisions and publication records. Search should answer practical questions: “Which cut was approved?”, “What source supports this claim?”, “Where is the clean master?”, “Which published outputs use this obsolete CLI flag?” and “Who owns the correction?”

Tools and skills are maintained as versioned, scoped instructions with owners and observed examples. The source/date/impact/next-test intel ledger identifies affected claims when an official release changes behaviour. Feed Dean's existing Tuesday public watch rather than creating another one. Company-private intelligence would live in an approved company system, not this public repository.

## The eventual service and admin view

The smallest useful admin view shows one lesson, its current exact revision, proof status, assets, unresolved feedback, A/B/C decision and next owner action. It should link out to the tools that own the source and media.

If approved, UI, REST and MCP call **one underlying domain service** with the same permission and validation logic. Agents read and propose; authorised people review and publish. Every mutation carries an expected revision, an idempotency key and request digest. Scope access by organisation, resource, capability, destination and expiry. Prove that a revoked grant denies the next protected action. The [system contract](SYSTEM.md) supplies the proposed behaviours and acceptance cases; the [access proposal](ACCESS_AND_SECURITY.md) covers actual account boundaries.

Depot can be used for builds, CI or isolated execution where the team confirms it is appropriate. A useful dogfooding example is a benefit, not a reason to force unrelated storage, identity or publishing work into the wrong service. Agree hosting, data residency, support and maintenance with the technical owner. The lab does not assume every desired capability exists as a Depot API.

## When I would build what

| Stage | Concrete deliverable | Investment decision |
| --- | --- | --- |
| First lesson | Existing editor/storage, manifest, working example, reviewed package and receipts. | Is the lesson useful? Where did contributor or production time go? |
| First repeatable cycle | Two lessons, one engineer handoff, selected social/SEO derivatives and a shared scorecard. | Which repeated step is actually costly or confusing? |
| Focused prototype | One read/review admin view or one export automation, against a recorded problem. | Does it improve the next comparable handoffs enough to justify ownership and upkeep? |
| Approved service | Shared domain service with scoped UI/REST/MCP, exact-revision decisions and tested denial/revocation. | Are the controls, maintenance owner and integration budget in place? |
| Expansion | Additional channels, richer image/video decisions, asset search and freshness automation. | Which addition improves learner outcomes or recoverable production effort? |

Suggested threshold for discussing an admin build: three completed handoffs, the same problem seen twice and at least 15 minutes of avoidable aggregate effort. Meeting that low threshold permits an evaluation; it does not justify a large platform by itself. Compare build and upkeep cost with likely repeated savings. A template improvement may still win. These are proposed planning criteria, not accepted Depot targets.

During the first month, I would propose a small protected tooling allowance, for example up to 10% of agreed working time, reviewed weekly. Reallocate it if delivery or learning is constrained. A larger studio build becomes an explicit deliverable with a budget and owner; it should not quietly consume the educator role.

## How we would judge it

Use the [three scorecards](MEASUREMENT.md): technical result, learning/usefulness and production effort. Retention through the actual proof, successful independent replay, the agreed first product action and eligible repeat use are useful signals. Track engineer minutes, total production time, review latency, corrections and stale claims separately. A low-volume result stays uncertain; an attributed link click is not proof that content caused adoption.

**Call to action:** agree the first lesson, the first customer action and the permitted tooling investment. Then run one complete loop and choose the next capability from the observed friction. Confidence: **90%** in this staged design as a sensible approach; the value of a full studio is unproven until it improves real work.
