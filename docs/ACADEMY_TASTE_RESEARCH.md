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
