# What makes a complete educational package

**TL;DR.** One package helps one audience complete one useful task. It contains a canonical explanation, replayable evidence, a practical next step and a record of who reviewed, released and maintains it. Agree the size and acceptance criteria before production. [Copy the package checklist](../templates/educational-package.md) to scope the first lesson.

This is a proposal for Dean Lofts’s independent interview lab. Depot would agree the actual formats, owners, permissions and capacity. Dean owns the production outcome, including the accuracy and usability of work prepared by collaborators, approved AI or automation. Technical approval, editorial approval and permission to publish stay with the named people who hold them.

## Deliverables

| Required for every package | Acceptance evidence | Produces / accepts or supplies |
| --- | --- | --- |
| Brief and single learner action | Named audience, real problem, one takeaway, success condition, format, size and clear next action. | Dean / editorial lead agrees scope, Product or Support supplies audience context. |
| Replayable proof | Input, commands or ordinary UI steps, prerequisites, versions, expected result, source and working-tree identity where relevant, receipt or official source and limits. Record a minimal independent human replay, with scope, confusion and help needed. | Dean prepares proof / subject owner verifies claims, independent reviewer attempts the task. |
| Canonical learner resource | One accessible video with a companion page, or one written guide with the instructions and evidence built in. Source, proof, caveats and usable CTA can be reached from one URL. | Dean or approved contributor / editor checks clarity, accuracy of framing and the next action. |
| Review, release and upkeep record | Exact revision of every required artifact, named reviewers, original feedback and decision, rights/provenance, intended audience and destination, publication and verification receipts when released, freshness trigger and maintainer. | Dean assembles / reviewers sign their areas, destination owner releases, named maintainer corrects. |
| Evaluation plan | Defined learner task or product event, baseline or unknown, observation window, eligible sample or denominator, data source, effort measures and review date. | Dean proposes / Product or analytics owner confirms instrumentation and approved access. |

**Conditional deliverables** become required when the brief selects them or the channel requires them.

- **Video or audio.** Retain the master and exact export revision, checked captions where applicable, a transcript, and a text or spoken equivalent for meaningful visual-only proof. Dean owns the output and its accessibility check. Reviewers check the actual export.
- **Remote proof or performance claim.** Retain genuine run IDs, logs, versions, relevant cache and comparison conditions, failures, timings and known cost. The environment owner approves scope and the budget owner approves spend. Remote execution stays unverified until an authorised run and receipt exist.
- **Engineer feature, customer material or preview.** Record the engineer handoff, consent and ownership, or the approved account-specific access and disclosure. The appropriate owner approves use and the technical reviewer checks the ordinary customer path or clearly labelled exception.
- **Public discovery and selected distribution.** Provide approved channel copy and assets, accessibility text, canonical destination, source or tracking convention, and an authorised release and readback. A searchable page gets accurate title, description and headings. Editorial owns positioning and Marketing or the channel owner confirms the distribution lane.

**Optional additions** include alternate cuts or thumbnails, animation, original music, a workshop version, localisation and additional channel variants. Give each an audience reason, agreed capacity and any required rights. A derivative shares the original package ID. It counts as a separate package only if agreed as a distinct learner outcome with its own proof and review.

## Sizes, effort and resources

These ranges are **planning estimates until measured**. They count active human work and exclude calendar time waiting for reviews, queues and access. Review effort is separate from production effort. Record actuals, retry or tool cost and waiting time independently. Budget owners set any compute, service or licensing cap. Currency and actual cost stay unknown until measured.

| Size | Typical scope | Dean / approved production effort | Engineer and reviewer effort | Resources to agree |
| --- | --- | --- | --- | --- |
| Small | One task and one low-risk proof. A concise written recipe or a short demonstration with a companion. | 3–6 hours | Engineer 15–30 min; reviewers 30–60 min total | Source and example, laptop or existing capture tools, one technical contact and a replay partner. |
| Medium | A walkthrough or contributor feature with setup, a failure or comparison, and one chosen derivative if useful. | 1–2 working days | Engineer 30–90 min; reviewers 1–3 hours total | Approved demo workspace, editing/caption tools and storage, booked engineer and review slots, selected destination. |
| Large | A flagship, case study or workshop with multiple proof paths, contributors or release dependencies. | 3–7 working days | Engineers 2–5 hours; reviewers 3–8 hours total | Named editorial sponsor, protected engineer and producer time, approved environments and rights, measured compute budget and distribution support. |

A working day is the agreed working-day length. The separate **15-minute engineer handoff** is a small pilot hypothesis. Choose the smallest format that supports the learning outcome, and change scope or timing when the proof, rights or reviewer capacity warrant it.

### Example briefs for actual Depot products

| Size and product | Learner action and proof | Smallest useful package |
| --- | --- | --- |
| Small · [Depot CI](https://depot.dev/docs/ci/quickstart) | From a working tree, run one scoped job, provoke a named failure, repair it and rerun the same assertion. Replay the local fixture first. A Depot claim requires a separate authorised job receipt. | A short terminal walkthrough and copyable companion, or a written recipe, with before/fail/after evidence and one next command. |
| Medium · [Depot Container Builds](https://depot.dev/docs/container-builds/overview) | Change a source file and then a dependency input in one sample Dockerfile. Use logs to identify what reused or invalidated the cache. Label actual cold, warm and invalidated runs. | A runnable sample, walkthrough and observed build table. Add a speed comparison only with matched conditions and sufficient evidence. |
| Large · [Depot test results and splitting](https://depot.dev/docs/ci/how-to-guides/split-tests) | Start with a real sample suite reporting JUnit, then compare an unsplit run with timing-based shards. Inspect test equivalence, total elapsed time, failures and included compute cost. | A guided lab and maintained example across setup, reporting and sharding. Name the eligible execution product. Depot CI supports personal repos; Depot’s separate GitHub Actions runner product requires organisation ownership. [Product comparison](https://depot.dev/resources/guides/depot-ci-vs-github-actions-runners) |

The lab’s current P0 retains its [uncut proof and local evidence rules](P0_PROOF.md). The first follow-on is the [existing-project replay in issue #2](https://github.com/loftwah/depot-educator-lab/issues/2). Each example above is a teaching proposal. This guide records no execution or customer result.

## Ready, done and what the status means

- **Ready to produce.** Agree audience, action, size, format, proof, reviewer and backup, destination, effort and risk. Confirm access and spend before using restricted resources. A dependency with no owner or unresolved feasible proof keeps the affected work blocked.
- **Ready for review.** The frozen candidate, applicable deliverables, self-checks, proof and replay evidence can be opened by the named reviewers. Provide the revision, review question and outstanding items. A known material failure stays blocked, with its owner and recovery step.
- **Approved.** Named reviewers accept the exact applicable revisions and record their decisions. An editorial or technical approval alone gives no permission to publish. Record release authority separately for the destination, account, audience and exact revision.
- **Published.** The authorised publisher has a real destination URL and platform or release ID for the approved revision. Retain a receipt and timestamp. A prepared or scheduled distribution stays pending.
- **Verified.** Read back the released revision on its intended access path. Check the canonical page, media, captions, links, live CTA and replay path where applicable. Record actual observations and any gaps. Reconcile uncertain publication before retrying.
- **Evaluated.** At the agreed window, record actual lesson outcomes, effort and relevant product observations, with denominator, limitations and a continue/change/stop decision. Keep unknowns visible.

**Definition of done.** Required deliverables and triggered conditions pass on the reviewed revision. A public package is complete at verified publication, with a maintainer and evaluation date. For an agreed internal-only handoff, the named recipient accepts and verifies the revision at the intended destination, with public publication marked not applicable. Evaluation follows and can open a correction or retire a lesson. Report the number in each state separately at checkpoints. Changes affecting evidence or approved copy return to the appropriate review before release.

### Acceptance by reviewer

| Area | What to check on the exact revision | Accountable acceptance |
| --- | --- | --- |
| Technical | Replay agrees with observed behaviour. Record the environment and relevant versions, failed result where material, proof limits, and local, remote or illustrative status. Match benchmark conditions before claiming speed or cost. | Technical owner; independent reviewer supplies their own replay. |
| Editorial | A reader should find the problem, the takeaway and the next action. Check the title, image, links, claims, attribution and disclosures against the proof. Keep copyable prompts self-contained, with their scope and expected result. Run Pangram on the complete public-facing copy or script. Record the model, generated and assisted shares, and editorial decision in the [checklist](../templates/educational-package.md). The combined share must be 20% or less. Resolve above-limit and unverified copy with the editor and rescan after changes. Read back the published revision. | Editorial owner. |
| Accessibility | Readable contrast and terminal text, descriptive links and alt text, usable keyboard controls where applicable, checked captions and transcript or equivalent. Verify the actual chosen layout and playback path. | Dean coordinates the check; assigned reviewer confirms. |
| Security and rights | Approved inputs, synthetic fixtures or cleared real material, scoped demo access, provenance and rights. Inspect source, logs, frame and audio for credentials or confidential details. Redact only where it preserves the claim. | Dean checks the candidate; Security, Privacy, rights or resource owner resolves exceptions in their remit. |
| Publication | Exact artifact and destination approval, time or expiry if applicable, clean links and previews, authorised account, receipt and readback. Assign a correction or withdrawal owner. | Destination owner approves or publishes; Dean verifies delivery and records follow-up. |

## Proposed first-quarter mix

Keep the first package **in review by working day 10** and **two/four/six by calendar days 30/60/90** as negotiable capacity hypotheses. Agree which state is the checkpoint target, then report approvals, publication, verification and evaluation separately. One plausible mix is **four small and two medium** packages. Start with a small Depot CI walkthrough and one medium engineer-led walkthrough. Add two small troubleshooting guides by day 60, and one small proof plus one medium guide by day 90 if review capacity and evidence warrant it. A flagship replaces planned work after an explicit decision. Recheck the mix at each review, including maintenance time and contributor effort. [Operational roadmap](ROADMAP.md)

## Reduce repetitive work with approved tools

- **App Composer and Decisions** can provide patterns for source and receipt links, review queues, exact revisions and recording an owner’s choice. **Media Studio** can help organise shots, inputs, masters and export receipts. Start with agreed tools and a checklist. Check supported limits before routing any real artifact.
- **AI agents** can scaffold synthetic examples, generate candidate captions, prepare proposed cuts, check links, resize assets and draft review summaries. Record material use and retain provenance. Dean owns factual and creative judgement and the finished result.
- **Clef** can compare eligible thumbnails, diagrams or cuts against a stated rubric. Preserve variant IDs, recommendation and human decision. Technical proof, rights and approval have separate owners.
- **SEO and social automation** can propose headings, metadata, alt text, crops, copy, tracking links and draft schedule entries from the approved package. A human reviews truth, accessibility, rights, the exact version and destination. Use scoped publishing and read back the receipt through the approved lane.

**Next action.** Pick one audience task, classify the first package, name its reviewer and maintainer, and copy the [editable checklist](../templates/educational-package.md). Use the [studio workflow](EDUCATOR_STUDIO.md) to share progress and the [three scorecards](MEASUREMENT.md) to decide what to repeat.
