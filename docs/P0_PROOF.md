# P0: one working-tree proof

**Local fixture and Depot trial verified.** The [real trial receipt](../evidence/depot-trial-20261204.json) records one failed and one fixed Depot run from the same public commit. The human recording and independent human replay are pending.

The fixture tests a small truth: total elapsed time includes queue time. Synthetic inputs represent 8 seconds waiting and 12 executing; expected elapsed time is 20. The one-line regression returns 12. Actual logs show that assertion failing; the example inputs are not measurements of Depot.

## Try the repair in your browser

Open **Patch lab → Fix the check** in the offline Academy. Start with the supplied return line and run it. Which timestamp is missing from the calculation?

![The browser editor subtracts started_at and reports 12 instead of 20 for the queued job.](../evidence/missing-eight-seconds-visual/editor-red.png)

<details>
<summary>Compare your repair with the passing run</summary>

![The corrected editor subtracts queued_at and all four browser arithmetic cases pass.](../evidence/missing-eight-seconds-visual/editor-green.png)

Check the later queue origin as well. When the job queues at 4 and finishes at 20, elapsed time is 16. The desktop and mobile captures come from the offline browser exercise. The command-line section below runs the separate Python suite. [Capture receipt](../evidence/missing-eight-seconds-visual/receipt.json)

</details>

## What the human proof adds

Dean records one continuous take showing the source revision, the failing assertion after an uncommitted edit, and the same check passing after he restores the line. The take gives viewers a failure they can recognise and a command they can try. The logs already establish the job results.

A second person then starts from the take and the pinned instructions and attempts the local replay without Dean or an agent stepping in. Capture their first point of confusion, elapsed time, result and one-sentence explanation in the [replay report](../templates/replay-report.md). Ask for their explanation after they finish, before offering your own.

## Non-agent quickstart

A job queues at second 0, starts at 8 and finishes at 20. Before you run the test, predict which two numbers you’d subtract to tell someone how long they waited for the result.

Start in an empty directory or a clean checkout. You’ll need Python 3.11+ and Git. If your shell shows an older Python, use a supported executable such as `python3.13` in the commands below. No third-party packages are required.

```sh
(
  set -eu
  python_bin="${PYTHON:-python3}"
  "$python_bin" --version
  if ! "$python_bin" -c 'import sys; sys.exit(sys.version_info < (3, 11))'; then
    printf '%s\n' 'Python 3.11+ is required. Set PYTHON to a supported executable.' >&2
    exit 1
  fi
  git --version

  if [ ! -f scripts/proof.py ] || [ ! -f examples/working-tree-proof/test_app.py ]; then
    git clone https://github.com/loftwah/depot-educator-lab.git
    cd depot-educator-lab
    git checkout --detach ff99d6c719ce07f908517912506b1429e00b721f
  fi

  mkdir -p .lab-runs
  replay_dir="$(mktemp -d .lab-runs/replay.XXXXXXXX)/proof"
  "$python_bin" scripts/proof.py run --output "$replay_dir"
  "$python_bin" scripts/proof.py verify "$replay_dir/receipt.json"
  printf 'Verified receipt: %s/%s/receipt.json\n' "$PWD" "$replay_dir"
)
```

The harness creates a temporary Git repository and commits a synthetic baseline. It runs the same four tests three times. Expect exit codes `0` for the baseline, `1` after a one-line edit and `0` after the repair.

Open the directory containing the printed receipt. Compare `regression.patch` with the failed assertion in `regression.log`. Where did the missing eight seconds go?

<details>
<summary>Reveal the calculation</summary>

The edit subtracts the start time. That gives 20 − 8 = 12 seconds of execution. The person waiting for the result also spent eight seconds in the queue. Subtract the queue entry time to get 20 − 0 = 20 seconds.

</details>

Try the same calculation on the [App Composer build receipt](../evidence/depot-trial-20261204.json). Find run `bhc3jd82t3`. Which interval includes the queue? Check your answer against the recorded execution and elapsed times.

Keep the failed log. The verifier checks hashes, actual exit sequence, named failing assertion, unchanged fixture commit and restored source. It is an unsigned local integrity check, not an authenticity attestation or independent human approval.

The fixture was also replayed on macOS Arm with Python 3.13.14 at **2026/12/04 02:35:29 AEDT (Australia/Melbourne) / 2026/12/03 15:35:29 UTC**. The local receipt verifier accepted the exits 0, 1 and 0 and the unchanged test reported `12 != 20` in the regression. Source inputs were hashed as `dac6e9820af76f72cd56b2b2a567998cd54cee623c140f69ff263f72775b765f` at lab revision `73a68e0`. The retained local receipt SHA-256 is `2246974ee1612ec6381de6668fb3de27b421c212ff7e6b337481bb6d06782c25`. This provides a machine replay on another OS. The human recording and independent human replay are still pending.

## Manual working-tree path for filming

In a fresh disposable checkout, run these **one at a time**. The middle job deliberately exits with code 1; do not combine the sequence with `&&` or an early-exit shell setting.

```sh
git rev-parse HEAD
python3 --version
python3 scripts/proof.py fingerprint
python3 scripts/proof.py job
python3 scripts/proof.py break
git diff -- examples/working-tree-proof/app.py
python3 scripts/proof.py job
# Expected: test_elapsed_includes_queue fails, AssertionError: 12 != 20.
python3 scripts/proof.py fix
python3 scripts/proof.py job
git rev-parse HEAD
git diff --exit-code -- examples/working-tree-proof/app.py
```

`break` and `fix` replace only the exact known demo line and refuse unrelated edits. They do not commit. If interrupted after `break`, run `fix`; never reset unrelated work. The same four tests run every time. The same `job` command runs in the prepared Depot workflow.

## Capture plan: 60–90 seconds, actually uncut

| Segment | On screen | Natural spoken guide |
| --- | --- | --- |
| 0–10 seconds | Dean / real desk, terminal with source label | “This is the check I want before I commit. This recording shows the local check. The linked receipt shows the Depot trial.” |
| 10–25 seconds | Actual revision/runtime, baseline and one-line diff | “The fixture has eight seconds waiting and twelve running. These are synthetic teaching inputs.” |
| 25–45 seconds | Same job fails on `12 != 20` | “I reported execution as elapsed. The test catches the missing queue time.” |
| 45–65 seconds | Restore one line; same job passes | “No new commit and no different test. The smallest fix changes the result.” |
| 65–90 seconds | Unchanged revision, receipt, next command | “The repository includes the commands and failed log. Replay it yourself; the remote path is documented separately.” |

Use a phone-legible terminal, turn off notifications, keep credentials and unrelated tabs out of frame, and capture clean spoken audio. Include Dean on camera where it helps the viewer. The terminal carries the evidence. If the actual take exceeds 90 seconds, retain the full uncut source and label the shorter cut as edited.

Source video, clean master, transcript, SRT/VTT and artifact hash remain pending. AI may prepare captions, diagrams and alternate cuts after real capture; Dean approves exact output bytes. Existing Composer feedback/export limits are documented in [TRANSFER_AUDIT.md](TRANSFER_AUDIT.md); keep the master independent until long-cut support is proved.

## Depot CI trial: failed then fixed

The [official CLI reference](https://depot.dev/docs/cli/reference/depot-ci) documents local working-tree submission and one-job selection. A matching `actions/checkout` step applies the uploaded patch. The prepared workflow avoids `continue-on-error` and has only a manual trigger. [Official quickstart](https://depot.dev/docs/ci/quickstart). Documentation is not runtime verification.

Before any cloud invocation, record owner approval for this exact repository, Depot organisation, allowed inputs, job/workflow hash, attempt limit, maximum spend/currency, expiry and stop condition. Confirm existing account/Code Access scope and billing behaviour without exposing credentials. The observed pair ran under an explicitly requested free trial. New jobs must fit the owner’s current scope and budget. A trial does not approve paid use.

After that gate is satisfied, check the actual installed CLI version and help. Do not silently install a different release, import secrets or grant broad access. The prepared command is:

```sh
# ONLY IN THE APPROVED DEPOT LANE AFTER THE GATE ABOVE.
depot --version
depot ci run --workflow .depot/workflows/proof.yml --job proof --follow
```

Introduce the one-line working-tree regression, retain the failed provider run, fix it and retain the passing run. No push is needed to trigger this path. Each invocation uploads a new patch: inspect the diff and untracked files first so unrelated material is not sent. A committed workflow is not a completed run.

For each actual returned run ID, retain the provider record, status and logs, using installed help to confirm the commands:

```sh
depot ci run show <actual-run-id> --output json
depot ci status <actual-run-id>
```

Use the actual returned dashboard URL, never an invented URL. Keep the local receipt intact and create a separate [provider/benchmark receipt](../templates/benchmark-run.json). Include exact lab commit **and** working-tree input/patch hashes, workflow hash, job identity, actual Python/Git/Depot versions, observed runner/hardware, queue/execution/elapsed timing, observable cache conditions and actual cost or unknown. Compare the job-emitted input hashes to the submitted tree; green alone does not prove the patch ran.

If execution exceeds the clip target, retain its full duration. If access or budget is unavailable, ship the runnable local fixture and label **remote unverified**. No speed claim is needed for this lesson.

## Agent-assisted path

Give an agent this bounded task in a disposable checkout:

> Read AGENTS.md and docs/P0_PROOF.md. Run the existing local proof.py job, introduce only the documented regression, preserve the failure, fix the same line and rerun the same job. Report source/input hashes, the failed assertion and what remains unverified. Do not change the test, commit, push, invoke Depot, inspect credentials or publish. Finish with the fixed file and show the non-agent commands.

The same evidence must work when a human runs the commands. Use the [independent replay template](../templates/replay-report.md). A second agent's same-host replay is machine QA, not human or cross-platform validation.

## Completion

- [x] Local regression executed with retained failure and unchanged baseline commit.
- [x] Non-agent path and manual one-job Depot workflow prepared.
- [ ] Actual human capture and transcript/captions with hashes.
- [ ] Independent human replay and feedback on the lesson.
- [x] Authorised Depot trial run IDs, with source and result in the [trial receipt](../evidence/depot-trial-20261204.json).
- [ ] Owner approval of the exact film revision and destination before release.

The routine two-minute delivery goal is measured separately from filming. It does not waive critical checks.
