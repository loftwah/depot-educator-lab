# Portfolio and proof boundary

**Two existing Depot videos; one authoritative film/fixture index.** This lab is independent interview preparation. It does not claim Dean has been hired, Depot has approved these films, or a remote Depot run has happened.

Checked: **2026/11/29 16:08 AEDT (Australia/Melbourne) / 2026/11/29 05:08 UTC**. Confidence in the article's stated evidence boundaries: **99%**; no playback-quality or engagement score has been assigned.

## Canonical sources

| Source | Status and permitted interpretation |
| --- | --- |
| [X post 2126720474243883059](https://x.com/loftwah/status/2126720474243883059) | Dean identifies this as one of his two Depot videos. Playback/engagement was unavailable in this research session. |
| [X post 2126697847362109878](https://x.com/loftwah/status/2126697847362109878) | Dean identifies this as the other Depot video. Do not infer post-to-film mapping, reactions or endorsement. |
| [Article and film/fixture index](https://composer.loftwah.com/articles/depot-agent-feedback-loop) | Authoritative index. Its direct page fetch was unavailable here; the public source was read at the exact revision below. |
| [Pinned article source](https://github.com/loftwah/app-composer/blob/a6669fc491044fb6ee4ffa76bc43e5b70d508aaf/src/pages/articles/depot-agent-feedback-loop.md) | Commit `a6669fc491044fb6ee4ffa76bc43e5b70d508aaf`; file blob `052f5c18251d79988425b5964b7846bdc24d157b`. Reading this verifies what the article says, not that every linked download was replayed. |

## What each film demonstrates

| Film | Evidence available in the index | Limits | Next improvement |
| --- | --- | --- | --- |
| **Part One — Built for the way we build now**; indexed duration 3 min 35 sec | A local Hello Depot pass–fail–pass fixture; official Depot screens and documentation are separately attributed. The fixture changes expected health state `ok` to `warming`, then reverses that change. | The 30-second/20-minute contrast is illustrative. Local test output does not establish remote Depot behaviour, performance or an authorised account. | Add the P0 uncut working-tree replay with exact versions and receipt. Until remote execution is authorised, visibly label the local proof and remote path unverified. |
| **Part Two — From customer behaviour to deployed code**; indexed duration 4 min 9 sec | Real Composer Share footage; an illustrative mobile sign-in drop-off/fix; PostHog, T3 Code and Cloudflare examples/reference material. | The imagined funnel, proposed repair and rollout are not a measured customer outcome. Neither the Share footage nor a PostHog documentation screenshot measures that scenario. | Follow one synthetic journey and preserve its exact test, patch and result. An actual reviewed deployment would need its own authorisation and receipt. |

The interpretation above comes from the [article source](https://github.com/loftwah/app-composer/blob/a6669fc491044fb6ee4ffa76bc43e5b70d508aaf/src/pages/articles/depot-agent-feedback-loop.md) and Dean's brief, not a new frame-by-frame viewing.

## Asset pointers

These are source-indexed links, not downloaded or rights-cleared assets in this repository:

- [Part One film](https://composer.loftwah.com/media-studio/watch/depot-built-for-the-way-we-build-now-20261129.mp4), [transcript](https://composer.loftwah.com/articles/depot-agent-feedback-loop/depot-transcript.txt), [VTT](https://composer.loftwah.com/articles/depot-agent-feedback-loop/depot-english.vtt).
- [Part Two film](https://composer.loftwah.com/media-studio/watch/depot-part-two-20261129.mp4), [transcript](https://composer.loftwah.com/articles/depot-agent-feedback-loop/part-two/transcript.txt), [VTT](https://composer.loftwah.com/articles/depot-agent-feedback-loop/part-two/depot-part-two.en.vtt).
- [Original Hello Depot fixture](https://composer.loftwah.com/articles/depot-agent-feedback-loop/hello-depot.zip). The lab's current runnable fixture is documented in its README; do not silently treat a rebuilt fixture as byte-identical to this original.

Keep a future inspected asset's hash, source revision, frame/timecode range, rights status and owner approval in its manifest. An edited excerpt must identify the cut; a montage cannot become an uncut proof receipt.

## P0 acceptance: one scoped result a reviewer can trust

The next deliverable is one **60–90-second uncut recording** of a deliberately small fail–fix sequence, plus a checkout somebody can run without an agent.

1. Show the repository/revision, working-tree state and exact tool versions. The demonstration must clearly identify whether execution is local or remote.
2. Run one scoped job and show the actual failed assertion and non-zero exit/result. Retain its receipt.
3. Show the smallest code repair; do not weaken, skip or replace the failing test.
4. Rerun the **same job and assertion** with the repaired working tree. Retain the successful receipt and link both to the diff.
5. Include the workflow/job, base commit, working-tree patch hash, source inputs, run/attempt identifiers when available, output/log hash and cost status.
6. Provide a non-agent command path and have another person replay it from the documented checkout. A scripted local verification is useful, but not independent human replay.

If no authorised Depot account and budget exist, complete the runnable local fixture and label **remote unverified**. The remote working-tree mechanism is documented in the [CLI reference](https://depot.dev/docs/cli/reference/depot-ci); it is not proven by the presence of a workflow file.

If the real run cannot fit inside 90 seconds, keep the uncut proof at its actual duration. Make a separate labelled short with a link to it; never compress waiting invisibly to meet the target.

## Claim decisions

| Claim | Decision | Required evidence |
| --- | --- | --- |
| “This local fixture fails, then passes after the repair.” | Allowed once the run receipt exists. | Exact inputs, unchanged test and both results. |
| “This uncommitted patch passed this Depot CI job.” | Blocked until remote proof exists. | Authorised real run, applied patch identity, job/attempt result and logs. |
| “Depot makes every PostHog workflow 55× faster.” | Reject. | No such generalisation is supported. |
| “Depot's case-study results section reports 193 minutes to 3 minutes 26 seconds for a PostHog Docker build, described as 55×.” | Attributable case report, not lab proof. | [Exact results section](https://depot.dev/customers/posthog). The page also contains different timing pairs; do not mix them or derive one universal baseline. |
| “This rollout reduced Share sign-in drop-off.” | Blocked. | Baseline/cohort/exposure data, actual reviewed change and outcome analysis are absent. |
| “The films performed well on X.” | Unknown. | Account-authorised analytics with a time window and denominators; none retrieved here. |

## Interview positioning

“These two films show the direction I want to take. The next thing I want to earn is a tiny piece of proof another developer can replay: the same job fails, I fix the cause, and it passes before commit. I want a good short to lead somewhere useful, with the limits visible.”

That is a proposed answer, not a claim that P0 recording, remote execution, independent replay or publication has already happened.
