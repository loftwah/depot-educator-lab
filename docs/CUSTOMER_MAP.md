# Customer pain → objection → proof → pitch

**Interview hypotheses, not Depot's internal segmentation.** Refreshed **2026/12/04 AEDT (Australia/Melbourne) / 2026/12/03 UTC**. Confidence in the cited public case-study descriptions: **95%**; confidence that the proposed segmentation is a useful discovery starting point: **85%**. These are judgement estimates. Depot's actual segment priority, revenue mix and buyer roles remain **unknown**.

The first question is where the customer waits, retries or loses trust. Select one bottleneck; explain a no-migration option where it fits. This follows the [public product positioning](https://depot.dev/) and the staged adoption described in the [PlanetScale case](https://depot.dev/customers/planetscale), rather than assuming every buyer wants the whole stack.

The [business strategy research](BUSINESS_STRATEGY.md) explains the operating model, pricing boundaries and hypotheses for how Depot wins. Use this map to turn that research into a customer conversation. A person running a build, an engineer recommending a change and the person approving spend may be three different people. In a small team they may be the same person.

The [customer workload lessons](CUSTOMER_WORKLOADS.md) turn these roles and reports into day-to-day problems, decisions and tests. The first worked case uses the real Maestro PR and baseline diagnostics.

## Who might use, recommend and buy Depot?

The roles, qualification signals and growth paths below are **inferences to test**, not disclosed customer contracts or Depot's accepted ideal customer profile. The product starting points follow the [public product catalogue](https://depot.dev/products); the customer evidence follows separately.

| Potential customer | User → likely champion → possible buyer | Qualification signal to investigate | Smallest product starting point | Possible expansion after demonstrated value |
| --- | --- | --- | --- | --- |
| **Teams repeatedly building and testing software** | Developer → build/CI maintainer → engineering lead. | Frequent jobs, meaningful waiting or native-architecture requirements; a representative baseline exists. | One GitHub Actions job on Depot runners, or one container build; assess Depot CI separately when orchestration is the problem. | More eligible jobs, repositories or builds that benefit under their own conditions. |
| **Platform engineering / FinOps teams** | Internal developer teams → platform or infrastructure lead → engineering leadership with finance input. | Fleet maintenance, queueing, repeated failed work or spend that engineering can explain but wants to improve. | One bounded runner/build pilot with operator effort and full costs recorded. | Fleet replacement or shared services after proving reliability, controls and support requirements. |
| **Platforms that execute work for their own users** | Platform users consume the result → platform engineer → product/infrastructure leadership. | The product needs repeatable build or execution capacity, an API and predictable costs per customer action. | Container Builds API for a build service; Sandboxes for a separately qualified execution use case. | More customer-triggered workloads through the integration; confirm rate, concurrency and support needs first. |
| **Teams using or developing coding agents** | Engineer or agent operator → developer-experience/agent lead → engineering or product lead. | Environment setup and verification constrain useful agent work; task success and cleanup can be observed. | Managed Agents for supported provider connections, or Sandboxes for a custom execution integration. | Repeated verified tasks and additional supported workflows. Agent/model charges and compute charges need separate accounting. |
| **Solo developers and open-source maintainers** | Often the same person uses, recommends and pays; a project may instead have a sponsor. | Limited local capacity, architecture needs or enough recurring work to justify a managed service. | A compatible build or Depot CI path after checking current account requirements and pricing. | More recurring project use or later team adoption. Community usefulness does not itself establish a large revenue opportunity. |
| **Larger organisations with procurement requirements** | Developers → platform/security champions → engineering budget owner and procurement. | A valuable workload plus concrete requirements for access, network boundaries, support and operating responsibility. | One controlled pilot; qualify Depot Managed only against its documented product/account scope. | Approved team or organisation adoption after the actual controls and commercial terms are established. |

Size alone is a weak qualification signal. A small platform with frequent customer-triggered builds may have a more pressing need than a large company whose existing pipeline is already satisfactory. Ask about workload frequency, pain, measurable value, migration effort and ability to buy before ranking the opportunity.

## What the published customer stories actually show

These are **Depot-published customer reports**, not independently reproduced benchmarks or promises for a new customer. They establish examples of adoption and reported outcomes. They do not disclose the customers' contracts, margins or lifetime value, and their workload boundaries must remain attached to the numbers.

| Customer and source | Reported result and relevant context | What an educator can investigate |
| --- | --- | --- |
| [PlanetScale](https://depot.dev/customers/planetscale) | Many jobs moved from self-hosted infrastructure ran in about half the time. The story also concerns queue contention and operating the runner fleet. This is not evidence that every PlanetScale CI job became twice as fast. | Compare queue, execution and operator effort for one eligible migration. |
| [Astral](https://depot.dev/customers/astral) | The cited Ruff CI path went from 14 minutes to 3 minutes. That workload supports a concrete example; it does not establish a universal 4.7× benefit for Rust, Python, Astral's other projects or an arbitrary customer's pipeline. | Reproduce a defined CI/test workload and retain toolchain/cache conditions. |
| [Jane](https://depot.dev/customers/jane-app) | The story reports 55% lower GitHub Actions spend and 25% higher CI throughput. Jane also did its own quality and workflow work, so the combined outcome should not be attributed entirely to changing the infrastructure provider. | Show how infrastructure and team improvements contribute separately where evidence allows. |
| [People Data Labs](https://depot.dev/customers/people-data-labs) | The case reports 68% lower CI spend and 25% faster deployment times after replacing its runner fleet. The baseline is that particular fleet and workflow; neither number is an independent forecast for a new migration. | Include self-managed fleet effort, retries and the full path to deployment. |
| [Nominal](https://depot.dev/customers/nominal) | A reported 12-to-4-minute change applies to three services. The work also involved sharding and selective tests, against rising pressure from AI-generated pull requests. It does not isolate a hardware-only improvement or describe every service. | Teach the combined workflow changes and state what each comparison can establish. |
| [Hathora](https://depot.dev/customers/hathora) | Hathora integrates Depot builds through the API into its own platform. This is concrete evidence for a platform buying infrastructure that its users consume indirectly, alongside teams buying build capacity for their own engineering workflow. | Explain the API integration and customer action without inventing adoption volume or economics. |
| [PostHog](https://depot.dev/customers/posthog) | The page's 55× headline sits alongside different baselines: 2.5 hours to under 3 minutes; 17 minutes to over 2 minutes; and 193 minutes to 3 minutes 26 seconds. The article does not reconcile these baselines; do not combine them or select one without confirmation. | Pin the relevant section, workload and conditions before quoting a multiplier. |

The first five cases make recurring build/CI problems a well-supported discovery starting point. Hathora demonstrates an embedded platform route. Agent execution is a documented product opportunity; its relative commercial importance still needs a direct conversation with Depot. These are interpretations of the cited cases and [product positioning](https://depot.dev/products), not an inferred revenue ranking.

## Match a workflow problem to a proof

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
