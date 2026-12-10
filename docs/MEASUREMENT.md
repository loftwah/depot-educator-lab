> **Maestro-first extension (2026/12/10 AEDT UTC+11 / 2026/12/10 UTC).** For software entertainment, keep **technical truth (hard gate)** separate from **entertainment/craft** (story clarity, original sound/visuals, host authenticity, practical enjoyment), **audience behaviour** (actual available views/watch/discussion/return), **useful developer outcomes** (reproducible learned result) and **Maestro product outcomes** (qualified trial, real Cloudflare deployment, repeat usage). Denominators, costs and missing metrics are explicit. Old Depot role targets are historical, not Maestro quotas. [Creative direction](SOFTWARE_ENTERTAINMENT.md) · [programme](MAESTRO_PROGRAMME.md).

# Measurement: result, lesson and production

**TL;DR.** Use the [package definition](EDUCATIONAL_PACKAGE.md) to set the learner action, evidence, release state and observation window before production. Report completion by state and count one package ID once. A released lesson can still be awaiting evaluation.

Keep three separate scorecards. Technical correctness answers whether the demonstrated behaviour is true. Lesson evidence answers whether someone understood and completed the intended task. Production evidence answers what the work cost. A compelling edit cannot compensate for a false result, and a faster build does not prove a better lesson.

All sample counts and outcomes begin **unknown or zero observations**. The proposed pilot thresholds below are decisions to discuss, not Depot targets or measured baselines. Confidence percentages are judgement unless a specified statistical method and sample support them.

## 1. Technical result

Use [benchmark-run.json](../templates/benchmark-run.json) before a comparison. Register the question, success/failure criteria, inputs, planned samples, conditions and exclusions. The P0 fixture is a correctness demonstration; its tiny test durations are not a Depot speed benchmark.

| Measure | Definition | Required limits |
| --- | --- | --- |
| Correctness | Expected behaviour and unchanged assertion pass after the repair; expected failure is retained. | Keep a crash, timeout, cancellation and assertion failure as different outcomes. |
| Queue time | Provider-observed job start minus provider-observed enqueue time. | Record the provider's boundary. If provisioning is included, say so. Missing timestamps are unknown. |
| Execution time | Provider-observed job finish minus job start. | Retain setup, actual work and artifact timings if observable; do not silently compare different boundaries. |
| End-to-end elapsed | A declared initiating action through the result being available to the caller. | Include client upload/wait when part of that definition. Do not add overlapping provider intervals twice. |
| Time to trusted evidence | Declared candidate-ready time through a reviewer accepting the pre-agreed evidence for this task. | Includes human review and known limits. This is a proposed workflow metric, not a standardised company KPI. |
| Cost per successful run | Sum of all included attempt costs, including failed/retried/cancelled attempts, divided by successful outcomes. | State currency and included costs. If any included actual cost is unknown or successes are zero, the actual metric is unknown. Report estimates separately. |
| Artifact equivalence | Same required observable behaviour and, where meaningful, matching artifact hashes. | Nondeterministic or architecture-dependent outputs need a declared semantic criterion; equal exit codes alone are insufficient. |

### Comparison rules

Match workload, input/lockfile hashes, tool versions, architecture, effective hardware and relevant resource limits. Record region, runner image and network constraints. The same vCPU count alone does not establish identical hardware. If a required match cannot be established, label the result an observation under different conditions and do not claim a controlled speed comparison.

Record intended **and observed** cache conditions. A second run is not automatically warm, and a `--no-cache` flag does not prove every registry, package, host or network cache is cold. Identify the cache layer, evidence of hits/misses and the input that invalidated it. Separate cold, warm and invalidated results; never average them into one unqualified headline.

For an initial matched pilot, **five pairs per cache condition** is a suggested feasibility sample, not a statistical guarantee. Alternate or pre-register the order; retain every attempt and explain exclusions without deleting them. Report sample size, individual results, median and spread. Expand the sample only if the remaining uncertainty changes the decision. Do not present a tiny pilot's p95 as stable.

Any paid comparison needs approved scope and cap first. A local synthetic run can have zero external billable calls while its local compute and labour cost remain unmeasured. These are different statements.

For the managed-versus-DIY buying question, also report a practical configuration comparison at a declared budget or service target. Different hardware can be legitimate in that buying comparison; it cannot establish that Depot's software alone caused the difference. Include a competent tuned baseline where it answers the objection, and keep engineering setup/maintenance observations separate from infrastructure bills. See [the comparison design](BUSINESS_STRATEGY.md#2-why-buy-it-if-we-can-make-our-own-infrastructure-faster).

The working-tree mechanism and available job evidence are documented in [Depot's CI reference](https://depot.dev/docs/cli/reference/depot-ci). Our fixture does not exercise that remote service. Broader public evidence is in [RESEARCH.md](RESEARCH.md).

## 2. Lesson effectiveness

Agree the viewer task and observation window before collecting data. Use real numerator/denominator pairs, cohort definitions and source exports. A missing event is not automatically failure or success: record instrumentation loss separately.

| Measure | Numerator / denominator | Suggested window and collection | What it does not establish |
| --- | --- | --- | --- |
| Independent replay completion | Reviewers who achieve the expected result without creator intervention / reviewers who attempt the documented path. | Per episode revision; capture first attempt, errors and help required in [replay-report.md](../templates/replay-report.md). | An automated agent replay is not human comprehension; same-machine replay is not cross-platform validation. |
| Retention through proof | Eligible playback sessions reaching the end of the declared proof segment / eligible playback sessions starting the episode. | Example proposal: seven days after publication; define valid start, repeat-session handling and segment revision. | Missing platform telemetry cannot be replaced by a guessed percentage. |
| Lesson retained | Reviewers who can accurately state the intended takeaway / reviewers answering the same recall question. | Ask without captions or answer hints after first viewing; record exact responses. | A scorer's preference for the edit is not a factual check. |
| Activation | Users performing Depot's agreed first-success action / eligible users in the agreed content cohort. | **Definition and window unknown until agreed with Depot.** Keep local fixture completion separate. | Clicks, UTM tags or temporal association alone do not prove causal adoption. |
| Repeat use | First-success users completing the relevant task again / first-success users whose full follow-up window has elapsed. | Suggested pilot: seven-day follow-up, then agree the useful product cadence. | A user whose window is incomplete must not be counted as churn. |

If a platform exposes aggregate audience-retention percentages without session data, report that native measure with its definition. Do not relabel it as our session-based metric. For a small pilot without analytics, use direct replay and interview notes; leave public retention and activation unknown.

### Connect education to business outcomes

The [published role](https://jobs.ashbyhq.com/depot/51593744-cd6a-47a2-9365-febefe0e1f70) includes content-attributed traffic, sign-ups and activation. It does not give this lab an activation definition or internal commercial targets. The [business research](BUSINESS_STRATEGY.md) proposes the following bridge for discussion:

| Signal | Proposed measurement contract | Limit |
| --- | --- | --- |
| Qualified discovery | Eligible visits or enquiries from a named audience/problem, with content/campaign and cohort definitions. | Reach alone does not establish fit or incremental demand. |
| Sign-up | Distinct eligible sign-ups under an agreed attribution window. | State first/last/multi-touch method and unidentified traffic; a sign-up is not a useful run. |
| First useful success | Product-specific successful workload, with result retrievable and understood by the user. | Agree whether the unit is a person, repository or organisation; never mix denominators. |
| Retained use | Qualified repeat successful use after the full observation window. | Retry loops and unattended waste are not evidence of value. |
| Expansion | A retained organisation adds a useful workload/team/product under a stated definition. | Larger billing caused by inefficiency is not successful expansion. |
| Commercial contribution | Available authorised revenue/retention evidence, with the scope of attribution explicit. | Internal margins, cost-to-serve and causal lift remain unknown without appropriate data and design. |

Customer efficiency, Depot usage and Depot revenue should be reported separately. Faster work may reduce billable time per job while improving value; business growth would require additional adoption, expansion or other effects. The proposed measure is useful, retained workloads, not maximising avoidable compute minutes. Keep commercial hypotheses separate from the three established technical, learning and production scorecards.

Clef can blind-rank **factually eligible** edit variants against an agreed rubric. Randomise labels, keep the source revision and expose the relevant criteria. Clef cannot validate source truth, product execution, rights, causal outcomes or whether a real person would replay a song. See [BLIND_REVIEW.md](BLIND_REVIEW.md) for the separate music rubric and mandatory human listen.

## 3. Production cost and contributor experience

| Measure | How to record it | Decision it helps make |
| --- | --- | --- |
| Engineer time | Minutes spent selecting the problem, making the rough take, preparing the revision and reviewing technical accuracy. | Does the programme make contribution manageable? |
| Producer time | Research, reproduction, script, capture, edit, captions, packaging, review and rework minutes. | Which repeated step is worth simplifying? |
| Tool spend | Actual credits/currency per operation and output, with receipts; estimates separately. | Which treatment or workflow fits the approved budget? |
| Review burden | Number of review rounds, elapsed waiting and changes requested, tied to exact revision. | Is a clearer brief more valuable than another tool? |
| Rework | Minutes and reason: inaccurate claim, missing proof, craft issue, changed source or preference. | Can earlier validation avoid expensive recuts? |
| Contributor experience | Ask whether the engineer would contribute again and what made it difficult. | A low-minute process can still feel frustrating; preserve the words. |

The proposed first handoff targets **15 engineer minutes**, not a quota: 3 minutes for the problem, 5 for a rough take, 3 for commit/caveats and 4 for focused review. Record the actual time. Never cut factual review to meet it.

The routine release target is **120 seconds** for the appropriate authorised delivery lane. Record stage times and the starting boundary. Research, recording and editing are not a two-minute promise. A missed target should identify the slow stage and trade-off; it does not justify dropping critical checks.

## Freshness and correction

| Measure | Definition |
| --- | --- |
| Claims due for review | Published claims whose declared review date or source-change trigger has fired. |
| Stale claims | Claims known to be invalid or materially misleading in the current context, with affected revisions and owner. |
| Correction latency | Time from a verified material problem to a verified corrected/withdrawn publication. |
| Freshness coverage | Published claims with a current review decision / published claims in the defined inventory. |

A suggested initial review interval is **30 days**, with immediate review when a relevant CLI/API or product behaviour changes. This is a proposed interval, not an automation. Dates must be stored with source precision and displayed in both Melbourne time and UTC. Unknown publication times stay unknown.

## Pilot decision gate

After P0 and the first human replay/handoff, record: what worked, what failed, the next smallest repair and whether the evidence is enough to continue. Do not average all scorecards into a single success number. The admin-view threshold in [SYSTEM.md](SYSTEM.md) requires observed repeated friction; the album gate requires a human-reviewed CACHE MISS prototype and a separate owner decision.
