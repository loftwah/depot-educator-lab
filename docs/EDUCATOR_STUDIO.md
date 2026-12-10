# Maestro DevRel and software entertainment studio — working direction

**Current owner direction: 2026/12/10 AEDT UTC+11 / 2026/12/10 UTC.** The former Depot educator studio proposal below is **historical**. The production and education stack is now first-party to **Maestro**, run independently by Dean/Loftwah. Reuse the existing [Media Studio](https://github.com/loftwah/composer-media-studio), [Share](https://github.com/loftwah/app-composer/issues/477), [Decisions](https://github.com/loftwah/app-composer/issues/1432), existing direct social connector/workflows, Asset Hunter and Build Desk. There is no reason to invent a company-owned Depot Studio, separate content CMS, extra scheduler or employer approval gate.

Maestro's show is part journalism, part live software engineering, part audiovisual entertainment and part usable product experiment. The media/host personality is authentic and the technical receipts are genuine. For the creative reference mix and concrete acceptance requirements, see [Software Entertainment](SOFTWARE_ENTERTAINMENT.md), [programme](MAESTRO_PROGRAMME.md), [current roadmap](ROADMAP.md) and [first delivery #2296](https://github.com/loftwah/app-composer/issues/2296). Future learning releases go into Maestro Academy only after explicit course decisions; the initial public Academy remains empty.

**Working goal:** pick one real developer task or interesting engineering question, record what genuinely happens, create something entertaining with original music and visual craft, give a useful next action, distribute through existing Maestro channels and observe whether anyone builds, learns or returns. Keep negative results, rights and precise versioned review feedback. Technical, craft, audience and product success must stay separate.

---

<details>
<summary>Original Depot educator studio proposal (archived for research/transfer ideas)</summary>

# The Depot educator studio — a proposed direction

**TL;DR:** I would use a small work operating system to make my goals, evidence, reviews and blockers easy to find, while delivering useful education in Depot’s existing tools. Approved AI and automation can do repeatable production work under my ownership. Broader studio adoption earns a separate investment decision from observed time saved and better delivery.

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

The [canonical package definition](EDUCATIONAL_PACKAGE.md) owns what teams receive, which conditions add artifacts, who accepts them and how completion is recorded. Use the [editable checklist](../templates/educational-package.md) in the existing workflow. Agree the primary format and selected derivatives with the editor and destination owner.

## My work operating system

I would use approved AI and lightweight tooling to manage my own commitments and deliverables. The aim is to make it easier to manage me, collaborate, review work and contribute a technical example. I own keeping the information current and delivering the accepted package. Others should be able to participate through the issue tracker, docs, chat, media and analytics tools they already use.

### Proposed interface

Start with a linked view in Depot’s existing tools. Each row identifies the canonical record and the next responsible person. A dedicated interface is an option if the pilot shows that finding or updating those records takes too much time.

| View | What it shows | Who owns the next action |
| --- | --- | --- |
| Manager summary | Agreed expectations, milestone and measure, what shipped, what is in review, what changed and why, risks and blockers, next decision with deadline. Link to each deliverable and its evidence. | Dean updates weekly and flags material risks early. Manager confirms changed goals or priorities. |
| Content pipeline | Brief, proof, exact resource and cut revisions, ready/approved/published/verified/evaluated states, due dates, owners, dependencies and maintenance. | Dean runs production. Reviewer, channel owner or maintainer owns their own transition. |
| Review and experiments | Source-linked A/B/C images and cuts, scoped Clef judgement, human Decision, original feedback, exact timecode and revision, response and corrected revision. | Dean prepares review; reviewer comments in context; editorial and technical owners decide within their remit. |
| Search and distribution | Searchable metadata for approved media, research, skills and knowledge, with source/date/version and access checked before returning results. Canonical page, SEO metadata, approved social drafts, destination receipts and analytics links. | Dean curates the index and draft packaging. Channel, data and publication owners retain access and release decisions. |

### Workflow example: one Depot CI lesson

1. Agree a small package for a developer who needs to read one failed working-tree job and repair the same assertion. Dean links the brief, fixture, exact source and expected result. The engineer leaves a problem, rough take and commit in the existing tracker.
2. In Melbourne, Dean captures the real evidence and uses approved tools to draft captions, format proof, and propose two truthful thumbnails. Record the criteria and human Decision. Clef can help compare the thumbnails. Source review and accessibility still need people.
3. Before the US workday, Dean leaves an async handoff in the team’s tool. Include context, exact cut, proof receipt, requested decision, owner and due time in Melbourne and UTC. The technical reviewer can open one link, leave a contextual note at the failed assertion and return to their work. Dean retains the original note and links the corrected revision.
4. The authorised channel owner reviews the approved title, copy and destination; Dean links the receipt and checks the live path. An approved social tool can prepare a draft or a scheduled entry. The weekly summary shows the outcome, pending learner evaluation and any decision or risk. The agreed milestone review decides what to repeat or change.

### Access, ownership and continuity

Use Depot-approved infrastructure, company accounts and tools for company work. Depot owns the company records, repository, release accounts and artifacts created within the agreed remit. Record pre-existing personal IP and any permitted reuse separately. Personal accounts, storage and credentials are unsuitable as dependencies for company work. Store secrets in the approved secret manager, with access, rotation and revocation owned by Depot.

For any approved UI, API or MCP integration, reuse the company identity and enforce the same resource/action scopes at the service boundary. A colleague sees only their authorised workspace and artifacts. An agent gets read or propose access within its grant. Reviewer and publication authority stays explicit. Link account, scope, expiry and revocation to the owning system. Keep manager-only details and private research out of public or wider shared views. The existing [system](SYSTEM.md) and [access](ACCESS_AND_SECURITY.md) proposals cover the controls to verify before any implementation.

Agree an owner and backup for maintenance, documentation, correction and offboarding. Keep source, decision records, recovery instructions and usable exports in managed company locations. Test that a colleague can find the latest brief, evidence, master, approval and correction owner using their own account. On handover, transfer responsibilities, revoke individual grants, and leave an export or ordinary company-tool path for continuing the work if the helper is retired or Dean leaves.

### Acceptance and limits

- A manager can find an agreed goal, its evidence and the next blocker or decision in a proposed two-minute lookup without asking Dean to reconstruct the status. A contributor can find the scoped request and current revision in their existing tool.
- One complete package shows an async handoff, exact revision, retained feedback and a decision. Verify publication receipts and learner access when releasing. Record the time and rework caused by a wrong revision or missing handoff.
- Compare an initial manual baseline and the next comparable packages. Log manager minutes spent assembling status or chasing decisions, engineer minutes on contribution and review, elapsed review time with its wait, and producer rework minutes and reasons. Count whether the sampled manager lookups succeeded and track packages by delivery state. Report sample size, actual effort and tools’ upkeep separately. Use the [measurement guide](MEASUREMENT.md).
- Agree a cap for AI and tooling work, and review it with the manager. Pause or simplify if maintenance consumes the savings, the workflow increases rework, or lessons slip. This is Dean’s work-management practice. A shared interface, wider access or company adoption needs its own sponsor, evidence and maintenance owner. It is outside the unconditional first-quarter deliverables.

Reuse [lab issue #2](https://github.com/loftwah/depot-educator-lab/issues/2) for the lesson and handoff. [App Composer feedback and Decisions evidence](EXISTING_WORK_FIT.md#existing-github-work-to-reuse) links the owning issues for review, social and scoped agent access. Use their observed results and limits when choosing an experiment.

**CTA.** Agree one package, one source of manager visibility and one measure of coordination effort. Run it through the existing tools, review the evidence and decide whether a small approved automation would help.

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

Begin with one channel and a manual reviewed export. Add an approved scheduling integration only after the workflow is useful and the account owner agrees its scopes. Separate draft, approve, publish and analyse capabilities. An agent should be able to prepare a review-ready distribution draft without holding a general social-account credential. No automatic replies or outreach are part of this plan.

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

</details>
