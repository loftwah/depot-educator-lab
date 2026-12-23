# Would another runner help?

**For the person waiting to ship.** Two releases stalled. You have one spare machine. Decide when it could help.

**For the engineer on call.** Distinguish job creation from runner availability by reading the workflow and job records together. Both cases are synthetic. There are no live jobs, real customers or provider calls.

## Run a three-minute workshop

Use a current browser and Python 3.11 or later. Use `python3.13` if `python3` still selects an older installation. Run this from the root of a clean checkout on a trusted local machine.

```sh
python3 -m http.server 8854 --bind 127.0.0.1
```

1. Open [the desk](http://127.0.0.1:8854/examples/linkarooie-academy/desk/index.html). Ask your partner whether to add a runner. Let them make the first call without seeing the answer.
2. Try one wrong answer. Read the feedback, then use the hints if needed. Finish the first case. Take the next call and look for the record that changed.
3. Go Back, return and reload in the same tab. Your decisions should survive when session storage is available. Save both cases as JSON. Match each last confirmed step and first missing record to the terminal below. The optional eight-second film after the second call revisits the first incident.
4. Choose **Start again** to clear both cases. Stop the server with Control-C. Delete the downloaded practice receipt when finished.

Use the terminal if the browser cannot play WebM or persist a session. The written explanation beside the film covers the same point.

## Terminal replay

Node 22 or newer is enough. No install or account is required. First inspect the two inputs.

```sh
node examples/linkarooie-academy/replay.cjs dispatch
node examples/linkarooie-academy/replay.cjs dispatch --transfer
```

<details>
<summary>Check your handoff after both calls</summary>

```sh
node examples/linkarooie-academy/replay.cjs dispatch capacity
node examples/linkarooie-academy/replay.cjs dispatch dispatch
node examples/linkarooie-academy/replay.cjs dispatch capacity transfer
```

The first command deliberately exits 1. The second and third should exit 0.

| Run | Last confirmed | First missing | Safe next check |
| --- | --- | --- | --- |
| 8842 | Workflow created | Job | Inspect the conditions that create a job. Two machines are idle. |
| 8843 | Job 2210 queued | Available runner | Check which machines are eligible. More capacity could help. |

A runner log alone cannot tell you which incident occurred. A missing job in this complete fixture is stronger evidence than a failed request for jobs in a live incident. If the request fails, get a reliable record before diagnosing anything.

</details>

## Try with a tutor

> Use only the synthetic inputs from the Linkarooie dispatch replay. Ask me to commit to a next check before revealing any answer. Ask which record justifies my decision and which record I still need. Give one hint at a time. Switch cases and ask whether my first recommendation still holds. Compare my handoff to the local checker. Do not change a service or call a provider.

## Adapt the lesson

Choose one question where a second case reverses the likely answer. Put the actual records in reading order beside the choices. Give the first hint as a way to inspect the evidence. Keep the explanation and optional film until after a decision. Compare both cases against one checker in the browser and terminal. A shorter page earns its place only if a learner can explain the change in judgement.

The [source ledger and design guide](../../../docs/ACADEMY_TASTE_RESEARCH.md) explains the study. The [existing checker](../../../academy/linkarooie/checks.js), [captioned film](../../../academy/linkarooie/dispatch-b-v1.webm) and [transcript](../../../academy/linkarooie/dispatch-b-v1.vtt) remain the originals. This independent source exercise adds no public Academy item.
