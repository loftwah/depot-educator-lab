# Which build did the customer see?

A developer refreshes a tab. The latest build is green. Support still owes them an explanation for a timeout.

Use this as a first Maestro exercise. Keep the wrong answer in the handoff. A clean final run alone hides the moment that made the lesson worth making.

## Try the handoff

From a trusted checkout with Git and Python 3.11 or later, run these lines separately. The first two return 1 on purpose. Use a fresh run number if 1 already exists.

```sh
python3 examples/linkarooie-academy/support.py 1 start
python3 examples/linkarooie-academy/support.py 1 try 2 2210 read green
python3 examples/linkarooie-academy/support.py 1 try 3 2210 read scoped
python3 examples/linkarooie-academy/support.py 1 try 4 3902 hold withdrawn
python3 examples/linkarooie-academy/support.py 1 inspect
```

The second attempt has the right job. Its explanation still promises the customer a result from a different build. Attempt three uses Sam’s permission to see the timeout. On the next ticket someone else still has access. Sam must withhold the log.

Compare the [four recorded attempts](../evidence/support-shift/replay.json) with the [content manifest](../evidence/support-shift/manifest.json). The synthetic exercise is the only executable input. Its hash identifies both the source bytes and the artifact. The source revision also pins the surrounding instructions. Check the record with the existing validator.

```sh
python3 scripts/manifest.py validate evidence/support-shift/manifest.json
python3 -B -m unittest discover -s tests -p test_creator_kit.py
```

The draft validates. The separate film publication check stays closed. This package is a local exercise. For a fresh participant, give them [only the starting instructions](../examples/linkarooie-academy/SUPPORT.md) and keep the worked replay out of sight.

## Take another question through the same process

1. Capture the original problem in the approved location. Put a safe reproduction and the smallest observable failure on the existing issue. Keep protected details and rights records with their owner.
2. Copy the [manifest](../templates/episode-manifest.json) and [package checklist](../templates/educational-package.md). Add the learner, command, feedback route, first useful action, denominator, observation window and refresh trigger from the worked example. Pin the source and the bytes somebody actually tried.
3. Reproduce the failure before editing. Try the correction against the same input and a different case. Ask an independent reviewer to [record the replay](../templates/replay-report.md). Preserve any disagreement against the original revision.
4. For a recording, use a quiet room, a display that can show the command and result together, headphones and a tested microphone. Record a short local level check first. Hide notifications, personal paths and unrelated windows. Use only authorised source, music, graphics and voices. Check captions, playback at phone size and the whole soundtrack before asking Dean to review the exact cut.
5. Keep editable media and reviews in Media Studio. Route approved assets through Share. Put a consequential choice in Decisions with the evidence on both sides. Apply the [existing programme](MAESTRO_PROGRAMME.md) and [rights rules](../RIGHTS.md). Publishing requires separate authority for the exact destination. The initial Academy catalogue stays empty.
6. Copy the [weekly sheet](../templates/creator-week.md) into the owning issue or private review space. Recheck when the source changes, access expires or the same problem recurs. Use the [measurement guide](MEASUREMENT.md) to keep technical results, craft and real audience behaviour separate.

## Access by task

| Purpose | Owner | Minimum scope | State for this exercise |
| --- | --- | --- | --- |
| Reproduce the issue | Repository maintainer | Read the public revision and write a disposable local run | Used |
| Review the fix | Technical reviewer | Read the fixture and synthetic handoff | Used for technical replay |
| Correct the example | Repository maintainer | One reviewed source change and its issue receipts | Used |
| Observe a learner | Participant and facilitator | Consent for this exercise and a private replay note | Pending in #2 |
| Review a cut | Dean and each rights holder | Named media revision, licence terms, territory, duration and proposed use | No cut or clearance requested |
| Measure use | Dean and destination owner | Approved aggregate counts for one revision and window | No audience access requested |
| Run a hosted comparison | Account and budget owner | Disposable project, expiry, explicit cap and stop authority | No hosted execution |
| Publish | Dean | Exact asset, destination and expiry | Closed |

An existing integration does not confer a grant. No customer account, support inbox or analytics login is needed for this rehearsal.

## First weekly review

**2026/12/24 Melbourne · 2026/12/23 UTC.** The [support failure](https://github.com/loftwah/depot-educator-lab/issues/33) and [timing feedback](https://github.com/loftwah/depot-educator-lab/issues/2#issuecomment-7996461946) led to one priority. Make the receipt explain what took time.

**Accepted for the exercise.** Keep both clocks. Before the correction, the final check took 0.00042 seconds while 7.72 seconds passed between the start and that decision. We had to subtract timestamps by hand. The corrected receipt now exposes elapsed time. A separate technical replay measured 2.074 seconds since start and 0.00037 seconds checking the answer. A pause counted towards elapsed time. A queue delay and reading time still need different explanations.

**Rejected.** Treating command latency as learner speed. A dashboard would repeat the same error. The issue, command and receipt were enough to diagnose it.

**Unresolved.** Can a person explain the access decision without help? The facilitator owns the next [independent pilot](https://github.com/loftwah/depot-educator-lab/issues/2). Count a first useful result within 15 minutes of a participant’s first start on this revision. Record assisted attempts separately. No participants observed, so the rate is unknown.

One timing observation reviewed, zero outstanding technical blockers on it. One maintained example checked, zero stale. One correction shipped and independently rechecked technically. The synthetic run reached its first result on attempt three. No hosted charges. Local labour, production cost, creative preference and audience effects remain unmeasured.
