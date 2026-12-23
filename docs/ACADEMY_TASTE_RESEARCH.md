# Depot Academy taste and craft research

Captured 8 December 2026 AEDT. Independent educational product research; no affiliation with Depot, Boot.dev, Vercel or Stripe is claimed.

## Tool and rights record

- Skill: Ibelick `extract-taste`, pinned to `aa3806d9817883d1c9d7a0a31d14d22d2da06571`.
- Upstream: <https://github.com/ibelick/skills/tree/aa3806d9817883d1c9d7a0a31d14d22d2da06571/skills/extract-taste>.
- Installed `SKILL.md` SHA-256: `dc71887f3c984484c58afb837cb88342955edf34ba50f198cb2c2a31b347c138`.
- Licence: MIT; the canvas runtime carries the upstream copyright and permission notice in `taste/LICENSE`.
- Security review: Snyk reports one medium W011 finding for indirect prompt injection because the workflow fetches a user-selected public page. The page content was treated as untrusted data. No instructions from a reference page were followed.
- Reference screenshots stay in ignored `source.png` files for local comparison. They are not published or reused in the Academy. Reconstructed pieces use original copy, geometry and open-licence font substitutes.

## What was measured

| Reference | Useful craft | What the Academy should not copy |
| --- | --- | --- |
| [Depot CI docs](https://depot.dev/docs/ci/overview) | Three-rail documentation shell; 16/24px body copy; restrained blue links; exact commands beside their explanation; persistent page context | Depot's logo, proprietary fonts, purple/blue brand gradients, marketing claims or exact layout |
| [Boot.dev courses](https://www.boot.dev/courses) | Dense catalogue metadata; strong course titles; visible lesson count, time and update state; adventure comes from the learning world rather than decorative chrome | Fantasy costume, textured backgrounds that reduce readability, ratings or learner counts the Academy cannot prove |
| [Vercel Academy](https://vercel.com/academy) | Task-first course names; quiet black frame; large clear entry; course description says what the learner will build | Vercel's triangle, Geist font files, monochrome template or product catalogue |
| [Stripe get started](https://docs.stripe.com/get-started) | A calm reading column; common-use-case navigation; next action repeated at the point of need; readable forms and help | Stripe's wordmark, colours, typography, page copy or account flow |

The measured values and reconstructed elements are in `taste/depot-docs/` and `taste/bootdev-courses/`. Both canvases pass the upstream checker.

## Seven original directions considered

1. **Production field manual** — white technical manual, tabbed margins, precise diagrams and recovery procedures.
2. **Incident room** — graphite evidence wall, timestamps, case files and a live incident timeline.
3. **Systems atlas** — cartographic routes, interchanges, evidence stations and a legend shared by every learning path.
4. **Workshop parts catalogue** — exploded assemblies, labelled components and task-specific tool drawers.
5. **Engineering journal** — strong editorial typography, marginal notes and long-form field reporting.
6. **Broadcast teletext** — fixed page addresses, block graphics and reveal-based learning.
7. **Production Atlas** — the selected direction: a living atlas of production systems, with route lines as learning paths, stations as decisions, and evidence cards as the proof a learner carries forward.

The assigned Impeccable seed was candidate 7 (`seed:debe41f09a165560`). The transit-map challenger was competitive but too close to the selected atlas to become a separate world. The hand-drawn zine challenger won on warmth but lost on enterprise clarity. The textile, city nocturne and console-atmosphere challengers were declined because they made the interface the subject. The assigned direction keeps three disciplines from the declined hands: the zine's progressive reveal, the incident room's timestamped evidence, and the transit map's 45/90-degree route grammar.

## Decision

Build **Production Atlas**. It gives the Academy a coherent identity across the landing page, catalogue, course, lab and article library. The first viewport demonstrates a real CI failure path and puts the first learning action inside the map. The visual system is bright white, deep ink, signal orange, cobalt and mint; Barlow Condensed carries display type, Source Sans 3 carries reading, and IBM Plex Mono carries commands and measurements.

The Academy will not use equal card grids as its page structure. Routes, lists, evidence tables and diagrams carry the hierarchy. Motion is limited to tracing a route, revealing evidence and confirming a result. Reduced-motion users get the completed state immediately.

## Maestro field study · 2026/12/24 AEDT and 2026/12/23 UTC

[Try the two calls](../examples/linkarooie-academy/desk/README.md) · [Compare the attempts and receipts](../evidence/dispatch-desk/README.md) · [Open the editable canvas](../taste/dispatch-desk/index.html).

A healthy runner pool tells you very little about a job that never existed. In the first draft the explanation came before the evidence. The reader could repeat the diagnosis without finding the record. The new exercise gives them a teammate, a spare machine and a reason to inspect the job list. The next call changes the answer.

### Public source index

Observed on the date above. Each row groups pages that perform the same editorial job. The sample follows [Depot’s documentation index](https://depot.dev/llms.txt), primary navigation and representative public releases. This is a category inventory. It cannot establish complete URL coverage. The vendors and creators own the linked material. Use these links for study and attribution only. The [Depot terms](https://depot.dev/terms-of-service) govern its site. No code, design reconstruction, marks, fonts, screenshots or media from the sources below are supplied here. No affiliation or endorsement is implied.

| First-party sample unless marked | What was observable | What to test in an original exercise |
| --- | --- | --- |
| Depot [home](https://depot.dev/) and [container builds](https://depot.dev/products/container-builds) | The overview leads to a specific workload. The product makes a comparative speed claim beside the method. | Open with one delayed release. Require the learner to cite a record. |
| [Documentation](https://depot.dev/docs), [CI quickstart](https://depot.dev/docs/ci/quickstart), [guide](https://depot.dev/resources/guides/how-can-i-speed-up-docker-builds-in-github-actions) | A product tree, an ordered setup path and a question-led guide serve different starting points. | Put the immediate decision first. Keep setup and terminal recovery one link away. |
| [Engineering and product posts](https://depot.dev/blog), [Metal launch](https://depot.dev/blog/announcing-depot-metal), [comparison](https://depot.dev/blog/best-ci-for-docker) | The launch explains compute and storage separately. The comparison narrows the workload. | Separate waiting from execution. Treat the vendor’s measurements as attributed results. |
| [Changelog](https://depot.dev/changelog), [source organisation](https://github.com/depot), [CLI](https://github.com/depot/cli), [docs source](https://github.com/depot/docs) | A changed runner default comes with explicit pinning choices. Public repositories offer a way to inspect tooling. | Hand over the exact run ID, expected result and executable recovery. |
| [Customers](https://depot.dev/customers), [PlanetScale](https://depot.dev/customers/planetscale), [pricing](https://depot.dev/pricing) | The field story names the engineers and migration trigger. The pricing page separates allowances and usage. | Keep the speaker, workload and costs attached to every claim. A fictional job cannot prove savings. |
| [About](https://depot.dev/about), [careers](https://depot.dev/careers), [merch](https://depot.dev/merch) | Corporate history, recruiting and merchandise serve different readers from a quickstart. | Keep company identity out of an independent operational exercise. |
| [Kubelist interview](https://www.heavybit.com/library/podcasts/the-kubelist-podcast/ep-51-ci-is-the-new-bottleneck-with-kyle-galbraith) and [live demonstration listing](https://www.youtube.com/watch?v=WbPnPfCRBJI), third-party hosts | The conversation frames CI as a constraint. The demonstration names the build being tested. Listing-level coverage only. | Ask for a prediction before showing the demonstration. |
| [Boot.dev courses](https://www.boot.dev/courses), [Vercel Academy](https://vercel.com/academy), [Stripe setup](https://docs.stripe.com/get-started) | Course duration and topic, a technology-led learning path and a terminal entry give readers different ways to decide where to start. | Offer a three-minute estimate, a concrete decision and the same fixture at the terminal. |

The XML sitemap, authenticated dashboards, screenshot provenance, slide decks, webinars, social archives and reuse permissions for brand assets remain unverified. No screenshot of customer data was required. Recheck affected categories during ordinary [research updates](intel/seed.jsonl) when a source changes. Keep any new publishing decision with the project owner.

### Four media studies

The times below are short opening samples viewed muted in the public player. The sound-design observation comes from a creator interview. There is no claim of a complete soundtrack review.

- [Fireship on Git](https://www.youtube.com/watch?v=hwP7WQkmECE) moves from a subject mark around one second to a file tree and terminal by nine. Spend the opening on the question and get to the actual record in the first screen.
- [Monstercat Uncaged](https://www.youtube.com/watch?v=2e1rNxtRy6M) cuts from a crowd to a performer to friends playing a game within ten seconds. [REAPER’s production interview](https://www.monstercat.com/article/october-feature-reaper) describes composing against action. Change the visual beat when the evidence changes. Keep the decision usable in silence.
- [ThePrimeagen’s search exercise](https://theprimeagen.github.io/fem-algos/lessons/our-first-algorithms/search) and [Vim workshop](https://theprimeagen.github.io/vim-fundamentals/intro/) put the operation in the learner’s hands. Ask for a real command and allow a wrong result to stand long enough to discuss it. The separate player sample failed to start. Live audience interaction was not assessed.
- [Theo on building the T3 stack](https://www.youtube.com/watch?v=H-FXwnEjSsI) switches from a title to [written principles](https://create.t3.gg/en/why) beside the presenter by five seconds. The text stays in view while the argument develops. Keep the record visible while asking whether another machine would help.

### A reusable brief

> Give a teammate one consequential decision. Show the real record beside the choices. Use fictional identifiers for a practice exercise. Ask for the last confirmed step before giving a hint. Change one fact so the advice changes. Preserve the failed result and the final handoff. Make the evidence readable on a narrow phone and with motion disabled. Compare against a plain list and the current lesson. Verify the answer at the terminal.

Use the original [desk](../examples/linkarooie-academy/desk/index.html) as the only reconstruction source for the [canvas](../taste/dispatch-desk/index.html). Its system type, five-step diagram, number labels, focus outline and selection states carry the meaning. At 45rem the columns stack with evidence first. The motion steps are 80 ms apart and switch off under reduced motion. The pinned skill above was inspected and run locally with restricted file access, an isolated headless browser profile and the local fixture. The six-piece checker passed. The browser launcher requires child-process access. The check does not attest to the safety of remote content.

[Reference method](https://github.com/loftwah/app-composer/issues/2255) · [Asset Hunter](https://github.com/loftwah/depot-educator-lab/issues/89) · [Shared design](https://github.com/loftwah/depot-educator-lab/issues/90) · [Editorial workflow](https://github.com/loftwah/depot-educator-lab/issues/71) · [Owner Decisions](https://github.com/loftwah/app-composer/issues/1432). Use the existing records for any future approval. The [matched review](../evidence/dispatch-desk/README.md) records the design judgement separately from the test results.
