# How my existing work fits Depot

**TL;DR:** My existing work supplies real developer problems, working examples, production experience and useful review patterns. App Composer is the strongest main story; Media Studio, Prints and Foilbury provide distinct lessons. The next step is one existing-project check after P0, with a direct replay and honest evidence. Cloudflare continues to serve the applications; Depot is a candidate for a specific build, validation or agent-compute step. Any company-owned adaptation has its own agreed scope and ownership.

Dean Lofts — **Melbourne, Australia**. This is independent interview preparation, not an employment announcement or an approved Depot programme. Australia is not among the advertised hiring regions; eligibility and overlap need confirmation. [Official role](https://jobs.ashbyhq.com/depot/51593744-cd6a-47a2-9365-febefe0e1f70)

Source checkpoint: **2026/11/29 17:10:58 AEDT (Australia/Melbourne) / 2026/11/29 06:10:58 UTC**. The repository and issue review was read-only. Source observations, historical release receipts and proposed experiments are distinguished below. No current project, provider or live user journey was rerun in this review.

## The case I can make

> My experience is mainly hands-on engineering, with music production and social media alongside it. The two Depot films were my first two in this technical-educator style. The projects behind them give me real problems to explain: an agent proposing a change, a check rejecting the wrong revision, a person giving feedback, and a release needing evidence. I'd like to turn those into clear lessons that help developers use Depot at the point where it helps. I can bring the engineering and production thinking, then develop the video craft against your editorial bar.

This is a draft for Dean to review. It does not claim an established video programme, customer adoption result or Depot integration. The [authoritative article](https://composer.loftwah.com/articles/depot-agent-feedback-loop) remains the index for the two films and their exact evidence boundaries.

## Four ways the portfolio helps

| Contribution | What it gives the role | How to use it |
| --- | --- | --- |
| **Developer experience** | First-hand familiarity with development, validation, permissions, deployment and recovery. | Select a real problem and explain why it matters to the person doing the work. Use public or synthetic evidence; professional experience does not authorise employer/customer material. |
| **Teaching workloads** | Existing apps with actual state, tests, constraints and unfinished work. | Choose one reproducible behaviour rather than invent a customer outcome. Show a direct command path as well as an agent path. |
| **Production and review practices** | Media organisation, exact revisions, original feedback, image decisions and delivery receipts. | Improve the team's current workflow through a small pilot and measured adaptation. |
| **Creative and distribution experience** | Music production, social-media practice and two new technical films. | Develop memorable performances, suitable packaging and useful distribution, with actual audience evidence collected separately. |

The role asks for practical teaching, examples, engineer-creator support and reliable production. These connections are reasons to try a lesson together; the portfolio still needs to meet the actual editorial and technical bar. [Role expectations](https://jobs.ashbyhq.com/depot/51593744-cd6a-47a2-9365-febefe0e1f70)

## Project-by-project fit

| Existing work | Evidence or experience available | Useful Depot connection | First boundary to preserve |
| --- | --- | --- | --- |
| **App Composer** | A public Astro/React/Workers application; BYO-agent and independent application boundaries; revision-bound feedback, Decisions and recorded releases. | Main teaching application: an uncommitted change, a scoped check, an inspectable result, then a separately authorised Cloudflare release. | Its [Cloudflare-first product mission][composer-product] remains. A planned agent capability or issue is not proof of a connected execution path. |
| **Composer Share, Decisions and Clef** | Public [feedback source][composer-feedback-test], [recorded visual review][decisions-receipt] and an [evaluation that retained the existing default][clef-holdout]. | Teach how to compare edits and preserve human decisions without confusing model preference with fact. Reuse the review pattern for diagrams, thumbnails and cuts. | Clef cannot establish technical truth. Source tests, a historical receipt, fresh user success and owner satisfaction are different evidence. |
| **Media Studio** | Vite/React/Workers media application with explicit source/plan/export records and [synthetic receipt tests][studio-tests]. | Produce the supporting media and teach why the correct output must be linked to the reviewed input. A selected receipt test is a possible Linux CI lesson. | The bounded scene-export path does not prove support for the entire uncut P0 master. No new rendering, generation or remote execution occurred here. |
| **Prints Desktop / Rune** | Rust/Rune app, offline image comparison, source-guided read/edit grants, revision conflicts and retained human comparison notes. [Workspace guide][prints-workspace] | Explain agent permissions and the difference between a successful build, an inspected package and a working native application. | Linux checks cannot establish macOS/Windows interaction. [Windows verification #7][prints-windows] is still open. |
| **Foilbury** | Astro/React/Workers application, a shared command boundary, scoped-grant test source and an [existing focused CI job][foil-workflow]. | A second real application for teaching permissions/retries; its small release/access-tooling check is a candidate for Depot CI qualification. | The focused job runs three tooling tests, not the whole game/domain/Worker suite. No Depot speedup or full security coverage is established. |
| **Games, including Protocol 11** | Dean's experience building interactive systems and working with rules, state and recovery. | Make abstract ideas tangible with a synthetic rules or recovery example when that serves the audience. | Protocol 11 is private. No private paths, revisions, source or data are exported; a generic lesson is not a public audit of it. |
| **Music and social production** | Dean's stated experience and the two existing technical films; BEFORE THE MERGE briefs remain editable plans. | Strong sound, hooks, pacing, channel-specific assets and a creative experiment that can support a true lesson. | Musical quality, generation rights, brand approval and audience response require their own evidence. The record remains a separate investment decision. |

The [transfer audit](TRANSFER_AUDIT.md) records the source-level patterns and limits. This map explains their educational value; it does not transfer ownership or install another project's platform.

## How Cloudflare, Depot and the existing tools can work together

App Composer's deployed runtime, storage and AI mission can stay on Cloudflare. Depot can be evaluated for one relevant step while code is being developed: a Linux check before commit, a meaningful container build, or an authorised isolated agent task. The developer's chosen agent and review process remain explicit. Prints/Oyster and other tools retain their existing jobs unless a specific experiment establishes a reason to change them.

The following is a **proposed experiment flow**, not a diagram of a deployed Depot integration:

```mermaid
flowchart TD
    A["Existing project and synthetic change"] --> B["Selected behaviour check"]
    B --> C["Direct local replay"]
    B --> D["Authorised Depot CI run"]
    C --> E["Exact evidence and lesson"]
    D --> E
    E --> F["Human review and selected publication"]
    A --> G["Existing authorised release lane"]
    G --> H["Cloudflare or native application"]
```

A test result supports a release decision but does not grant release authority. The experiment does not import deployment secrets or duplicate the production deployment in two CI systems.

### Product constraints that change the choice

The personal `loftwah/*` ownership matters. Depot's **GitHub Actions runner product supports organisation-owned repositories**; **Depot CI supports both personal and organisation repositories**. Therefore, the personal projects cannot be assumed to accept a one-line switch to Depot's GitHub Actions runners. A scoped Depot CI job is the relevant candidate to qualify. Do not move a repository into an organisation just to force a demo. [Runner documentation][runner-docs]

Depot CI runs Linux. The separate runner product provides macOS and Windows options for eligible repositories. Keep native application checks in their appropriate lane and coordinate workflows explicitly if a future design spans systems. [Product comparison][ci-comparison]

Container Builds is useful when a real Docker workload exists. The first step is to find that workload, not change an application's packaging solely to manufacture a cache comparison. Managed Agents/Sandboxes can be evaluated for a bounded Linux task with the actual provider, credentials, budget and cleanup verified. A documented Node SDK does not by itself establish compatibility with the Workers runtime. [Container builds][container-docs] · [Managed Agents][agents-docs] · [Sandbox SDK][sandbox-sdk]

## The best first existing-project lesson

**Recommendation: after the small P0 and its independent replay, use one App Composer feedback/revision behaviour.** It connects the developer story to the review system Dean actually wants to improve. A local result is useful even when no remote account or budget is available.

| Option | Candidate | Why choose it | What to qualify first |
| --- | --- | --- | --- |
| **A — suggested first choice** | App Composer: feedback retains its exact target, rejects a stale revision and does not duplicate a repeated request. | A concrete developer problem with a clear lesson: a green run and a review need to refer to the same work. | The existing synthetic [owner-feedback test][composer-feedback-test], its Node/SQLite/dependency requirements and current local execution. |
| **B — strong alternative** | Media Studio: an export receipt rejects stale input or changed bytes and preserves provenance. | A visual-production problem that also makes a useful CI example. | The [receipt tests][studio-tests] and their actual Worker/test harness. No claim of a fresh run yet. |
| **C — compact CI alternative** | Foilbury: its existing release/access-tooling check. | Already a small bounded job with a familiar direct command. | [The exact script][foil-check] runs release-gate, routine-release and Cloudflare Access-app tests. Select a meaningful failure and explain the limited coverage. |

**Confidence: 90% as planning judgement** in choosing A first. If qualifying its setup overwhelms the small lesson, choose B or C with a recorded reason. Do not expand P0 into a platform integration project.

### Concrete acceptance for the pilot

1. Select one current public source revision and one externally meaningful behaviour. Keep personal records, real credentials and company/customer data out of the fixture.
2. Establish the actual direct command in the owning checkout. App Composer's source-observed candidate is `node --test tests/owner-feedback.test.mjs`; it uses `node:sqlite` and TypeScript imports, so the owning manifest's supported Node version and locked dependencies must be respected. This audit did not execute it.
3. In a disposable working tree, retain the baseline, one deliberate regression, the failed assertion and the smallest repair. The same assertion must catch the regression and pass after repair. Record the source commit and working-tree hashes.
4. If remote execution is separately authorised, run only the qualified Linux job in Depot CI, retaining the actual failed/fixed run IDs, versions, logs, timing and cost. Use the documented credential type and approved repo access. Otherwise keep **remote unverified**. Do not run migration commands that import broad secrets or copy deployment jobs.
5. Give an independent person the direct replay instructions. Record what they understood, what failed and where they needed help. Dean can separately self-pilot the contributor handoff; label it accurately.
6. Package one lesson with exact evidence, limitations and a useful next step. Keep runtime correctness, learner comprehension, production cost and any publication separate.

**Important production gap:** at the inspected App Composer revision, the feedback contract still restricts film identity to `keep-a-copy` and timecodes to 35 seconds. Existing feedback cannot be assumed to accept the new 60–90-second P0 master. Preserve the full master and use ordinary review notes if necessary. A generic film/duration adaptation belongs with the existing feedback owner and its actual acceptance tests. [Contract source][composer-feedback-contract]

## Existing GitHub work to reuse

Keep the owning issues authoritative. An open issue describes work or an unresolved outcome; it is not evidence that every listed capability is delivered. The receipts linked here support specific historical observations, not a fresh production verification by this audit.

| Existing owner | Current evidence and next use |
| --- | --- |
| [App Composer #1432](https://github.com/loftwah/app-composer/issues/1432) and [#1463](https://github.com/loftwah/app-composer/issues/1463) — feedback and visual Decisions | A [specific release receipt][decisions-receipt] records image comparison and saved/reopened feedback. The broader issues remain open. Use them for any actual generic-film feedback or image-review adaptation; preserve the original owner priorities. |
| [#970](https://github.com/loftwah/app-composer/issues/970) and [#1446](https://github.com/loftwah/app-composer/issues/1446) — evaluation | The [recorded holdout][clef-holdout] kept the existing default after a proposed policy lost on fresh cases. Useful material for an honest experiment-design lesson. Do not turn synthetic/researcher labels into human owner outcomes. |
| [#663](https://github.com/loftwah/app-composer/issues/663) — social observations | A [recorded Bluesky observation/recovery](https://github.com/loftwah/app-composer/issues/663#issuecomment-7238280316) exists. Attribution to useful product action remains unknown. Reuse its receipt pattern before adding channels. |
| [#1479](https://github.com/loftwah/app-composer/issues/1479) — audience-conversation inbox | Planned work with child issues. Counters and delivery observations do not establish inbox/reply/DM coverage. Treat it as a future distribution capability. |
| [#311](https://github.com/loftwah/app-composer/issues/311) and [#597](https://github.com/loftwah/app-composer/issues/597) — agent connections | The [recorded client check](https://github.com/loftwah/app-composer/issues/311#issuecomment-7241216266) leaves hosted connection/readback/revocation evidence open. Teach scope from the actual known state; an MCP route name is not a successful connection. |
| [Media Studio #183](https://github.com/loftwah/composer-media-studio/issues/183) and [#697](https://github.com/loftwah/composer-media-studio/issues/697) | Existing owners for the image workbench and shot-specific production context. Useful for social assets and exact generation inputs; open plans do not prove complete export or generation journeys. |
| [Prints #7][prints-windows] | Native Windows verification is explicitly unresolved. A strong future lesson about what each evidence layer actually proves. |
| [Foilbury #17](https://github.com/loftwah/card-collector-bot/issues/17) | Reconcile the older operation-scope audit with current grant/revocation source before extending claims. Keep the current checks' limits visible. |
| [Educator lab #2](https://github.com/loftwah/depot-educator-lab/issues/2) | Owns the independent replay and contributor pilot, now including selection of one existing-project lesson. Implementation stays in the actual project's owning issue/PR. |

This mapping adds context to the three existing lab tasks. It does not require a second portfolio backlog, more paid evaluations or a new service before the lesson is made.

## Agree ownership and incentives before company use

The clean proposal is to bring general experience, use agreed public examples and develop company work under explicit terms. Whether particular code, media, designs or tooling can be reused depends on the actual rights and agreement. Public visibility alone is not a licence.

Ask Depot:

1. **Would you welcome my public projects as teaching workloads, and which audience would they help most?** A synthetic or company-owned example may be a better choice for some lessons.
2. **Can we record which projects, code, names and media pre-date the role, and what specific reuse is permitted?** Agree new company-owned deliverables, maintenance, licences and contributions separately.
3. **Can I continue the personal projects, and how should time, equipment, funding and overlapping work be handled?** Discuss the actual outside-work policy; do not infer a contract term.
4. **Who approves a public case study, comparison, preview feature or cross-provider architecture?** Keep claims and branding accurate and disclose material differences from the customer path.
5. **What company-created work could I later show in my public portfolio, with which review?** Set the process before publishing it.

These are practical questions, not legal conclusions or employer commitments. The [working agreement](WORKING_AGREEMENT.md) and [access proposal](ACCESS_AND_SECURITY.md) are the places to capture the agreed process. Private answers stay in an approved private system.

## CTA

**For the interview:** ask whether one of these real projects would be a useful first teaching workload and which customer action it should enable. Show one concrete source or receipt that supports the story.

**For the next work session:** finish P0, then use [lab issue #2](https://github.com/loftwah/depot-educator-lab/issues/2) to select and independently replay one small existing-project lesson. Keep the current project owners and release lanes intact.

**For the local update prompt:** use this map alongside the [success horizons](SUCCESS_HORIZONS.md) and [Depot knowledge guide](DEPOT_ORACLE.md), then link it from the App Composer article through that project's authorised release lane. The first action is a complete useful lesson; a wider studio grows through measured need. This source audit did not verify an App Composer article deployment.

Confidence: **96%** in the cited source and issue observations; **90%** in their proposed educational fit. These are judgements. Actual Depot execution, employer agreement and learner outcomes remain to be demonstrated.

[composer-product]: https://github.com/loftwah/app-composer/blob/a6669fc491044fb6ee4ffa76bc43e5b70d508aaf/PRODUCT.md
[composer-feedback-test]: https://github.com/loftwah/app-composer/blob/a6669fc491044fb6ee4ffa76bc43e5b70d508aaf/tests/owner-feedback.test.mjs
[composer-feedback-contract]: https://github.com/loftwah/app-composer/blob/a6669fc491044fb6ee4ffa76bc43e5b70d508aaf/src/lib/owner-feedback-contract.ts
[decisions-receipt]: https://github.com/loftwah/app-composer/issues/11#issuecomment-7240454517
[clef-holdout]: https://github.com/loftwah/app-composer/issues/970#issuecomment-7239342617
[studio-tests]: https://github.com/loftwah/composer-media-studio/blob/d7ca41b2233c006c5cdda57677568de52032661e/tests/footage-export-receipts.test.mjs
[prints-workspace]: https://github.com/loftwah/prints-desktop/blob/c07ef840c8455c996e8b8dbc36c3878654653afc/docs/agent-workspace.md
[prints-windows]: https://github.com/loftwah/prints-desktop/issues/7
[foil-workflow]: https://github.com/loftwah/card-collector-bot/blob/a8280c6eb2792314832b62b50d6ce709ad4fd946/.github/workflows/check.yml
[foil-check]: https://github.com/loftwah/card-collector-bot/blob/a8280c6eb2792314832b62b50d6ce709ad4fd946/scripts/check.mjs
[runner-docs]: https://depot.dev/docs/github-actions/overview
[ci-comparison]: https://depot.dev/resources/guides/depot-ci-vs-github-actions-runners
[container-docs]: https://depot.dev/docs/container-builds/overview
[agents-docs]: https://depot.dev/docs/managed-agents/overview
[sandbox-sdk]: https://depot.dev/docs/api/sandbox-sdk-reference
