# Facilitate The extra event

[Participant course](https://maestro.loftwah.com/depot-academy/linkarooie#ci) · [Download and open offline](https://github.com/loftwah/depot-educator-lab/releases/download/linkarooie-academy-v12/linkarooie-academy.html) · [Replay record](https://github.com/loftwah/depot-educator-lab/issues/2)

Give participants the course link and the case to start with. Ask them to keep the handoff JSON and one sentence proving why they made the call. Keep this facilitator sheet out of the unaided attempt. The browser needs JavaScript. The offline HTML works without connectivity. For the fast command-line route, use Node 22+. For application proof, use a disposable Spring checkout with Git, Java 21 and Docker. The first Gradle and image fetch needs a connection.

| Kit | Participants and minimum handoff | Agenda |
| --- | --- | --- |
| A · First useful build | New PR author and reviewer. Attempt CI, explain the duplicate and exchange a red/green handoff. | 5 min setup, 5 min browser prediction, 10 min test and repair, 5 min transfer, 5 min debrief. |
| B · Delivery clinic | CI owner and on-call operator. Compare two runs, identify the deployed digest and record a hold or verified recovery. | 5 min setup, 10 min ledger, 15 min source/digest and rollout, 10 min transfer and handover. |
| C · Platform design | Platform engineer, release reviewer and analyst. Agree on the approval authority, verify tenant rows and produce a host decision. | 5 min setup, 12 min release review, 10 min data review, 10 min hosting, 8 min transfer and debrief. |

## Setup check and recovery

```sh
git --version
node --version
java -version
docker info --format '{{.ServerVersion}}'
```

If a tool is missing, keep the participant in the exported lesson and use the recorded transcript. Never count that as a worker executed by the participant. If a learner has a faulty working tree, reverse the fault patch in the disposable checkout and rerun. Restore the course inputs by opening a fresh browser profile or clearing progress. Participants who cannot use the clipboard can select the prompt text. The manual routes are under **Run it yourself**.

## A · PR author and reviewer

Start at **Catch the duplicate**. Ask for a prediction before showing the run. The faulty worker leaves IDs A and B but increments three times. First hint is to compare event IDs and the aggregate. Second hint is to inspect whether the INSERT affected a row. On repair, Fern is 2 and Moss is 1. For transfer, ask what happens when Fern receives C with the same other fields, then have the learner run the changed case. A type-based deduper fails. Take the exact source, red and green and the learner’s explanation.

## B · CI owner and next on-call

For an offline shift with a saved incident receipt and a one-page handover, use [Two greens, no traffic](../examples/linkarooie-academy/watch). Keep the ECS and EKS probe packets separate.

Start at **Keep or trial the runner**, then **Find the failed boundary** and **Find what is serving**. Accept a bounded pilot from the first packet. The second packet is a valid keep decision. If the participant reads only the fastest successful record, point to the cancelled attempt and have them tally the bill. In the dispatch case, the event and workflow run exist but no job was created; replacing the healthy runner cannot repair that. The transfer reaches a runner and waits for capacity, which is a different diagnosis. For the delivery handoff, a direct 200 with no ready service still needs a hold. Ask a different on-call operator to read the [EKS replay](https://github.com/loftwah/devops-refresher/pull/20) and show how the service and last-good digest would prove rollback. Ask them to identify the distinct AWS Java workload before borrowing its receipts.

## C · Release reviewer, analyst and hosting owner

Start at **Read the change approval**. Pass the same source chain through **Reconcile the report** and **Check the preview handoff**. The first change record is for a different digest. Fern’s total can be numerically correct while its viewer sees Moss. A matching preview still cannot authorise a production plan. If the first attempt stalls, each owner reads the source field and expected field aloud. Ask another person to explain the hold and who can resolve it. Record the accepted digest, viewer result, intended runtime and rollback owner.

## Record the independent replay

Ask one new learner and one facilitator who did not write the kit to replay separately. Ask before collecting or sharing any recording. Keep pseudonyms and only necessary experience notes.

| Field | Capture |
| --- | --- |
| Session | Exact lesson version and mode, browser/viewport, kit and role, prior experience |
| First attempt | Choice and raw reason, time to first action, expected result, where they paused |
| Help | Hints used, setup intervention, time per segment |
| Transfer | Fresh case, stated action, evidence and reason, completed or unfinished |
| Handoff | Receipt and what the next role could use, point of confusion, next revision to try |

Score fresh cases 0 for an incorrect action, 1 for a correct action without the relevant evidence, and 2 for a correct action with the evidence. Keep counts and denominator together. Leave scores blank until those sessions happen. The technical browser replay and facilitator run sheet are preparation for #2.
