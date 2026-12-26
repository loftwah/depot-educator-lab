# Three questions for the next build

Use Python 3.11 or later. Run `python3.11 examples/choices/briefs.py` from the project root. Read the three proposals before opening Decisions. Each one fits the existing Maestro [newDecision contract](https://github.com/loftwah/app-composer/blob/main/src/lib/portfolio-decision-contract.ts). The command writes JSON to stdout. It needs no account and submits nothing.

## Try the choices

1. **DL-03 · A green build played the wrong song.** Start with [the link that picked Mirrors](https://fm.loftwah.com/album/refined/?file=Mirrors.mp3&at=42). Predict what Play should do. Check the title and position before and after using it. [The repair](https://github.com/loftwah/loftwahfm/issues/199#issuecomment-8002228663) explains why a working player could still fail this exercise. The earlier proposal favoured a cache lab. A release clinic now has a better first question for someone who has just shipped a change. Ask which evidence a build runner can collect and which needs the live site. Try [the Worker case](../clinic/index.html) offline. Revisit if the recording moves.
2. **DL-16 · Who lost a click?** Run `node examples/linkarooie-academy/replay.cjs ci global` and then replace `global` with `logical`. The first run should fail. Which customer gets a different count? The old music proposal needs its own review. The fixture already has a reproducible consequence. Recheck after analytics changes.
3. **DL-39 · Can a guest use your repair note?** Open [the pair exercise](../clinic/workshop.html). Hand the other person your note without talking them through it. A forum would suit people who cannot attend together. Start with the pair because a failed handoff tells us exactly where to revise. No independent participant result has been recorded.

The source maintainer recommends these in order. They cover a first release, a playable story and a guest build. Each can start locally without paid execution. The live music example needs a connection. Value describes what a wrong choice costs the learner. Readiness describes what exists. Confidence is editorial judgement. None is an owner response.

## Replay a partner’s result

For DL-16, open [Maestro Films](https://maestro.loftwah.com/media-studio/films#moss-replay). Download the archived workshop, open **Catch the duplicate** and count each event ID across all tenants. Look for the missing click. Try a different rule, run the changed batch and download your receipt. Check the file in Films or run this from the lab root with Node 22 or later.

```sh
node examples/linkarooie-academy/replay.cjs ci --review < receipt.json
```

Use your downloaded filename in place of `receipt.json`. The command reruns the recorded rules on the two built-in batches. It prints the rule and counts, leaving notes and other exercises out. Share the counts with your partner and keep the file local. Can they explain how Fern goes from two to three while Moss keeps one?

Exit 0 means both batches match. Exit 1 asks for another attempt or the changed batch. Exit 2 means the file is unreadable, over 128 KiB, from a different workshop or inconsistent with the replay. A match establishes what the rule does on these samples. Anyone can edit the JSON. It cannot establish who tried the exercise or what they understood.

## Where the evidence goes

The [Maestro plan](https://github.com/loftwah/depot-educator-lab/issues/29) links [the programme](https://github.com/loftwah/depot-educator-lab/issues/6) and [educator resources](https://github.com/loftwah/depot-educator-lab/issues/13). Follow the issue for the scope of each result.

| Question | Work with a recorded result | Still open at review |
| --- | --- | --- |
| Which problem should we try? | [40 proposals](https://github.com/loftwah/depot-educator-lab/issues/41) and [feedback](https://github.com/loftwah/depot-educator-lab/issues/35) | [Decisions integration](https://github.com/loftwah/depot-educator-lab/issues/30) and [comparative review](https://github.com/loftwah/depot-educator-lab/issues/31) |
| Can someone reproduce the fault? | [Journey](https://github.com/loftwah/depot-educator-lab/issues/32), [replay](https://github.com/loftwah/depot-educator-lab/issues/33) and [guidance](https://github.com/loftwah/depot-educator-lab/issues/40) | [Studio](https://github.com/loftwah/depot-educator-lab/issues/34) and [service integration](https://github.com/loftwah/depot-educator-lab/issues/36) |
| Can another person use the result? | [Team exercise](https://github.com/loftwah/depot-educator-lab/issues/37) and [clinic](https://github.com/loftwah/depot-educator-lab/issues/38) | [Creative production](https://github.com/loftwah/depot-educator-lab/issues/39) |

Keep the handoff under DL-39 until a guest actually tries it. The local replay runs no Clef evaluation and adds nothing to the public Academy.

## Why DL-32 left the queue

The [original question](https://github.com/loftwah/depot-educator-lab/issues/41) asked where a Depot-owned version should begin. All three answers assumed the same sponsor. [Dean's direction on 10 December](https://github.com/loftwah/app-composer/issues/2295) put Maestro first. That rules out the premise. It does not select any of those three answers. Keep Depot as an optional build provider. The [revised map](https://github.com/loftwah/depot-educator-lab/pull/140) now traces a Maestro change to its Worker. The remaining [human replay](https://github.com/loftwah/depot-educator-lab/issues/7) is still due. Reopen the ownership question only with an actual partner proposal.

## Rehearse privately

`python3.11 examples/choices/briefs.py --all` includes 40 proposals for an isolated import test. The history tag keeps superseded assumptions and original recommendations available for comparison. Skip history and reserve items when choosing a brief to send. See [the original rows](proposals.json) for the first recommendation, option A throughout. The second revision changes two recommendations. Each line in [tradeoffs.txt](tradeoffs.txt) contains the gains and costs for one numbered row in A, B, C order.

Use the existing Decisions service for responses. Retry an identical proposal with its original request ID. For a material revision, keep the first receipt, issue a fresh request ID, set followUpTo to the prior brief ID and explain what changed. Keep the original note and revision. For example, “Only if I can try it offline” leaves the choice unresolved. The maintainer should provide the offline Worker case and flag that listening to the live song needs a connection. Return the result to that brief before seeking another choice. Keep private responses out of this repository.
