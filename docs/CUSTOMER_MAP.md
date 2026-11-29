# Customer pain → objection → proof → pitch

**Interview hypotheses, not Depot's internal segmentation.** Checked **2026/11/29 16:08 AEDT (Australia/Melbourne) / 2026/11/29 05:08 UTC**. Confidence that these are useful discovery starting points: **85%**; confidence about Depot's actual segment priority: **unknown**.

The first question is where the customer waits, retries or loses trust. Select one bottleneck; explain a no-migration option where it fits. This follows the [public product positioning](https://depot.dev/) and the staged adoption described in the [PlanetScale case](https://depot.dev/customers/planetscale), rather than assuming every buyer wants the whole stack.

| Audience | Pain to validate | Objection to respect | Proof to produce | Natural pitch and next action |
| --- | --- | --- | --- | --- |
| **GitHub Actions users** | Queueing, slow jobs, flaky fleet capacity or runner maintenance. Ask whether GitHub scheduling or the machine is actually the bottleneck. | “Our workflow works; I don't want a CI migration.” | One job, same commit and workload; matched hardware/cache conditions; queue and execution separated; rollback config retained. [Runner product](https://depot.dev/products/github-actions). | “Keep the workflow you're happy with. Let's try one job on a different runner and see what changes in the wait, runtime and bill. If it doesn't earn its place, switch that job back.” |
| **Docker / native Arm build teams** | Repeated dependency work, cache invalidation, emulation or artifact transfer. | “Is this just more CPU, and will the cache behave on our builds?” | Cold, warm and intentionally invalidated inputs; declared architecture and builder; matching output checks; record setup/export time. [Container Builds](https://depot.dev/products/container-builds). | “Let's work out which part of this build you're paying to repeat. We'll change one input and show exactly which work is reused.” |
| **Platform / FinOps** | Large fleet toil, re-runs, over-sized jobs and uncertainty about real cost. | “A faster run on a larger machine may cost more.” | Total attempt spend divided by successful outcomes, including failures/retries; p50 and spread for the matched pilot; CPU/memory peaks; operator minutes. [Cost guide](https://depot.dev/blog/reducing-the-cost-of-ci). | “Show me a job you pay for repeatedly. We'll find the smallest reliable setup, count the failed attempts and report the cost of a successful result.” |
| **Agent teams** | Agents produce patches faster than validation; credentials or environment setup block evaluation. | “I don't want to change agent provider or hand out release keys.” | Same synthetic task direct and through an agent; isolated environment, scoped tools, evidence retrieval and an authorised denial/revocation check. [Managed Agents/Sandboxes](https://depot.dev/blog/now-available-managed-agents-and-depot-sandboxes), [MCP](https://depot.dev/blog/mcp-in-managed-agents). | “Keep your agent. Give it the smallest place to test this patch and enough access to retrieve evidence. The person responsible for release still makes that decision.” |

## Five discovery questions

1. What was the last change you waited for, and which exact step delayed the decision?
2. How often does that job run, retry, time out or fail for an infrastructure reason?
3. What must remain the same for a fair evaluation: architecture, dependencies, data, tests, network or cache?
4. Which result would change your decision, and what is the smallest reversible trial?
5. What would make you decide **not** to adopt this product?

Record the answers in the editorial decision with source and consent. Use synthetic reproductions; no private tickets, customer logs or screenshots enter this independent lab.

## First-success candidates to put to Depot

These are options to agree, not established company metrics:

| Candidate | Event definition | Evidence and denominator | Follow-on question |
| --- | --- | --- | --- |
| Independently replayed lesson | A viewer follows the documented steps and obtains the expected result without creator intervention. | Completed replays / attempted replays; record failures and environment. | Did the lesson remove a real blocker? |
| First successful scoped CI run | An eligible trial user completes the intended job and can retrieve its receipt. | Successful users / eligible users attempting the task; local fixtures tracked separately. | Does this predict another successful run? |
| Repeat use | A user repeats a relevant job in a pre-agreed observation window. | Returning eligible users / first-success users whose window has elapsed. | Is this ongoing value or repeated failed setup? |
| Supported engineer contribution | An engineer supplies problem, rough take and commit; Dean completes production. | Engineer minutes, review rounds and accepted episode; do not measure only output count. | Would the engineer contribute again? |

Track retention **through the proof timestamp**, not only average watch duration. Where analytics do not permit a joined journey, report the separate signals and uncertainty. UTM links and timing correlations alone do not establish causal revenue or adoption lift.

## When education should recommend keeping the current setup

Keep the current path when its evidence is already timely, cost is acceptable, compliance constraints are unresolved, or the proposed trial does not show a relevant advantage. A lesson that identifies the actual bottleneck is successful even when the recommendation is a smaller runner, a corrected cache input or no migration. Do not choose a favourable outlier to rescue the pitch.
