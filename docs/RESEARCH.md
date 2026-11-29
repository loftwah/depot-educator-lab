# Research: the company, the role and the bets to test

**TL;DR:** The public role centres on useful technical video, runnable resources and engineer-creators. Dean's thesis is to shorten the path from a written change to trusted evidence. Confirm the audience, first customer action, 30/90-day outcomes, Australia eligibility and format-specific AI rules with Depot. [Employer fit](EMPLOYER_FIT.md) turns the sources into a practical proposal; [Start here](START_HERE.md) is the short review path.

**Independent preparation for Dean Lofts.** These are public-source findings and proposed experiments, not Depot policy, employment confirmation or access to its internal strategy.

Research checkpoint: **2026/11/29 16:08 AEDT (Australia/Melbourne) / 2026/11/29 05:08 UTC**. Source publication dates below are dates reported by the publisher; where a time zone was not supplied, no UTC conversion is inferred. Confidence percentages are research judgements, not statistical probabilities.

## What is stated, what is a bet, and what remains unknown

| Classification | Finding | Confidence | Evidence and consequence |
| --- | --- | --- | --- |
| Stated | The Senior Developer Educator role sits in Marketing, reports to the Editorial Director, and includes end-to-end video production, support for engineer-creators, written material and runnable examples. | 99% | [Official job listing][job]. Prepare a working lesson and an engineer handoff, not just a channel concept. |
| Stated | The advertised regions are the US, Canada, UK and EU. Australia is not listed. | 99% | [Job listing][job] and [careers][careers]. Ask about Australian hiring arrangements before assuming eligibility. |
| Stated | Depot describes a distributed team, work-life balance, self-direction, ownership and decisions informed by customers and data. | 98% | [Careers][careers]. Demonstrate a concise written handoff and evidence-led trade-off. |
| Stated | Depot offers several delivery primitives and explicitly permits starting with one bottleneck. | 98% | [Product positioning][home]. A full migration is not the default first lesson. |
| Stated | Working-tree CI submits local changes to Depot; it is not local execution of the Depot service. | 99% | [CI reference][cli]. Preserve this distinction in voice, captions and receipts. |
| Plausible bet | Education can win the time between code written and evidence trusted. | 90% | Dean's hypothesis aligns with Kyle's [CI thesis][ci-thesis]; customer priority and commercial targets remain unconfirmed. |
| Plausible bet | A replayable, bounded first task can reduce evaluation friction better than a broad product tour. | 85% | Proposed editorial experiment. Check independent completion and repeat use; do not treat views as proof of adoption. |
| Unknown | Priority segment, first successful customer action, 30/90-day targets and technical approval owner. | — | Ask Depot directly. Public pages cannot establish these internal decisions. |
| Unknown | Permission to use personal projects, employer brand, generated media or Depot-funded accounts. | — | Resolve applicable written approval before use. No approval is implied by this lab. |

The listing describes success across useful lessons, working resources, repeat audience, growth and supported contributors. Those are **categories**, not a numerical quota. Dean should propose a baseline and ask which outcome Depot values first. [Source: listing][job]

## Product map: choose the seam the lesson needs

| Product | What the public material supports | First proof candidate | Boundary to make visible |
| --- | --- | --- | --- |
| GitHub Actions runners | Depot supplies compute while the GitHub workflow remains in place. [Product][runners] | One representative job with the runner changed and rollback preserved. | A runner change is not a change to Depot CI orchestration. |
| Container Builds | Remote BuildKit, persistent layer caching and native x86/Arm builds. [Product][builds] | Cold, warm and invalidated builds with matching inputs and artifact checks. | Hardware, cache and network effects must be recorded separately. |
| Depot CI | Its own workflow engine supports GitHub Actions workflows with documented differences. [Overview][ci-overview] | One scoped job against an uncommitted patch, failure then smallest fix. | Compatibility and checkout behaviour are prerequisites. |
| Managed Agents | Connect supported provider accounts to Depot-managed compute. [Launch][agents-launch] | A scoped synthetic task using a supported provider, with cleanup and a receipt. | Discover current providers, plan and access; do not infer entitlement. |
| Sandboxes | Programmatic isolated compute for custom workflows. [Launch][agents-launch] | One disposable environment with output retrieval and teardown. | A sandbox does not itself authorise repository, tool or release access. |
| Code / Cache / Registry | Source hosting, reusable build outputs and image delivery appear in the product family. [Product directory][home] | Add only the primitive needed by the chosen lesson. | Do not turn the opening example into an infrastructure migration. |

## Current details that materially change the work

- **CLI evidence:** the official release index lists `v2.103.33`; it adds container-build resource metrics. `v2.103.31` adds recorded CI attempt step timings. Pin the actual installed version in a run receipt and verify the command's output before using either in a chart. These releases are research evidence, not proof that this account can run them. [Releases][releases]
- **Retired paths:** the changelog records retirement of `depot claude` and of the `depot-macos-14` runner label. Do not reuse those paths from an old tutorial. The former routes users towards Managed Agents; the latter needs a supported macOS label. [Changelog][changelog]
- **Shared MCP:** Rob's launch describes provider-connection configuration, short-lived sandbox identity and an MCP proxy. This is a source for a permissions lesson; revocation and access boundaries still need an authorised test in the actual configuration. [MCP launch][mcp-launch]
- **Cost visibility:** the changelog exposes spend/contract data through billing APIs with particular token and account requirements. Record missing billing data as unknown; do not substitute a headline list price for an actual invoice. [Changelog][changelog]

The [intel seed](intel/seed.jsonl) records source, date precision, impact and next test. It is an input to the existing watch, **not a new scheduled watch**. Dedupe by canonical URL plus release/version or claim revision. Recheck a source before recording or publishing a tutorial that depends on it.

## Learn from public work, then ask focused questions

Roles were checked against the current [team page][team]. Older author pages may retain earlier titles. This is a learning map, not a ranking of employee value or a claim about anyone's private views.

| Person or team | Public work to study | Practical learning task | Interview question |
| --- | --- | --- | --- |
| Andrea Anderson, Editorial Director | [Technical writing at startups][editorial]; [Working Theory hackathon piece][hackathon] | Read for audience problem, human judgement and the smallest useful handoff. Draft a one-page brief before choosing effects. | What makes a video meet your editorial bar, and which AI uses are acceptable for each format? |
| Kyle Galbraith, Founder/CEO | [CI is changing][ci-thesis]; [Reducing the cost of CI][costs] | Connect one wait or cost to a measurable workflow change; retain a no-win result. | Which customer action should education make easier first? |
| Jacob Gillespie, Founder/CTO | [Depot Metal][metal] | Separate the compute/storage mechanism from the measured outcome and its conditions. | What infrastructure claim can we substantiate in one simple demo, and what must we qualify? |
| Luna, Software Engineer | [Project Standards][luna]; [CLI release contributions][releases] | Use explicit profiles, focused changes and runnable evidence; keep the existing project stack. | What is the minimum useful proof a reviewer needs before accepting a tooling change? |
| Rob Stolarz, Staff Software Engineer | [Managed Agents/Sandboxes][agents-launch]; [shared MCP][mcp-launch] | Explain who owns the agent, who provides compute, and which permission permits each action. | Which provider path is ready for a low-friction beginner lesson today? |
| Support / Solutions | [Team roles][team] and the collaboration model in [Andrea's writing][editorial] | Request an approved, synthetic version of a recurring question and its attempted fixes. | Where does a trial stall, and what evidence gets the customer unstuck? |

**Editorial tension to resolve:** Andrea's published article says Depot blog posts are written by humans and discusses AI suggestions after human drafting. The current role invites considered AI use in production. Dean's independent AI-assisted lab and preproduction drafts are not approved company copy. Ask for format-specific guidance; preserve human authorship of the argument, real proof and accountable final review. [Editorial article][editorial] [Role][job]

## Study real releases and customer cases without borrowing their results

| Example | What to study | What the lab should test |
| --- | --- | --- |
| [Managed Agents/Sandboxes launch][agents-launch] | Two products explained through different user jobs. | Can a viewer choose a provider connection or custom SDK path without confusing them? |
| [Depot Metal][metal] | Explain the layer that changed and which workloads inherit it. | Can the viewer distinguish provisioning, execution and storage effects? |
| [PostHog case][posthog] | A specific developer pain, customer voice and multiple workload measurements. | Cite the precise section and conditions; never turn a case-specific multiplier into a promise. |
| [PlanetScale case][planetscale] | Operational toil and queue contention alongside runtime. | Include engineer effort and queue time, not only the execution chart. |
| [CI cost article][costs] | An optimisation lesson can recommend less compute and still be useful. | Compare total attempt spend per successful outcome, retaining failures. |

## Brand reference, not a licence grant

Use [Depot's official brand assets][brand] as the reference. The page gives the spelling **Depot** in prose, lowercase `depot` for the CLI, colours `#EAECF0`, `#080808`, `#A033FF`, `#00AAFF`, and spacing guidance. This independent lab does not redistribute its kit, create a logo lockup or imply official endorsement. Rights for fonts, motion assets, commercial reuse and co-branding require verification for the intended release. Study the [official blog][blog] for hierarchy, diagrams and evidence placement; do not copy its layouts wholesale.

## Questions that can change the plan

1. Which **first successful customer action** matters most, and which audience is the priority?
2. What would you call a successful **30 days and 90 days**? What should be deliberately left out?
3. Who owns **editorial approval**, technical claims and final publication? Who resolves a disagreement?
4. Can this role be based in Australia? What employment arrangement, meetings and overlap are required?
5. What demo accounts, budget, synthetic data and AI tooling can be approved?
6. Where does contributor production currently get stuck, and how much engineer time is reasonable?
7. Which analytics are available, and what can be attributed to content without overstating causality?

No contact has been made by creating this research. Dean's SchoolStatus experience is his stated background; the proposed async routine must still be agreed with Depot.

**Call to action:** use the [priority question shortlist](QUESTIONS_FOR_DEPOT.md), record actual answers and owners in the [blank working agreement](../templates/working-agreement.md), and choose the first lesson from those decisions. Refresh the relevant official source before recording a product-specific claim.

[job]: https://jobs.ashbyhq.com/depot/51593744-cd6a-47a2-9365-febefe0e1f70
[careers]: https://depot.dev/careers
[home]: https://depot.dev/
[cli]: https://depot.dev/docs/cli/reference/depot-ci
[ci-thesis]: https://depot.dev/blog/ci-is-changing
[runners]: https://depot.dev/products/github-actions
[builds]: https://depot.dev/products/container-builds
[ci-overview]: https://depot.dev/docs/ci/overview
[agents-launch]: https://depot.dev/blog/now-available-managed-agents-and-depot-sandboxes
[releases]: https://github.com/depot/cli/releases
[changelog]: https://depot.dev/changelog
[mcp-launch]: https://depot.dev/blog/mcp-in-managed-agents
[team]: https://depot.dev/about
[editorial]: https://depot.dev/blog/what-technical-writers-do-at-startups
[hackathon]: https://newsletter.depot.dev/p/4-tips-for-your-next-hackathon
[costs]: https://depot.dev/blog/reducing-the-cost-of-ci
[metal]: https://depot.dev/blog/announcing-depot-metal
[luna]: https://github.com/ImLunaHey/project-standards
[posthog]: https://depot.dev/customers/posthog
[planetscale]: https://depot.dev/customers/planetscale
[brand]: https://depot.dev/about/brand-assets
[blog]: https://depot.dev/blog
