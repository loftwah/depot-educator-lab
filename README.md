# Maestro Academy and independent developer education lab

> **Programme decision: 2026/12/10 AEDT (UTC+11) / 2026/12/10 UTC.** **Maestro Academy** is Maestro's first-party education arm. Dean leads **Maestro DevRel, education and marketing independently**, choosing topics, experiments, collaborations, methods and priorities. The old Depot Academy and interim Loftwah Academy names are **historical**, not the current public brand.

[Where does Maestro run your change?](docs/PRODUCT_FIELD_GUIDE.md) Follow one Spin fix from a local edit to a browser request.

[Try the offline build clinic](examples/clinic/README.md). Change one line and predict whether Docker will reinstall the dependencies.

[Where did the eight seconds go?](examples/two-clocks/README.md) Replay the timing bug and inspect a Maestro release with 270 milliseconds to spare.

[Replay the Moss workshop in Maestro Films](https://composer.loftwah.com/media-studio/films#moss-replay). Watch Part 1, download the archived exercise and open **Catch the duplicate** offline. Test a rule, try the fresh case and choose **Download my receipt**. Back in Films, select the JSON file to check both results. The receipt stays in your browser. Optional group counts last for one tab and measure practice runs only. The workshop sits outside the Academy. [Replay the saved rules locally](examples/choices/README.md#replay-a-partners-result) to check a result before a guest build.

## Current release boundary

**The first Maestro Academy release is deliberately empty.** It has a branded shell and navigation, with **zero** published lessons, courses, learning paths, workshops or placeholders. Old learning artefacts stay as source/history and do not appear in build manifests, search, offline bundles or public navigation. Do not present an archived lesson link as a current working Academy destination.

Build the current public shell with `make academy-public`. The ZIP contains the rendered page, its stylesheet and the zero-item publication manifest.

- [Academy source/empty-shell delivery](https://github.com/loftwah/depot-educator-lab/issues/118)
- [Maestro host, canonical Academy route and legacy redirects](https://github.com/loftwah/app-composer/issues/2280)
- [Shared neutral Liquid Glass palette and red/blue choice](https://github.com/loftwah/app-composer/issues/2281)
- [Developer/prosumer audience research](https://github.com/loftwah/app-composer/issues/2282)
- [Maestro Academy, DevRel and marketing programme](https://github.com/loftwah/app-composer/issues/2295)
- [Working editorial/marketing charter](docs/MAESTRO_PROGRAMME.md) · [Software entertainment creative direction](docs/SOFTWARE_ENTERTAINMENT.md) · [Current Maestro roadmap](docs/ROADMAP.md) · [First show pilot](https://github.com/loftwah/app-composer/issues/2296)
- [Prepare a technical talk and check an organiser form](docs/CFP_AND_SPEAKING_PLAYBOOK.md) · [Offline classroom exercise](docs/speaker-exercise.md)
- [Current Academy public surface brief](docs/academy-surface-brief.md)

**Product:** [Maestro](https://maestro.loftwah.com/) (formerly App Composer). The proposed `/maestro-academy/` route and old-path redirects are **pending deployed readback** in #2280; do not assume that route is already working.

## How we work

[Take a support question through the Maestro creator kit](docs/MAESTRO_CREATOR_KIT.md) · [Weekly review](templates/creator-week.md)

DevRel follows real engineering questions: investigate, prove, explain, record and share. Teach Cloudflare, GitHub, Depot, AWS and other tools when useful, with accurate source attribution and honest comparisons. No paid vendor or employer is the Academy's parent brand. First-party product tutorials can demonstrate Maestro's bring-your-own-agent approach and genuine Cloudflare deployments. Original articles, video and Share packages can be published independently of the **empty** Academy initial launch when authorised.

Use the existing Maestro **Share + Media Studio + campaign/social workflows + Decisions/Inbox**. Keep one source revision, technical proof, media revision, creative verdict, permission state, destination and delivery/outcome receipt together. See [the production system](docs/SYSTEM.md), [editorial programme #71](https://github.com/loftwah/depot-educator-lab/issues/71) and [Maestro campaign #1770](https://github.com/loftwah/app-composer/issues/1770). This repository remains named `depot-educator-lab` for now to avoid breaking its many existing links; a rename requires dependency and redirect audit.

## Historical independent Depot lab

The existing Depot research, verified experiments, course drafts, film scripts, lessons and released artifacts are preserved for reuse as optional **vendor-specific technical content**, not automatically the Maestro Academy curriculum. The original README is retained verbatim below for context, including older published-route claims that are **not** the current route contract.

<details>
<summary>Previous Depot Educator Lab README — historical evidence and commands</summary>

# Depot Educator Lab

Let's actually use it for something. Should we try incorporating it in our project somewhere? Why shouldn't I just use GitHub Actions?

Using Depot or something like it should be something I can turn on or off, right? Same with GitHub Actions and local, or yolo mode with nothing. I want all of that seamless and well thought out and integrated.

I want to think of some way more realistic use cases and what their actual customers might be dealing with rather than just the hello world. What are the roles of the people who use Depot? What do they care about?

## Depot Academy

[Open Depot Academy](https://maestro.loftwah.com/depot-academy/) · [Follow a learning path](https://maestro.loftwah.com/depot-academy/paths) · [Try the CI resilience lab](https://maestro.loftwah.com/depot-academy/resilience-lab) · [Read the library](https://maestro.loftwah.com/depot-academy/library)

The flagship investigation is [Your CI pipeline is part of your production infrastructure](https://composer.loftwah.com/articles/ci-production-infrastructure), with the [primary-source evidence pack](evidence/github-actions-reliability-20261208/README.md), a 56-second captioned briefing and a playable continuity lab.

[Download The extra event](https://github.com/loftwah/depot-educator-lab/releases/download/linkarooie-academy-v12/linkarooie-academy.html) · [Facilitate a workshop](docs/LINKAROOIE_WORKSHOPS.md) · [Review the Academy evidence](docs/LINKAROOIE_ACADEMY.md) · [Patch lab source](academy/workbench)

From a checkout, build the offline workbench with `python3 scripts/export_workbench.py depot-academy.html` and the Linkarooie lesson with `python3 scripts/export_linkarooie.py linkarooie-academy.html`.

## What happened

Depot came back with `12 != 20`. Put the line back. Same commit, same test, passed.

[Run it yourself](docs/P0_PROOF.md#non-agent-quickstart) · [Trial receipt](evidence/depot-trial-20261204.json) · [Start here](docs/START_HERE.md) · [Videos](https://composer.loftwah.com/articles/depot-agent-feedback-loop) · [Lab reference](docs/LAB_REFERENCE.md)

[Durable Job Lab](examples/workerd-failover/) · [Parallel steps](examples/parallel-steps/replay.sh) · [CI exercises](examples/ci-decisions/replay.py) · [Depot run receipt](evidence/parallel-steps-20261205.json)

This is Dean Lofts's independent lab. AI helped edit this page.

</details>

[Three questions for the next build](examples/choices/README.md) connects the release clinic, the missing click and the guest workshop to Maestro Decisions.
