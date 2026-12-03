# Depot Educator Lab

Dean Lofts's **independent, public-shareable interview and creative lab**. This is a proposal and working example, not Depot's official programme, an employment announcement or a claim that Dean has been hired.

## TL;DR — reviewing this for Depot?

**[Start here: the work, the proof and the proposed role](docs/START_HERE.md).** Watch the existing films, inspect a runnable example, then discuss the audience, useful customer action and what success would look like. The lab proof works locally and on the Depot trial. The human recording and independent human replay remain pending.

- **Watch:** [the authoritative two-film index](https://composer.loftwah.com/articles/depot-agent-feedback-loop), with [portfolio limits](docs/PORTFOLIO.md).
- **Try:** [the local proof](docs/P0_PROOF.md), with a direct command path and retained failure/fix evidence.
- **Discuss:** [success from week one to five years](docs/SUCCESS_HORIZONS.md), [the 30/60/90 plan](docs/ROADMAP.md) and [working expectations](docs/WORKING_AGREEMENT.md).
- **Understand the business:** [what Depot operates, who buys and how it could win](docs/BUSINESS_STRATEGY.md), with [customer evidence](docs/CUSTOMER_MAP.md) and a [copyable agent continuation](docs/AGENT_RESEARCH_HANDOFF.md).
- **Use Depot with Maestro:** read the [trial, provider choices, costs and video guide](docs/DEPOT_AND_MAESTRO.md).
- **Choose a product:** use the [field guide and five scenarios](docs/PRODUCT_FIELD_GUIDE.md), then inspect the [reproducible App Composer build comparison](docs/COMPOSER_BUILD_COMPARISON.md).
- **Learn from real release work:** see [customer workload lessons](docs/CUSTOMER_WORKLOADS.md) and the [Media Studio release check](docs/MEDIA_STUDIO_RELEASE_CHECK.md), where the fastest tested option stayed local.

**Suggested next action:** choose one developer problem and the first successful action the lesson should enable. The longer documents support that conversation; there is no need to read the entire lab first.

The starter includes a runnable local failure-and-fix demonstration, retained evidence, editable review records, researched interview preparation and a focused creative plan. It uses synthetic data and public sources. A licence has not been selected: public visibility alone does not make the code or media open source. See [RIGHTS.md](RIGHTS.md).

## The vision

**As Senior Developer Educator, make Depot the easiest place for developers and agents to get evidence they can trust before they ship.**

The show is **Fireship pace × Monstercat craft × real developer infrastructure**. Use real face, voice and terminal for the proof; AI can assist with drafts, alternate cuts, captions, diagrams and approved pickups. A short should lead to a working example, clear limits and an actionable next step. The work should still be useful to someone who chooses a different tool.

Run an engineer-creator programme: the engineer brings the problem, rough take and commit; Dean owns production. The longer-term ambition is a company-owned evolution of Composer's feedback, evidence and share pattern for Depot: connected examples, media, SEO, social graphics, decisions, distribution and measurement. Begin with one lesson and a manifest; build the useful admin/API/MCP capabilities against observed production needs. [Educator studio proposal](docs/EDUCATOR_STUDIO.md)

Dean's background is primarily hands-on engineering, alongside music production and social media. The two portfolio films were his first in this style. He has worked with a US team at SchoolStatus from Australia. Melbourne hiring eligibility and useful working overlap need confirmation. [Start here](docs/START_HERE.md)

App Composer, Media Studio, Prints and Foilbury supply real teaching problems and review practices. [Existing work → Depot](docs/EXISTING_WORK_FIT.md) maps the source evidence, owning issues and first small experiment while preserving each project's purpose and ownership.

## Run the local proof

Requirements: **Python 3.11+, Git and system IANA timezone data for `Australia/Melbourne`**. `make` is optional. No Python or Node dependency installation is required. The automated fixture has been exercised on Linux and macOS Arm. Windows and an independent human replay remain pending.

```sh
git clone https://github.com/loftwah/depot-educator-lab.git
cd depot-educator-lab
make check
make proof
make verify-receipt
```

`make check` runs the behaviour checks, validates the draft manifest and confirms the blind-review template is still pending. `make proof` runs a real **pass → fail → pass** sequence in an isolated temporary Git fixture, saves the logs and input hashes, and verifies the new receipt. It prints the output location under `.lab-runs/`.

`make verify-receipt` verifies the retained [starter receipt](evidence/local-starter/receipt.json). To recheck a new run, use `make verify-receipt RECEIPT=path/to/receipt.json`, replacing the path with the one printed by `make proof`. Existing proof directories are never silently overwritten.

### Python alternatives

From the repository directory:

```sh
python3 -B -m unittest discover -s tests -v
python3 scripts/manifest.py validate templates/episode-manifest.json
python3 scripts/blind_review.py templates/blind-review.json
python3 scripts/proof.py run
python3 scripts/proof.py verify evidence/local-starter/receipt.json
```

For the single job, run `python3 scripts/proof.py job` or `make job`. For an interactive uncommitted regression and repair, follow [P0_PROOF.md](docs/P0_PROOF.md) in a disposable checkout. No agent, Depot account, paid execution or remote call is required for the local fixture.

### What the fixture teaches

A job is queued at `0`, starts at `8` and finishes at `20`. **Elapsed time is 20; execution time is 12.** The deliberate regression returns execution time where elapsed time is required. The unchanged assertion catches the error, and restoring one line makes the same test pass. These are synthetic timeline inputs, not timings from a Depot benchmark.

## What is actually verified

| Item | Current evidence | Limit |
| --- | --- | --- |
| Local working-tree proof | [Actual starter receipt and retained logs](evidence/local-starter/receipt.json); repeatable fail–fix commands. | Synthetic correctness proof, not provider performance or signed attestation. |
| Separate-agent reproduction | A second agent reproduced the local automated and manual paths in a fresh local clone of the copied fixture. | Same Linux machine; not an independent human or cross-platform result. |
| Depot CI path | [Manual workflow](.depot/workflows/proof.yml), scoped to job `proof`, with documented run instructions. | [Trial receipt](evidence/depot-trial-20261204.json) records the remote fail and repair. The workflow has a manual trigger. |
| 60–90-second uncut film | Capture plan and acceptance criteria in [P0_PROOF.md](docs/P0_PROOF.md). | **Pending.** No recorded human proof segment is claimed. |
| Independent human replay | [Editable replay report](templates/replay-report.md). | **Pending.** Human comprehension and setup friction have not been measured. |
| Editorial/readiness checks | Working local manifest validator; draft templates remain blocked for publication. | Checks cannot authenticate an owner, establish rights, verify a claim or publish anything. |
| CACHE MISS prototype | Brief, two-treatment plan, human-listen rubric and export requirements. | **No generation, scores, winning treatment or paid usage.** |

The blank episode is expected to fail readiness:

```sh
python3 scripts/manifest.py ready templates/episode-manifest.json
```

Exit **1** is the correct result while evidence, media, rights and approvals are incomplete. Do not fabricate values to make the command green. `make blind-review` reports a pending review until real eligible human scores exist; it does not invent a winner.

## Read and use the lab

| Need | Start here |
| --- | --- |
| A short page to send an interviewer | [START_HERE.md](docs/START_HERE.md) |
| What the role says and what is a creative hypothesis | [EMPLOYER_FIT.md](docs/EMPLOYER_FIT.md) |
| How existing projects and experience fit, with owning issues | [EXISTING_WORK_FIT.md](docs/EXISTING_WORK_FIT.md) |
| What preparation is complete and what still needs evidence | [PREP_STATUS.md](docs/PREP_STATUS.md) |
| Fifteen mock interview rounds, with draft answers inline | [MOCK_INTERVIEW.md](docs/MOCK_INTERVIEW.md) |
| The eight priority questions and follow-ups | [QUESTIONS_FOR_DEPOT.md](docs/QUESTIONS_FOR_DEPOT.md) |
| Measurable expectations, wishlist and Melbourne/UTC schedules | [WORKING_AGREEMENT.md](docs/WORKING_AGREEMENT.md) |
| Product access, keys, account flags, AI and publishing authority | [ACCESS_AND_SECURITY.md](docs/ACCESS_AND_SECURITY.md) |
| The Depot-native content, media, social and decisions ambition | [EDUCATOR_STUDIO.md](docs/EDUCATOR_STUDIO.md) |
| The next few real work items | [NEXT_WORK.md](docs/NEXT_WORK.md) |
| P0 commands, capture and proof acceptance | [P0_PROOF.md](docs/P0_PROOF.md) |
| Proposed 30/60/90 plan | [ROADMAP.md](docs/ROADMAP.md) |
| Success from the first week to five years | [SUCCESS_HORIZONS.md](docs/SUCCESS_HORIZONS.md) |
| Official knowledge sources, Sherlock and query playbook | [DEPOT_ORACLE.md](docs/DEPOT_ORACLE.md) |
| Stated facts, plausible bets, unknowns and source links | [RESEARCH.md](docs/RESEARCH.md) · [intel ledger](docs/intel/seed.jsonl) |
| Architecture, DIY alternatives, business model and strategy questions | [BUSINESS_STRATEGY.md](docs/BUSINESS_STRATEGY.md) · [reviewed source manifest](docs/intel/business-sources.json) |
| Existing two films and their evidence boundaries | [PORTFOLIO.md](docs/PORTFOLIO.md) |
| Customer pain, objections, proof and pitches | [CUSTOMER_MAP.md](docs/CUSTOMER_MAP.md) |
| A/B/C practice with recommendations and natural answers | [INTERVIEW_DECISIONS.md](docs/INTERVIEW_DECISIONS.md) |
| What warrants transfer from the existing projects | [TRANSFER_AUDIT.md](docs/TRANSFER_AUDIT.md) |
| Exact revision, feedback, owner decision and future service contract | [SYSTEM.md](docs/SYSTEM.md) |
| Technical, lesson and production measurement | [MEASUREMENT.md](docs/MEASUREMENT.md) |
| BEFORE THE MERGE sequence and CACHE MISS direction | [ALBUM.md](docs/ALBUM.md) |
| Official Suno discovery, rights and spending gates | [SUNO_WORKFLOW.md](docs/SUNO_WORKFLOW.md) |
| Blind listening and edit comparison | [BLIND_REVIEW.md](docs/BLIND_REVIEW.md) |
| Bounded prompt for the App Composer agent | [APP_COMPOSER_HANDOFF.md](docs/APP_COMPOSER_HANDOFF.md) |
| Continue the researched Depot education work | [AGENT_RESEARCH_HANDOFF.md](docs/AGENT_RESEARCH_HANDOFF.md) |
| Starter provenance, verification and reuse boundaries | [PROVENANCE.md](docs/PROVENANCE.md) · [RIGHTS.md](RIGHTS.md) |
| Working rules and actual-stack profiles | [AGENTS.md](AGENTS.md) · [standards.json](standards.json) |

### Editable templates

| Template | Use |
| --- | --- |
| [Episode manifest](templates/episode-manifest.json) | Join exact source, output, claims, evidence, feedback and owner approval. |
| [Editorial decision](templates/editorial-decision.json) · [Markdown decision](templates/decision.md) | Compare A/B/C, recommend an option, preserve the owner's decision and why. |
| [Benchmark run](templates/benchmark-run.json) · [Run receipt](templates/run-receipt.json) | Plan a matched experiment, retain every attempt and report unknowns honestly. |
| [Engineer handoff](templates/engineer-handoff.md) · [Replay report](templates/replay-report.md) | Reduce contributor effort and record whether another person can follow the example. |
| [Working agreement](templates/working-agreement.md) | Capture actual outcomes, measures, review owners, access, hours and decisions in an approved working location. |
| [Song/video brief](templates/song-video-brief.json) · [Blind review](templates/blind-review.json) | Lock the human story, true takeaway, lyrics/treatment, listening criteria and approval gates. |

Copy a template into the relevant work item, fill it with observed evidence and keep the original blank for the next use. Use existing tools and records first; no hosted admin/API/MCP service or new automation is implemented here.

## Portfolio and creative boundaries

Dean's two Depot videos are the two X posts recorded in [PORTFOLIO.md](docs/PORTFOLIO.md); the [article](https://composer.loftwah.com/articles/depot-agent-feedback-loop) is the authoritative film/fixture index. Part One's pass–fail–pass is local and official Depot footage is separate. Part Two uses real Composer Share footage with an illustrative PostHog/T3 Code-to-Cloudflare rollout. X engagement, a customer outcome, a personal remote Depot run and a universal PostHog speedup are not claimed.

**BEFORE THE MERGE** is a record concept intended to work as music without knowledge of Depot. Six tracks, with a seventh only if it earns its place. Each has a human story and one technically true takeaway; the demo and liner notes carry the deeper lesson. Prototype only **CACHE MISS**, using identical human-reviewed lyrics in two treatments, after account/tool discovery and approval of a small exact credit cap. No generation or release is authorised by the existence of this plan.

## Next, in order

1. Finish the P0 interview proof: capture the real local sequence, or an authorised scoped remote run, with exact versions and receipt.
2. Have one independent human replay the lesson and run one approved engineer handoff pilot.
3. Prepare and, only after the appropriate approval, make the CACHE MISS demo; conduct a human blind review and complete the storyboard.
4. Decide whether the evidence warrants committing to the full record or any additional tooling.

The routine two-minute release goal is a measured target in an authorised lane, never permission to skip critical checks. No invitations, purchases, private company/customer data import, media generation or media release are implied by sharing this repository.

**For the interview:** use [Start here](docs/START_HERE.md), choose the [priority questions](docs/QUESTIONS_FOR_DEPOT.md) and agree the first useful lesson. **For the next work session:** close the P0 recording and human replay gaps before adding more tooling. Confidence: **95%** in the usefulness of this review structure; employer fit and the proposed arrangements remain to be discussed.
