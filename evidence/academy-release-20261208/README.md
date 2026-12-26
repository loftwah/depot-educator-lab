# Depot Academy release evidence — 8 December 2026

Owner incident: [#114](https://github.com/loftwah/depot-educator-lab/issues/114). Flagship delivery: [#113](https://github.com/loftwah/depot-educator-lab/issues/113). Creative programme: [#108](https://github.com/loftwah/depot-educator-lab/issues/108). Curriculum parent: [#49](https://github.com/loftwah/depot-educator-lab/issues/49).

This is agent-produced release evidence. It records what was built, inspected and tested. It is not owner acceptance or independent learner replay.

## Baseline

The signed-out production pass on 8 December reached both hosts, but the experience still had the incidents the owner described:

- `/depot-academy/linkarooie.html#ci` returned a 301 to `/depot-academy/linkarooie#ci`, so the public `.html` links worked only by redirect. The root Academy page still linked to the `.html` form.
- The direct exercise had no visible `h1`: the course title was an `h1` moved into a closed overview, while the exercise title was an `h2`.
- The browser title stayed `The extra event` on `#bi`; the `#bi` checkpoint did not identify itself in history or sharing metadata.
- The Academy was a long workbench page with a generic patch lab, rather than a coherent landing, catalogue, path and lab product.
- The design did not carry a single icon, diagram or editorial system through the landing, course, library and workshops.
- There was no flagship article, captioned briefing or continuity lab.

Before captures: [`before/home-1440.png`](before/home-1440.png), [`before/course-1440.png`](before/course-1440.png), [`before/bi-1440.png`](before/bi-1440.png), [`before/course-390.png`](before/course-390.png).

## Delivered Academy

The Academy is now an independent educational product with a shared **Production Atlas** identity:

- **Landing** — [maestro.loftwah.com/depot-academy](https://maestro.loftwah.com/depot-academy/). A CI failure map, recent Actions evidence, problem-led routes, flagship article, labs and library.
- **Learning paths** — `/depot-academy/paths`. CI foundations, production reliability, Linkarooie Enterprise, builds/caching and enterprise controls. Every checkpoint names a scenario, expected result, acceptance and proof.
- **Library** — `/depot-academy/library`. Searchable resources that link to canonical articles, films, labs, workshops and evidence packs without duplicating them.
- **Workshops** — `/depot-academy/workshops`. Facilitator kits for The extra event, the release desk and the CI continuity tabletop.
- **Resilience lab** — `/depot-academy/resilience-lab`. A wrong/correct continuity decision with acceptance criteria and a downloadable JSON receipt.
- **Linkarooie course** — `/depot-academy/linkarooie`. A single `h1`, dynamic page titles for each checkpoint, the new event-flow diagram, Atlas typography and route-station navigation. The `.html` compatibility URL redirects to the canonical extensionless route.
- **Patch lab** — `/depot-academy/workbench`. Preserved as the immersive dark instrument; its header now uses the Atlas mark, removes underlined navigation and links back to the Academy.
- **Flagship article** — [composer.loftwah.com/articles/ci-production-infrastructure](https://composer.loftwah.com/articles/ci-production-infrastructure). Includes the evidence charts, downloadable data, an original failure-domain diagram and a 56-second captioned briefing.
- **Evidence pack** — [`../github-actions-reliability-20261208`](../github-actions-reliability-20261208/README.md). 116 retained source snapshots, 90 individual incident records, CSVs, hashes, methodology, source-to-claim map and fact-check ledger.

After captures: [`after/home-1440.png`](after/home-1440.png), [`after/home-390.png`](after/home-390.png), [`after/paths-1440.png`](after/paths-1440.png), [`after/library-1440.png`](after/library-1440.png), [`after/lab-1440.png`](after/lab-1440.png), [`after/lab-390.png`](after/lab-390.png), [`after/course-1440.png`](after/course-1440.png), [`after/course-390.png`](after/course-390.png), [`after/workbench-1440.png`](after/workbench-1440.png), [`after/workbench-390.png`](after/workbench-390.png), [`after/article-1440.png`](after/article-1440.png), [`after/article-390.png`](after/article-390.png).

Live production captures: [`live/home-1440.png`](live/home-1440.png), [`live/home-390.png`](live/home-390.png), [`live/paths-1440.png`](live/paths-1440.png), [`live/library-1440.png`](live/library-1440.png), [`live/workshops-1440.png`](live/workshops-1440.png), [`live/lab-1440.png`](live/lab-1440.png), [`live/course-1440.png`](live/course-1440.png), [`live/course-390.png`](live/course-390.png), [`live/workbench-repair-1440.png`](live/workbench-repair-1440.png), [`live/article-1440.png`](live/article-1440.png), [`live/article-chart-1440.png`](live/article-chart-1440.png), [`live/article-video-1440.png`](live/article-video-1440.png), [`live/article-390.png`](live/article-390.png).

All captures are 1440 × 900 or 390 × 844 CSS pixels. The `after/` set was inspected from the local application; the `live/` set was taken from the deployed production hosts after release.

## Production release

The signed-out production read-back after deployment on 8 December 2026:

| Field | Value |
| --- | --- |
| Academy host | `maestro.loftwah.com` (Composer mirror also serves the same public assets) |
| Source commit | `e43e8b0626d7e69f0eff753626d5c974da6a5c35` |
| Worker deployment version | `ddf3e550-3d07-4715-8935-3144fab55e1c` |
| Worker deployment created | `2026-12-08T04:31:25Z` |
| Depot release | `https://github.com/loftwah/depot-educator-lab/releases/tag/academy-release-20261208` at `2ad96bb` |
| App Composer merge | [#2276](https://github.com/loftwah/app-composer/pull/2276), merge commit `e43e8b06` |

`/build.json` on both `maestro.loftwah.com` and `composer.loftwah.com` returned `app-composer`, commit `e43e8b06` and `sourceCommittedAt` `2026-12-08T15:29:29+11:00`.

Off-GitHub recovery copy: [`DURABILITY.md`](DURABILITY.md) records the WSL and R2 bundle, SHA-256, tags and restore refs.

Live route results:

| Route | Status | Notes |
| --- | --- | --- |
| `/depot-academy/` | 200 | Landing, Atlas mark, failure map and recent evidence render |
| `/depot-academy/paths` | 200 | Five paths render |
| `/depot-academy/library` | 200 | Searchable library renders |
| `/depot-academy/workshops` | 200 | Facilitator kits render |
| `/depot-academy/resilience-lab` | 200 | Continuity decision renders |
| `/depot-academy/linkarooie` | 200 | `#ci` title `Catch the duplicate`, visible `h1` |
| `/depot-academy/linkarooie#bi` | 200 | Title `Reconcile the report`, visible `h1`, both diagrams load |
| `/depot-academy/linkarooie.html` | 307 | Redirects to canonical extensionless route on both hosts |
| `/depot-academy/workbench#project/repair` | 200 | Deep link opens “Fix the check” |
| `/articles/ci-production-infrastructure` | 200 | 1,706 words, cover, charts, table, video and downloads resolve |
| Maestro `/articles/ci-production-infrastructure` | 302 | Redirects to the Composer canonical host |

Article media read-back on production: cover JPEG 313,298 bytes; 90-day timeline SVG 11,182 bytes; failure-domain SVG 4,089 bytes; MP4 2,424,082 bytes with `video/mp4`; WebVTT 914 bytes; transcript 1,211 bytes; CSVs, summary JSON, source-to-claim and fact-check files all 200. The chart is lazy-loaded and renders at 1200 × 840 intrinsic size once scrolled into view. The briefing played in Chromium with `duration` 55.89s, `readyState` 4 and 9 caption cues. No horizontal overflow at 1440 or 390 on the landing, course or article. The only console error was the Cloudflare Insights beacon blocked by the browser extension, not an application failure.

## Design and reference record

- Pinned Ibelick `extract-taste` at `aa3806d9817883d1c9d7a0a31d14d22d2da06571`; inspected its MIT licence and the single medium W011 indirect-prompt-injection warning before running it.
- Measured Depot CI docs, Boot.dev, Vercel Academy and Stripe docs with the skill's measurement script. Reconstructed two taste canvases in `taste/`; both pass the upstream checker.
- Compared three materially different rendered directions: Production Atlas, Incident Room and Field Manual. Production Atlas was selected; the alternatives remain development evidence in `academy/design-alternatives/`.
- The new identity uses Barlow Condensed, Source Sans 3 and IBM Plex Mono, all self-hosted under their OFL licences. Original SVG icons, event-flow map, control-plane map and evidence charts are committed with the Academy.
- The article and visual system are independent. No Depot logo, proprietary font, screenshot or page copy is reused as Academy identity.

## Interaction checks

- **Linkarooie CI**: wrong global-ID choice → Fern 2 / Moss 0 and a recovery instruction. Tenant/event first insert → Fern 2 / Moss 1 and the fresh-case action. Fresh C case → Fern 3 / Moss 1, handoff and receipt action visible.
- **BI checkpoint**: direct `#bi` loads with title `Reconcile the report`, visible `h1`, report selector and the BI task.
- **Resilience lab**: wrong “retry dispatch” choice → fail feedback and disabled receipt. Pre-authorised independent path → pass feedback, all acceptance criteria and enabled receipt.
- **Keyboard and mobile**: focus-visible styling, 44px navigation and action targets, no horizontal overflow at 390px or 1440px. Reduced-motion CSS disables route animation, reveals and button transforms.
- **Article**: 1440 and 390 no horizontal overflow; cover, SVG diagram, charts, table, video, poster and captions resolve. The video is 55.9 seconds, H.264/AAC, with WebVTT captions and a transcript.

## Editorial check

The final reader prose was frozen at SHA-256 `3eab3e1329c0862c4c88b9b4c96ca71a6e6a8d8e05e5c0d22504a82e66104ffe` (1,697 words). Pangram 4.1 scanned 1,746 words and returned **Mixed**, **20% AI / 80% Human**. That meets the owner's 20% combined limit. The article is built around direct excerpts from Dean's 2020–2022 client and work writing and a 2026 recorded interview, with AI-assisted evidence framing, captions and editing. The article discloses AI assistance. Receipt: `benchmarks/authorship/ci-production-infrastructure-20261208.json` in App Composer. This is one editorial check, not proof of authorship or independent human quality.

## Provisional rubric evidence

This is an agent provisional assessment against #114's rubric, not owner acceptance.

| Category | Max | Provisional | Evidence |
| --- | ---: | ---: | --- |
| Working routes and content | 20 | 20 | Signed-out landing, paths, library, workshops, lab, course and patch lab resolve; `.html` compatibility redirects to extensionless canonical route; no soft 404 observed in the local production build. |
| Curriculum relevance | 20 | 18 | Five problem-led paths, six Linkarooie checkpoints, CI continuity lab and editorial library. Independent learner replay remains open. |
| Practical exercises and proof | 20 | 19 | Wrong/correct/transfer paths, acceptance criteria, dynamic BI title, receipts and full evidence pack. Independent human replay and hosted cloud exercises remain separate. |
| Design, icons and graphics | 20 | 18 | Original Atlas identity, icon sprite, event-flow and control-plane SVGs, evidence charts, self-hosted OFL fonts, desktop/mobile captures. Owner taste is still the authority. |
| Navigation, accessibility and mobile | 15 | 14 | 390/1440 inspected, no horizontal overflow, keyboard focus, 44px targets, reduced motion, semantic `h1`, dynamic titles. Screen-reader and physical-device passes remain open. |
| Articles and media | 5 | 5 | Flagship article, 56-second captioned briefing, transcript, OG card, evidence pack and canonical links. |
| **Total** | **100** | **94** | Agent provisional only; owner and independent review are required before acceptance. |

## Limits

- The 90/365-day counts are public status records with exact Actions component ID, not universal downtime, availability percentages or an SLA.
- No matched Depot reliability dataset or denominator exists in the pack; no vendor superiority claim is made.
- The December incidents do not have published detailed RCAs in the captured records.
- The video narration is local macOS synthetic speech, not an ElevenLabs Workspace performance. The deployed Studio narration path required an owner session that was unavailable in this run. The transcript records this.
- Real browser checks used local Chromium/WebKit contexts against both the local build and the live production hosts. Physical iPhone, Safari, screen-reader and independent learner/facilitator replay remain open.
- The production read-back verifies routes, rendered content, media delivery, playback and captions. It does not claim an owner review or a pass by an independent accessibility auditor.

## Reproduce

```sh
# Depot source
/opt/homebrew/bin/python3.13 -B -m unittest discover -s tests -v
node --test tests/linkarooie-academy.test.cjs
node .agents/skills/extract-taste/measure.mjs check taste/depot-docs/index.html /tmp/taste-depot
node .agents/skills/extract-taste/measure.mjs check taste/bootdev-courses/index.html /tmp/taste-bootdev

# Evidence pack
/opt/homebrew/bin/python3.13 -B scripts/github-actions-reliability.py
/opt/homebrew/bin/python3.13 -B tests/github-actions-reliability.test.py
shasum -a 256 -c evidence/github-actions-reliability-20261208/raw/SHA256SUMS
shasum -a 256 -c evidence/github-actions-reliability-20261208/data/SHA256SUMS

# Offline editions
python3 scripts/export_linkarooie.py linkarooie-academy.html
python3 scripts/export_workbench.py depot-academy.html
```

The production read-back above records the exact source commit and Worker deployment version for this release. The pre-deployment local checks are recorded separately and are not a substitute for that read-back.
