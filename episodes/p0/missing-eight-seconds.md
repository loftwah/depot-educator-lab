# The missing eight seconds

![An open mechanical timer with a steel ball waiting behind a gate](../../academy/workbench/art/missing-eight-seconds.webp)

A job joins the queue at zero, starts at eight and finishes at twenty. The runner did twelve seconds of work. Which number belongs on a developer's elapsed-time report?

[Try the repair in your browser](https://composer.loftwah.com/articles/depot-agent-feedback-loop#try-the-fixture) or open the offline Academy at `#project/repair`. The browser checks candidate arithmetic on four inputs. The local Python suite separately checks elapsed time, execution time, immediate and empty jobs, and invalid timestamps.

## What to put on screen

| Beat | Picture and action | What the viewer can verify |
| --- | --- | --- |
| Hook | Open on the actual red assertion. Use the illustrated timer for the title cutaway. | The tested expression returns 12 against an expectation of 20. |
| Prediction | Reveal the labelled timeline at zero, eight and twenty. Pause before moving on. | Twelve seconds of execution and eight of waiting are both visible. |
| Repair | Show the actual line, leave the test untouched, run the repair and retain the red and green states. | The fixture uses the queued timestamp for elapsed time. The browser and Python replays have explicitly labelled scopes. |
| Handoff | Show the actual Depot trial receipts and then the signed-out exercise. | The two remote runs used different working-tree inputs at the same commit. The synthetic durations above belong to the teaching fixture. |

For a workshop, pause after the three timestamps. Ask the participant to make a prediction, run the failing example and explain where the clock should start. After repair, give them a job queued at 4, started at 10 and finished at 20. A correct handoff names 6 seconds waiting, 10 seconds executing and 16 seconds elapsed. The participant should be able to explain which action can reduce each interval.

[Source tests](../../examples/working-tree-proof/test_app.py) · [Hosted trial receipt](../../evidence/depot-trial-20261204.json) · [Local replay](../../docs/P0_PROOF.md) · [Recordable scripts, vertical cuts and social copy](https://github.com/loftwah/depot-educator-lab/issues/71#issuecomment-7440433543) · [Voice audition and export brief](https://github.com/loftwah/composer-media-studio/issues/717#issuecomment-7440424470)

## Art direction and access

Original illustrative artwork, generated for this independent Academy with the built-in image-generation tool. Its mechanical timer represents a question about waiting. The labelled timeline and tests supply the exact numbers. Keep the title as live text when an editor makes a thumbnail. Keep the real captured footage, captions and terminal transcript as separate production inputs.

<details>
<summary>Original art prompt</summary>

Use case: illustration-story. An original widescreen editorial cover for a playable developer investigation called The Missing Eight Seconds, no lettering baked in. On a battered recording-studio workbench, a single human hand has lifted the lid on a satisfying physical arcade stopwatch / mechanical relay timer. Inside, a short amber waiting track feeds a longer mint-green running track; a little chrome timing ball is visibly waiting behind the gate while the run dial is idle. A single eye-catching cutaway, credible tactile materials, black enamel, brushed aluminium, flecks of hot amber, confident cel-shaded graphic shapes, selective deep midnight shadows and crisp print-grain highlights. Composed like a lovingly screen-printed indie arcade cabinet side-art meets an investigative engineering magazine cover, bold large shapes that read at thumbnail size. The important subject fits the centre of a wide crop; dark quiet space at left for a separately editable title. No text, no numbers, no lettering, no interface screenshots, no fake terminal logs, no logos, no watermarks. A memorable illustration that invites the learner to find where the wait went.

</details>

