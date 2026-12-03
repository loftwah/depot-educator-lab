# Start here — Dean Lofts × developer education

**TL;DR:** I want to help developers and agents get evidence they can trust before they ship. My approach combines engaging technical video, a working example, honest limits and a useful next action. This lab shows the work I have made, a runnable proof, and how I would approach the Senior Developer Educator role at Depot.

**Dean Lofts — Melbourne, Australia. Australia is not listed among the advertised hiring regions; eligibility and working overlap need confirmation.**

This is my **independent interview and creative lab**. It is public so you can review it without an invitation. It is not an official Depot programme or an employment announcement. First-person interview drafts are AI-assisted preparation for me to review, not a transcript of an interview or a representation of Depot's answers.

## Choose where to start

- **New to CI or short on time.** The films show why getting a check back sooner helps a developer fix a change. [Watch Part One](https://composer.loftwah.com/articles/depot-agent-feedback-loop#part-one).
- **Here to try it.** Run a small local pass–fail–pass test with Python 3.11+ and Git, then inspect the receipt. [Run the lab proof](P0_PROOF.md#non-agent-quickstart).
- **Reviewing the proposal.** See what a finished lesson includes and how the work would fit into a team. [Educational package](EDUCATIONAL_PACKAGE.md) · [How I would work with the team](EDUCATOR_STUDIO.md#my-work-operating-system).
- **Understanding the business.** Read [what Depot operates, who buys and how it could win](BUSINESS_STRATEGY.md). The key interview question is which useful customer workload education should help people adopt first; internal priorities remain open.
- **Evaluating Depot with Maestro:** start with [trial evidence, project boundaries and production topics](DEPOT_AND_MAESTRO.md).
- **Choosing a product:** work through the [five field-guide scenarios](PRODUCT_FIELD_GUIDE.md#five-scenarios-to-try) or inspect the [pinned Composer build comparison](COMPOSER_BUILD_COMPARISON.md).

## Prompts to copy

Open the prompt you need and use GitHub’s copy control on the code block.

<details>
<summary>Ask a coding agent to replay the local proof</summary>

```text
Replay the local working-tree proof in https://github.com/loftwah/depot-educator-lab. Read AGENTS.md and docs/P0_PROOF.md. Use a clean disposable checkout, confirm Python 3.11+ and Git, then run python3 scripts/proof.py run. Verify the receipt at the printed path with python3 scripts/proof.py verify.

Report the three exit codes, the named failing assertion and whether the receipt verified. Describe this as a local synthetic replay. Use local commands, with changes confined to the disposable checkout and its fixture. Leave remote Depot, credentials and publication untouched.
```

</details>

<details>
<summary>Ask a reading assistant to prepare interview questions</summary>

```text
Read https://github.com/loftwah/depot-educator-lab/blob/main/docs/START_HERE.md and https://github.com/loftwah/depot-educator-lab/blob/main/docs/EDUCATIONAL_PACKAGE.md. Give me a short plain-English summary, one piece of work I can inspect, one claim that still needs evidence and one question I could ask about the first lesson. Link each source you relied on. Keep completed work, proposals and unknowns distinct. This is a reading task.
```

</details>

## What I would bring

For the researched business update and a concrete follow-on task, use the [Depot agent handoff](AGENT_RESEARCH_HANDOFF.md). It points to the current sources and existing issue owners without making a new programme.

My experience is primarily hands-on engineering. Music production gives me instincts for sound and pacing, and my social-media experience informs how I package a useful idea. The two Depot films were my first two videos in this particular style. I bring engineering judgement to choosing and reproducing a problem, and I am developing my presenting, interviewing and technical-video craft. My creative shorthand is **Fireship pace × Monstercat craft × real developer infrastructure**: a strong opening, intentional sound and editing, and a real person showing a real result. This is my proposed direction, not a claim about Depot's preferred creators or a prompt to imitate an artist.

The lesson should help someone do something. A short leads to a working example, explains its limits and offers one next step. The engineer-creator model is simple: an engineer supplies the problem, rough take and commit; I own the production outcome and make review easy. Approved tools and collaborators can handle repeatable production steps. The [package definition](EDUCATIONAL_PACKAGE.md) gives the deliverables, estimates, review criteria and editable checklist.

My existing projects provide real material to teach from: App Composer's review and delivery workflows, Media Studio's export provenance, Prints' native and agent boundaries, and Foilbury's application checks. [How the existing work fits](EXISTING_WORK_FIT.md) connects those examples to Depot and their current GitHub owners. The first proposal is one scoped check, with the applications' Cloudflare or native runtime and release decisions kept explicit.

I also want to develop the best version of the feedback, evidence and sharing workflow I have explored with App Composer, built for Depot's mission and ownership. That could connect video, articles, social graphics, searchable examples, media, decisions and measurement. I would start by producing useful work and then build the parts that repeatedly save time. [The proposed educator studio](EDUCATOR_STUDIO.md) explains that ambition and its first useful slice.

## The evidence boundary

| Available now | Still to establish |
| --- | --- |
| Two existing films and an authoritative portfolio index. | Their fit against Depot's editorial and production bar; no invented engagement or customer result. |
| A runnable local fixture with pass–fail–pass evidence on Linux and macOS Arm. | The new 60–90-second uncut human proof and an independent human replay. |
| A manually triggered Depot CI workflow and [verified remote trial runs](../evidence/depot-trial-20261204.json). | Repeated workload and cost comparisons. |
| Editable briefs, decisions, manifests, standards and review commands. | A demonstrated team cadence, contributor experience and measured activation/repeat use. |

Part One's fixture is local; official Depot footage is separate. Part Two contains real Composer Share footage and an illustrative PostHog/T3 Code-to-Cloudflare rollout. These do not establish a personal remote Depot run, a customer outcome or a universal speedup. [Full preparation status](PREP_STATUS.md)

## How I like to work

I like clear outcomes, direct feedback and room to choose how to deliver. I would want an agreed first audience, a concrete customer action, a quality bar, review owners and measurable goals. A short weekly review would make progress and changing priorities visible, so a performance conversation does not contain feedback I should have heard weeks earlier.

I have worked with a US team at SchoolStatus from Australia. Written handoffs and useful scheduled overlap suit me. I am a full-time single parent, and remote work makes that sustainable. I can attend in person when practical with notice. I propose written handoffs and planned Melbourne morning or evening overlap, with shifted hours when needed. Team locations, required meetings and travel are open questions. [Working agreement](WORKING_AGREEMENT.md) · [Official role](https://jobs.ashbyhq.com/depot/51593744-cd6a-47a2-9365-febefe0e1f70)

Hybrid real and AI-assisted production is part of the approach I want to discuss. Real face, voice and terminal footage carry the proof. I would agree acceptable uses, sources and human review by format. I would also prefer an isolated demo organisation and ordinary customer permissions, with engineers handling account-scoped preview flags where appropriate, instead of broad production access. [Access and security proposal](ACCESS_AND_SECURITY.md)

I have shared this Start Here link and invited feedback. I raised the Melbourne eligibility question directly. The plan remains open for discussion, with private interview feedback handled in the agreed working location.

## Choose the next conversation

1. **Which first successful customer action matters most, and for whom?**
2. **What would make you call the first 30 and 90 days successful?**
3. **Who owns editorial, technical and publishing decisions, and what autonomy comes with the role?**
4. **Can we make the Australia-based working arrangement and hybrid production approach work?**

**Call to action for Depot:** pick one real developer problem and the evidence you would want a viewer to leave with. I can walk through how I would turn it into a useful lesson, a working example and a measurable next step.

**Call to action for me:** finish the uncut P0 recording and independent human replay, practise the interview answers, and bring the unanswered questions into the conversation. A larger platform plan should not displace that work.

## Supporting material

| Topic | Read |
| --- | --- |
| What the public role and work suggest | [Employer fit](EMPLOYER_FIT.md) · [Research](RESEARCH.md) |
| What Depot operates, who buys and how it could win | [Business and architecture](BUSINESS_STRATEGY.md) · [Customer map](CUSTOMER_MAP.md) |
| How the existing portfolio fits the role and products | [Existing work map](EXISTING_WORK_FIT.md) · [Source transfer audit](TRANSFER_AUDIT.md) |
| Questions and answer practice | [Questions for Depot](QUESTIONS_FOR_DEPOT.md) · [Mock interview](MOCK_INTERVIEW.md) · [A/B/C decisions](INTERVIEW_DECISIONS.md) |
| Expectations, schedule and decision rights | [Working agreement](WORKING_AGREEMENT.md) |
| Planning and milestones | [Success horizons](SUCCESS_HORIZONS.md) · [30/60/90 roadmap](ROADMAP.md) |
| Public sources and how to use Sherlock | [Depot knowledge guide](DEPOT_ORACLE.md) |
| Permissions, keys, feature flags and AI boundaries | [Access and security](ACCESS_AND_SECURITY.md) |
| What I would deliver and how you would work with me | [Complete educational package](EDUCATIONAL_PACKAGE.md) · [My work operating system](EDUCATOR_STUDIO.md#my-work-operating-system) |
| Studio, SEO, social, media and Decisions/API/MCP proposal | [Educator studio](EDUCATOR_STUDIO.md) · [System contract](SYSTEM.md) |
| Creative experiment after the proof | [BEFORE THE MERGE](ALBUM.md) · [CACHE MISS brief](../briefs/cache-miss.md) |
| What is complete and what comes next | [Preparation status](PREP_STATUS.md) · [Three active work definitions](NEXT_WORK.md) |

Confidence: **95%** that this is a useful interview structure; alignment with Depot's priorities and constraints is still to be discussed. This is planning judgement, not a forecast of an offer.
