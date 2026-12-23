# A green build and a customer still waiting

Sam opens the latest build after a refresh. It passed. Fern still wants to know why the earlier one failed. Find the job the customer saw and check Sam’s permission to read its log. A later customer has a different access history.

Use Git and Python 3.11 or later (tested on 3.13.14). This is a trusted synthetic fixture. It runs entirely on your machine. No provider jobs or charges. Local cost is unmeasured. One writer per run, 12 attempts including the first mistake, 15 minutes. Each command exits. There is no background worker.

From the checkout root, run these commands one at a time.

```sh
shift_lab=examples/linkarooie-academy/support.py
python3 "$shift_lab" 1 start
```

The first command that runs the fixture exits 1. That’s the mistake to repair. Read the event list. Which tab belongs to Fern? Before looking at access, name the job that tab had open before refresh. Now find the latest access event matching both the job and Sam.

Replace `start` with the arguments printed after the ticket. Supply the job number, your action and the reason that explains the consequence. A wrong explanation keeps the case open. An accepted decision opens the next ticket. Finish with `complete`.

<details>
<summary>Stuck on Fern? Show the repair.</summary>

```sh
python3 "$shift_lab" 1 try 2 2210 read scoped
```

Tab F showed 2210 when the customer hit refresh. Sam has a read grant for that job. Its checkout timed out. Job 2211 tells us nothing about that timeout. Adjust the attempt number if you already tried a different answer.

</details>

## Leave a handoff

```sh
python3 "$shift_lab" 1 inspect
```

Redirect that output to a fresh JSON file to carry the ticket evidence, decisions, explanations, identities and timings to another reviewer. Keep the matching script with it. Use `elapsed_since_start_s` for wall time including pauses between attempts. `decision_s` covers opening the local database through the decision, excluding interpreter startup, commit and printing. Git identifies the checkout. The script hash identifies the actual code.

An uncertain attempt? Inspect first. Repeating the same run and slot with the same answer returns the recorded decision. A different answer needs the next slot. Start again with the same run number to see the original failure and current prompt. To stop, replace `start` with `stop`. This revokes further attempts. Inspection stays available.

After expiry, cancellation or exhaustion, use a fresh number from 1 to 99. Keep the old receipt. A restore would start a new environment with supported saved files. No running process carries over. Remove only your own closed run’s database under `.lab-runs` after saving its handoff. This local exercise assumes an ordinary checkout you control. Editing its database invalidates the evidence. It grants no access to customer logs.

[Practise the support shift in two private training rooms.](TEAM.md)
