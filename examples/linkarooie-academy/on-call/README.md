# Who lost a click?

**Release engineer.** A green check on yesterday’s build can leave a customer out of today’s figures. Compare the two revisions before you make the call.

**Incident lead.** One customer lost a click. Decide when to bring someone in, then show the team which check lets them move on.

## Take the shift

Open [index.html](index.html) from a downloaded checkout in a browser. No account, server or network is needed. Use **Check first build** and advance the clock by five minutes per click. Pause to discuss a result. Resume, inspect the last handoff and save the ledger before resetting. Reset clears your progress. Leave the final question for the next person.

This follows the [Linkarooie exercise](../replay.cjs). Try these commands from the repository root with Git and Node 22.23.4 on macOS.

```sh
cd examples/linkarooie-academy/on-call
node record.cjs --check
node check.cjs
node check.cjs --json > /tmp/linkarooie-shift.json
node --test action.test.cjs
```

The recorder makes three commits in a temporary repository. Each changes the strategy supplied to the same assertion. The commit IDs and exit codes in [builds.js](builds.js) are reproducible. Run numbers, status events, rejected delivery and time are simulated. The CLI records one metadata read per poll and a separate inspection when the case needs it. The local MCP fixture bundles both in one call.

## Ask once

First check the candidate and observed IDs yourself. A green result on another revision cannot reverse the decision. Open **Inspect the last handoff** and read the exact counts. To ask an investigator, copy the text into an authorised session. No prompt is sent from this page.

[OpenCode’s code action](https://opencode.ai/docs/build/api) uses saved state and can omit a send. The test targets 2.6.1 and runs locally. Use `node action.cjs` to inspect the JSON. For an isolated host with an approved local MCP connection named `lesson`, the command is `node /absolute/path/to/on-call/reader.cjs`. Confirm that the server lists only `read_status`. It accepts one integer called `poll`, from 0 to 10. The action calls `tools.lesson.read_status`. Check the local tests again when the host changes. Stop on a tool, state or delivery mismatch.

For manual practice only, `node action.cjs --lesson-clock` prints the same action with a five-minute jump per trigger. Use it only with the fictional reader. Eleven manual runs cover the shift in order, including recovery after two unavailable results. The ordinary export uses the host clock. Keep its polls five minutes apart so the backoff can expire.

OpenCode 2.6.1 checks the tool name before it accepts an action. Keep the reader call direct. Passing the whole tools object to a helper worked in Node but the host rejected it. In a disposable host with a loopback test inbox, the first red check reached the inbox and both repeated failures stayed quiet. The inbox returned a fixed acknowledgement. No model or CI provider ran.

The browser clock models eleven checks. Asking on every poll would request eleven investigations. The watcher attempts two sends, the first is rejected and the second reaches the simulated investigator. The next red stays quiet. The local exercise uses zero model tokens, runner minutes and hosted scheduler calls. Live inference, delivery and hosted costs are unmeasured.

A hosted trial needs a separate eligible lab PR, a configured Depot runner, a read-only GitHub connection and authority for unattended actions and model usage. Match the PR head to the required job and keep the workflow, job link, attempt and assertion alongside the repair. Stop the watch before resetting it. The local reader cannot observe a real PR and the exercise never installs a schedule.

## Facilitator key

1. Ask which customer the developer checked. If the group stalls, write Fern A and Moss A side by side.
2. Run 102 counted Fern twice and Moss zero times. The second workspace lost its first A. The failure at minute 10 did not reach the investigator. At minute 15 it did. Run 101 is older. A rate limit or refusal tells you nothing about a repair.
3. Run 103 counts by workspace and event ID. Verify the base result of 2 and 1. Ask for a prediction before showing Fern C. The new result is 3 and 1. The next quiet poll adds no further investigation. Review other required jobs before shipping.

## Try to disprove the diagnosis

Suppose Moss sends A first. Which customer loses a click now? Make a prediction before running the last check in `node --test action.test.cjs`.

The [recorded failure](https://github.com/loftwah/depot-educator-lab/blob/779d2496d6784d1858686b2a8a8b994263aba272/examples/linkarooie-academy/on-call/builds.js#L18-L23) came from the same assertion as the [recorded repair](https://github.com/loftwah/depot-educator-lab/blob/779d2496d6784d1858686b2a8a8b994263aba272/examples/linkarooie-academy/on-call/builds.js#L33-L38). Those links open local test results preserved in Git. The classroom run numbers do not identify hosted jobs.

With one shared list of event IDs, the first workspace to send A keeps it. Moving Moss first takes one click away from Fern. After the repair both orders give Fern two clicks and Moss one. Counting every delivery would give Fern three because it retried A.

Repeat the recording and the scheduler check when the assertion, fixture, tool response or OpenCode version changes. Compare the actual request with the prompt in the ledger. Record how many checks needed an investigation and how many reached the receiver. Keep separate counts for model calls, local reads and hosted runner time.

## Check the delivery order

Run these from the repository root with Node 22 or newer.

```sh
node examples/linkarooie-academy/on-call/hosted.cjs
node examples/linkarooie-academy/on-call/hosted.cjs transfer
node --test examples/linkarooie-academy/on-call/hosted.test.cjs
```

The [first GitHub run](https://github.com/loftwah/depot-educator-lab/actions/runs/52219128767) counted the retry once for Fern and kept Moss’s click. The [next run](https://github.com/loftwah/depot-educator-lab/actions/runs/52219186933) used the event ID alone. Fern’s numbers still looked right. Moss lost the click because Fern happened to arrive first.

Reverse the order and Fern can lose a click instead. The test tries all 12 distinct orders of the first four deliveries, then all 60 orders with Fern’s new event. Check the workspace and event ID together. A missing or empty strategy must fail even when the interactive command would normally print help.

These runs used a standard GitHub-hosted Ubuntu runner. They checked the public exercise on the isolated `lab/tenant-check` branch. The [workflow](../../../.github/workflows/tenant-counts.yml) takes no token permissions, has no schedule and skips other branches. It does not run Depot, send a prompt or release a product.
