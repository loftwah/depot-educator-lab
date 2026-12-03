# How Depot works, who buys, and how it wins

**TL;DR:** Depot sells operated software delivery infrastructure. Its published architecture combines AWS services, open-source foundations and Depot's engineering. A capable team can build alternatives; the buying question is whether Depot delivers a better overall result for the customer's workload, including the effort of operating it. A useful business hypothesis is **win an important workload, prove value, retain it, then expand where useful**.

**Independent interview preparation for Dean Lofts.** Public facts, vendor reports and proposed strategy are labelled separately. This is not Depot's internal business plan or evidence of employment. Review checkpoint: **2026/12/04 02:11 AEDT (Australia/Melbourne) / 2026/12/03 15:11 UTC**. Subsequent file review may occur later; the checkpoint identifies this research pass. Publisher dates without times remain date-only observations, with no invented timezone conversion.

Read the [current product map](RESEARCH.md#product-map-choose-the-seam-the-lesson-needs), [customer map](CUSTOMER_MAP.md), [interview questions](QUESTIONS_FOR_DEPOT.md) and [agent handoff](AGENT_RESEARCH_HANDOFF.md). The [source manifest](intel/business-sources.json) records the public references reviewed for this pass.

## Evidence standard

| Label | What it establishes |
| --- | --- |
| **Documented** | A current official page describes a capability, limitation or offering. It does not establish a successful run in this lab. |
| **Vendor-reported** | Depot or a customer quoted by Depot reports a result or operating scale. We have not independently reproduced or audited it. |
| **Analysis / hypothesis** | Our interpretation or proposed business/education experiment. It can be challenged by customer evidence. |
| **Unknown** | Public research did not establish the answer. Keep it as an interview question or test. |
| **Observed execution** | An actual retained run with inputs, outputs and limits. This research pass contains no new Depot execution or benchmark. |

## 1. What does Depot actually do?

**Documented:** Depot offers entry points across source hosting, container builds, CI, runners, remote caches, package/image distribution and agent execution. Its product page explicitly supports adopting one product to address one bottleneck. These are several services with different contracts, not one interchangeable compute product. [Products][products] [Packages][packages]

The useful description is: **Depot takes responsibility for operating particular parts of the engineering workflow, exposing them through developer tools and APIs.** That may mean building an image, executing an existing GitHub job, orchestrating a workflow, or providing an environment in which another company's agent runs commands. Those are different jobs, and the first lesson should name which one it demonstrates.

### AWS, open source and Depot's contribution

| Layer | What the evidence supports | What it does not establish |
| --- | --- | --- |
| Underlying compute and durability | The Metal design uses AWS bare-metal EC2, separate NVMe storage instances and S3. [Metal][metal] | An inventory of every physical asset Depot owns, exclusive hardware access or its AWS purchasing terms. |
| Virtualisation | Kyle Galbraith describes Cloud Hypervisor with Depot-specific changes underneath CI. [Interview][podcast] | A hypervisor invented entirely by Depot, or exclusive ownership of upstream technology. |
| Build execution | Depot operates optimised BuildKit builders. Its own docs identify concurrent graph solving and reuse as BuildKit features. [Builders][builds] [Parallelism][parallelism] | That ordinary BuildKit caching, parallelism or deduplication are exclusive Depot inventions. |
| Workflow orchestration | Depot CI translates workflows for Switchyard, which schedules tasks and provisions sandbox execution. [CI architecture][ci] | Full GitHub Actions compatibility or a publicly available standalone Switchyard product. |
| Storage integration | Metal's storage tier replaces EBS/Ceph in that design using NVMe-oF/TCP and host-memory block caching. [Metal][metal] | That every Depot service has the same storage layout. |
| Developer-facing code | Depot publishes its [CLI][cli-repo], [cloud-agent][cloud-agent] and [machine-agent][machine-agent]; these repositories display MIT licences. | That the whole operated platform is open source, or that public architecture establishes legal ownership of every component. |

The Metal launch identifies **CI and Sandboxes** as migrated, with runners and container builds still planned. Current runner and builder overviews continue to describe ephemeral EC2 instances. We did not verify a completed migration of those products. Sub-second startup in the Metal article refers to a microVM boundary, not guaranteed end-to-end job completion. [Metal][metal] [Runners][runners] [Builders][builds]

**Analysis:** The potential advantage is the combined engineering and operation: provisioning, useful cache availability, scheduling, hardware choices, debugging, integration and support. Calling this “just an AWS wrapper” misses the work involved. Calling it an unassailable technical moat also goes beyond the evidence. Competitors and capable customers can use many of the same ingredients.

### How far does the Vercel analogy go?

The analogy works at the business-model level: both package underlying cloud infrastructure around a developer workflow. Vercel says its CDN and deployment platform primarily use AWS. Depot specialises in software delivery and execution; Vercel's platform includes application deployment and serving. Their products overlap in places, so this is not a strict layer diagram or a claim that their architecture is identical. [Vercel infrastructure][vercel] [Depot products][products]

**Interview phrasing:** “I see a similar pattern to Vercel: take cloud primitives and make a particular developer job much better. For Depot, I want to understand which part of that job is the strongest reason to buy today.”

## 2. Why buy it if we can make our own infrastructure faster?

**Analysis:** “Can I do this?” and “Should my team operate this?” are different purchasing questions. A meaningful evaluation respects the competent DIY option.

| Alternative | Why it can be the right choice | What a Depot pilot must demonstrate |
| --- | --- | --- |
| Existing laptop/local workflow | Low volume, quick feedback, minimal coordination and already acceptable cost. | Enough useful improvement to justify remote setup, transfer and a subscription. |
| Existing hosted CI | Familiar workflow, adequate performance and support, little fleet work. | Better end-to-end outcomes after migration costs and any compatibility differences. |
| Tuned self-hosted runners / BuildKit | Existing skills, suitable capacity, requirements needing direct control, or favourable cloud economics. | Performance, reliability or operational savings that persist against this credible baseline. |
| Another managed build/CI/sandbox service | A different service may fit the required workflow, region, controls or economics. | An advantage on the customer's actual criteria; brand positioning is not benchmark evidence. |

A buyer is acquiring **an outcome and an operating relationship**, not just a faster command. The [PlanetScale][planetscale] and [People Data Labs][pdl] accounts describe fleet-maintenance burdens as part of the adoption story. These are useful discovery examples, not a substitute for measuring the prospective customer's workload.

For [#12 — delivery economics](https://github.com/loftwah/depot-educator-lab/issues/12), start with one representative workflow and its existing baseline. Add a tuned DIY comparator when it answers a real objection. Keep two kinds of evidence distinct:

- **Controlled mechanism comparison:** match the workload, architecture, effective resources and observable cache state well enough to isolate the proposed cause. If hardware differs, do not attribute the whole improvement to software.
- **Practical buying comparison:** compare realistic configurations at a stated budget or service target. Different hardware can be legitimate here, but the conclusion is about those configurations, not a controlled causal finding.

Measure queue, setup, execution, artifact transfer and end-to-end feedback; include failed attempts, cancellations, idle capacity, storage and transfer. Track setup/maintenance labour separately, with actual observations or explicit estimates. Repeat across cold, warm and invalidated conditions. An exploratory handful of runs does not establish stable tail latency. Use the existing [measurement contract](MEASUREMENT.md); do not spend on a broad benchmark matrix before one useful comparison is qualified.

## 3. What does a customer pay for?

**Documented pricing snapshot; recheck before estimating a purchase.** The public page shows Developer at **$20/month**, Startup at **$200/month**, and a custom Business tier. It combines plan fees and usage. [Pricing][pricing]

| Meter | Interpretation |
| --- | --- |
| Sandbox compute | CI, Sandboxes and Managed Agents share one included pool, normalised to 2 vCPUs; additional usage is shown at $0.00005/vCPU-second. |
| GitHub runners / container builds | Separate included pools, with rates and multipliers for the selected machine. |
| Storage | Cache, registry and packages share allowances; additional storage is listed at $0.20/GB/month. |
| Other usage | Test results have a usage meter; Registry offers paid Fast CDN transfer alongside free Standard transfer. |

Prices above use the site's `$` notation. Depot documents USD invoicing and Stripe billing; confirm the account's currency and tax treatment. No AUD conversion is made. [Terms, payment section][terms] [Billing API][billing]

Provider subscriptions/model charges remain separate from Managed Agents compute. Waiting, setup, failures and cancellations can still consume compute. Included usage is not automatically a spending cap. Depot Code is currently free during public beta. [Managed Agents][agents] [Sandbox billing][sandboxes] [Code][code]

**Analysis:** Depot revenue, customer savings and raw execution time are different quantities. A faster job can reduce billed duration while making the product more attractive. Revenue can grow through more retained workloads or broader adoption; that does not follow automatically from a speedup. Pricing alone cannot reveal margin, infrastructure discounts, utilisation or support costs.

## 4. How could Depot win?

**Hypothesis for discussion, not an internal scorecard:** win valuable recurring workloads, retain customers by improving their engineering outcomes, expand where another Depot product removes a real bottleneck, and operate the service sustainably.

| Stage | Evidence we would want | Question for the interview |
| --- | --- | --- |
| Reach a relevant audience | People with an identifiable problem and an eligible workload. | Which segment should education prioritise now? |
| First useful success | A customer runs the intended workload and understands the result. | What is the product's actual activation event? |
| Production adoption | The workload enters ordinary use with a clear owner and fallback. | Where do successful trials still fail to become routine use? |
| Retention | The customer continues because the service remains useful. | Which behaviours predict durable value? |
| Expansion | More repositories, teams or complementary products solve additional problems. | Which expansion paths matter commercially? |
| Sustainable economics | Revenue and cost-to-serve support the business while customer value remains attractive. | What can this role reasonably influence or observe? |

Depot's [PostHog case][posthog] describes proactive assistance intended to reduce the customer's bill. We have not inspected that PR or invoice. The lesson for this proposed model is that **wasteful billable time is not a sensible success target**. Useful throughput, customer outcomes and durable adoption are better questions to investigate.

Three routes deserve different education:

1. **Developers trying Depot directly:** a clear explanation, one eligible workload and a first useful result.
2. **Engineering organisations adopting and expanding:** a defensible evaluation, migration/rollback guide, operational evidence and team enablement.
3. **Platforms embedding Depot:** API lifecycle, logs, artifact handoff, cancellation and cost attribution. [Hathora][hathora] supplies a documented example of this route; it does not establish that all agent platforms are customers.

Which route has the greatest revenue potential, best retention or highest strategic priority is **unknown**. Our [customer map](CUSTOMER_MAP.md) separates the user, technical champion and economic buyer so that content is not aimed at an imaginary single “developer customer”.

### Where AI fits

Depot publicly argues that growing code output creates demand for the work after code writing. Nominal's case describes more AI-driven PRs and validation pressure. These support a plausible demand thesis, not a guarantee of revenue growth or proof that all organisations share the same bottleneck. [Company recap][recap] [Nominal][nominal]

For Maestro/App Composer, the useful proposed transfer is methodological: take a real engineering problem, build something, measure it, and leave a reusable explanation. Whether Depot should execute a particular check depends on evidence. Ordinary Cloudflare Workers do not acquire a Docker requirement just because a remote builder exists. The [existing work map](EXISTING_WORK_FIT.md) and [Cloudflare issue #10](https://github.com/loftwah/depot-educator-lab/issues/10) own that qualification.

## 5. How education contributes

The official educator posting explicitly includes **traffic, sign-ups and activation attributed to content**, alongside useful learning, working resources, repeat audience and contributor support. Exact targets and attribution methods remain to be agreed. [Role][job]

**Proposed content brief:** name the audience, business-relevant problem, product entry point, claim to demonstrate, evidence boundary, one useful next action and the signal that would change the recommendation. An interesting technology earns a place when that connection is clear.

| Existing owner | Useful next package | What it would answer |
| --- | --- | --- |
| [#7 — product choice](https://github.com/loftwah/depot-educator-lab/issues/7) | Explain the laptop / existing CI / managed-infrastructure decision with five realistic scenarios. | Can a reader select the appropriate product, including keeping their current setup? |
| [#12 — economics](https://github.com/loftwah/depot-educator-lab/issues/12) | Reproduce one baseline and design an honest Depot/DIY comparison. | What is being purchased beyond a faster demo? |
| [#13 — educator enablement](https://github.com/loftwah/depot-educator-lab/issues/13) | Agree one activation definition and connect a lesson to eligible first success. | How does education contribute to an agreed commercial and learning outcome? |
| [#21 — platform sandbox](https://github.com/loftwah/depot-educator-lab/issues/21) | If selected later, test one bounded embedded execution flow. | Does a platform integration create useful value for its own customers? |

Keep [#1](https://github.com/loftwah/depot-educator-lab/issues/1) and [#2](https://github.com/loftwah/depot-educator-lab/issues/2) as the first proof and human replay. This research adds no competing roadmap or delivery quota. The [measurement guide](MEASUREMENT.md) keeps learner success, product activation, commercial outcomes and production effort separate; a UTM-tagged click does not prove incremental revenue.

## 6. Claims to use carefully

These qualifications address tempting conversational shortcuts. The prior repository already handled many boundaries correctly.

| Shortcut | Defensible treatment |
| --- | --- |
| “Depot owns no physical servers.” | Its published architecture uses AWS. Complete asset ownership was not established. |
| “Depot built its own hypervisor.” | Describe the Cloud Hypervisor foundation and Depot's modifications. [Interview][podcast] |
| “Everything runs on Metal.” | The verified scope and unresolved migration status are stated above. |
| “Agents get 64 CPUs / 256 GB.” | CI documents that maximum; Managed Agents connections currently top out at 16 CPUs / 64 GB. [CI][ci] [Agents][agents] |
| “Depot runs every operating system.” | CI and Sandboxes are Linux; the separate GitHub runner product offers Linux, macOS and Windows. [Runners][runners] |
| “Snapshots resume the machine.” | Sandbox snapshots preserve selected files, not process memory; stopped sandboxes cannot restart. [Sandboxes][sandboxes] |
| “All enterprise controls are included.” | Identify the particular feature, product and plan. [Pricing][pricing] |
| “Code replaces all of GitHub.” | Public beta; review UI/API coverage are still evolving. [Code][code] |
| “The CTO said millions of EC2 launches a day.” | The historical statement is CEO Kyle Galbraith's; API calls and instances are distinct. It is vendor-reported scale. [Original interview][podcast] |
| “Thousands of paying customers; current 100 million builds.” | Depot says thousands of companies; the 100-million-build claim concerns 2025. Neither establishes current paying customer counts. [Careers][careers] [Recap][recap] |
| “PostHog proves everyone gets 55×.” | Preserve the attributed case and its multiple baselines; see the [customer evidence table](CUSTOMER_MAP.md). |
| “We have proved Depot beats DIY.” | No such benchmark has been run in this lab. |

## 7. Unanswered questions that should change our plan

- Which customer segment, product entry point and retained workload matter most now?
- What proportion of the opportunity is direct adoption, account expansion or platform embedding?
- What is the strongest measured advantage over a competent alternative, and where does Depot lose?
- What does activation mean for each product, and which evaluation step loses customers?
- How do reliability, support, security requirements and total cost influence buying decisions relative to speed?
- What commercial data can the educator legitimately use, and what should remain an internal business measure?
- Which product architecture claims need confirmation after their original launch publication?

Ask a few in a real conversation, then update the owning decisions with actual answers. Keep company-private answers in the agreed private location. The public record should contain only material suitable for public sharing.

**Confidence:** **96%** in the sourced capability distinctions and **85%** in the proposed customer/education strategy as a useful discussion framework. These are judgement estimates. Internal priorities, economics and customer-specific performance remain unknown or untested.

[products]: https://depot.dev/products
[metal]: https://depot.dev/blog/announcing-depot-metal
[podcast]: https://www.heavybit.com/library/podcasts/the-kubelist-podcast/ep-51-ci-is-the-new-bottleneck-with-kyle-galbraith
[builds]: https://depot.dev/docs/container-builds/overview
[parallelism]: https://depot.dev/docs/container-builds/build-parallelism
[ci]: https://depot.dev/docs/ci/overview
[runners]: https://depot.dev/docs/github-actions/overview
[sandboxes]: https://depot.dev/docs/sandboxes/overview
[agents]: https://depot.dev/docs/managed-agents/overview
[packages]: https://depot.dev/docs/packages/overview
[code]: https://depot.dev/docs/code/overview
[cli-repo]: https://github.com/depot/cli
[cloud-agent]: https://github.com/depot/cloud-agent
[machine-agent]: https://github.com/depot/machine-agent
[vercel]: https://vercel.com/security
[pricing]: https://depot.dev/pricing
[terms]: https://depot.dev/terms-of-service
[billing]: https://depot.dev/changelog/2026-11-19-billing-spend-api
[planetscale]: https://depot.dev/customers/planetscale
[pdl]: https://depot.dev/customers/people-data-labs
[posthog]: https://depot.dev/customers/posthog
[hathora]: https://depot.dev/customers/hathora
[nominal]: https://depot.dev/customers/nominal
[recap]: https://depot.dev/blog/depot-2025-recap
[careers]: https://depot.dev/careers
[job]: https://jobs.ashbyhq.com/depot/51593744-cd6a-47a2-9365-febefe0e1f70
