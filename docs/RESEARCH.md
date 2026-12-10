> **Historical vendor research, not current brand/role plan (2026/12/10 AEDT UTC+11 / 2026/12/10 UTC).** The dated Depot company/job/customer/competitor analysis below remains source evidence about Depot, including uncertainties, original dates and vendor details. It is **not** the current agenda: first-party work now serves Maestro DevRel, developer entertainment, product education and independent marketing. For active work consult [Maestro programme](MAESTRO_PROGRAMME.md), [creative direction](SOFTWARE_ENTERTAINMENT.md), and [roadmap](ROADMAP.md); don't copy old role interview deliverables into Maestro without a new audience/use-case decision.

# Research: the company, the role and the bets to test

**TL;DR:** The public role centres on useful technical video, runnable resources and engineer-creators. Dean's thesis is to shorten the path from a written change to trusted evidence. Confirm the audience, first customer action, 30/90-day outcomes, Australia eligibility and format-specific AI rules with Depot. [Employer fit](EMPLOYER_FIT.md) turns the sources into a practical proposal; [Start here](START_HERE.md) is the short review path.

**Independent preparation for Dean Lofts.** These are public-source findings and proposed experiments, not Depot policy, employment confirmation or access to its internal strategy.

**Business and product refresh: 2026/12/04 02:11 AEDT (Australia/Melbourne) / 2026/12/03 15:11 UTC.** Start with [how Depot works, who buys, and how it wins](BUSINESS_STRATEGY.md) for the architecture/ownership distinction, Vercel analogy, pricing, competent DIY comparison, strategic hypotheses and corrections to conversational shortcuts. [Sources reviewed](intel/business-sources.json) · [customer evidence](CUSTOMER_MAP.md) · [agent continuation](AGENT_RESEARCH_HANDOFF.md).

Original editorial, people, brand and CLI research checkpoint: **2026/11/29 16:08 AEDT (Australia/Melbourne) / 2026/11/29 05:08 UTC**; those sections retain their original observation unless explicitly refreshed below. Source publication dates are dates reported by the publisher; where a time zone was not supplied, no UTC conversion is inferred. Confidence percentages are research judgements, not statistical probabilities.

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

The refreshed listing explicitly includes **traffic, sign-ups and activation attributed to content**, alongside learning, working resources, repeat audience and contributor support. Exact targets remain unknown. Agree the event and baseline before proposing a numerical quota. [Source: listing][job]

## Product map: choose the seam the lesson needs

| Product | What the public material supports | First proof candidate | Boundary to make visible |
| --- | --- | --- | --- |
| GitHub Actions runners | GitHub orchestrates; Depot runs jobs on managed compute. [Overview][runner-docs] | One eligible job with a reversible runner change. | Organisation-owned repositories only; Linux/macOS/Windows options belong to this product. |
| Container Builds | Remote optimised BuildKit, persistent layer cache and native x86/Arm. [Overview][build-docs] | Cold, warm and invalidated inputs with artifact checks. | Current docs describe ephemeral EC2; do not assume Metal's architecture applies. |
| Depot CI | Depot orchestration with GitHub Actions syntax and documented compatibility differences. [Overview][ci-overview] | One scoped remote job against an uncommitted patch. | Personal and organisation repositories; Linux only. “Local run” means local submission to remote compute. |
| Managed Agents | Provider connections managed on Depot compute. [Overview][agent-docs] | A bounded task with output and cleanup evidence. | Model/provider charges are separate; supported connection sizes and requirements differ from the SDK. |
| Sandboxes | Linux microVM execution controlled through an SDK. [Overview][sandbox-docs] | Create, run, retrieve output and stop. | File snapshots do not preserve running processes; stopped sandboxes cannot restart. |
| Cache | Build-artifact reuse through supported tools across local/CI environments. [Overview][cache-docs] | Show a correct cache hit and intentional invalidation. | A remote cache is not automatically remote execution. |
| Registry | OCI image/artifact storage and pull-through image caching. [Overview][registry-docs] | Retrieve and promote a known artifact. | Standard and Fast CDN transfer have different costs. |
| Packages | Private publishing, upstream dependency caches and virtual repositories. [Overview][package-docs] | Choose the relevant package format and demonstrate a scoped install. | Advisory coverage is limited to specified upstream ecosystems; blocking is not enabled by default. |
| Code | Git hosting and GitHub mirrors. [Overview][code-docs] | Demonstrate one Git/CI path. | Public beta, currently free; no claim of complete GitHub feature parity. |
| Managed | Depot-operated build/cache infrastructure in the customer's AWS account. [Overview][managed-docs] | Draw control-plane, data-plane, account and billing boundaries. | Business offering; runner support is explicit in [runner docs][runner-docs]. Confirm other product coverage rather than assuming the entire suite. |

This map was refreshed at the business/product checkpoint above. It documents offerings, not successful integrations in this lab. The relevant source and plan must be checked again before a demonstration.

## Current details that materially change the work

- **New in this refresh:** Packages was announced on publisher date **2026/12/01**; macOS GitHub runners gained Tailscale support on publisher date **2026/11/30**. These are date-only source labels, with no source timezone specified. Add Packages to #7's chooser; consider the networking change only for a relevant native-runner lesson. [Packages release][packages-release] [macOS networking][macos-tailscale]
- **Architecture and commercial boundaries:** use [BUSINESS_STRATEGY.md](BUSINESS_STRATEGY.md) for Metal's verified scope, open-source foundations, shared billing pools, customer-case caveats and unknown internal strategy. The current repo does not contain a comparative Depot performance result.
- **Historical CLI observation:** at the original checkpoint, the official release index listed `v2.103.33` with container-build resource metrics; `v2.103.31` added recorded CI attempt step timings. This refresh does not reassert either as the latest version. Pin the actual installed version in a run receipt and verify output before using either in a chart. [Releases][releases]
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
[runner-docs]: https://depot.dev/docs/github-actions/overview
[build-docs]: https://depot.dev/docs/container-builds/overview
[agent-docs]: https://depot.dev/docs/managed-agents/overview
[sandbox-docs]: https://depot.dev/docs/sandboxes/overview
[cache-docs]: https://depot.dev/docs/cache/overview
[registry-docs]: https://depot.dev/docs/registry/overview
[package-docs]: https://depot.dev/docs/packages/overview
[code-docs]: https://depot.dev/docs/code/overview
[managed-docs]: https://depot.dev/docs/managed/overview
[packages-release]: https://depot.dev/changelog/2026-12-01-depot-packages
[macos-tailscale]: https://depot.dev/changelog/2026-11-30-macos-tailscale-integration
