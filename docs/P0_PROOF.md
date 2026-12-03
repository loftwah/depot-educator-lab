# P0: one working-tree proof

**Local fixture verified; Depot remote unverified; human recording and independent human replay pending.** This starter implements the authorised local fallback. It does not imply a Depot account, paid allowance or remote execution.

The fixture tests a small truth: total elapsed time includes queue time. Synthetic inputs represent 8 seconds waiting and 12 executing; expected elapsed time is 20. The one-line regression returns 12. Actual logs show that assertion failing; the example inputs are not measurements of Depot.

## Non-agent quickstart

Use a clean checkout, Python 3.11+ and Git. No third-party packages are required.

```sh
python3 --version
git --version
python3 scripts/proof.py run
```

The harness creates an isolated local Git repository, commits its synthetic baseline, runs the test, edits one line without committing, runs the same test and restores the line before running it again. Your checkout is not modified. A new `.lab-runs/` directory retains all three logs, patches, source snapshots and `receipt.json`.

```sh
python3 scripts/proof.py verify .lab-runs/<printed-run>/receipt.json
```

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
| 0–10 seconds | Dean / real desk, terminal with source label | “This is the check I want before I commit. This recording is local; I have not verified a Depot run.” |
| 10–25 seconds | Actual revision/runtime, baseline and one-line diff | “The fixture has eight seconds waiting and twelve running. These are synthetic teaching inputs.” |
| 25–45 seconds | Same job fails on `12 != 20` | “I reported execution as elapsed. The test catches the missing queue time.” |
| 45–65 seconds | Restore one line; same job passes | “No new commit and no different test. The smallest fix changes the result.” |
| 65–90 seconds | Unchanged revision, receipt, next command | “The repository includes the commands and failed log. Replay it yourself; the remote path is documented separately.” |

This is a pacing plan, not a claimed recording. Keep proof phone-legible, notifications off, credentials and unrelated tabs out of frame, and music below the voice. Include real face/voice when useful; the terminal carries the evidence. If the actual take exceeds 90 seconds, retain the full uncut source and label the shorter cut as edited. Do not manufacture loading screens, waiting time or results.

Source video, clean master, transcript, SRT/VTT and artifact hash remain pending. AI may prepare captions, diagrams and alternate cuts after real capture; Dean approves exact output bytes. Existing Composer feedback/export limits are documented in [TRANSFER_AUDIT.md](TRANSFER_AUDIT.md); keep the master independent until long-cut support is proved.

## Depot branch: prepared, not executed

The [official CLI reference](https://depot.dev/docs/cli/reference/depot-ci) documents local working-tree submission and one-job selection. A matching `actions/checkout` step applies the uploaded patch. The prepared workflow avoids `continue-on-error` and has only a manual trigger. [Official quickstart](https://depot.dev/docs/ci/quickstart). Documentation is not runtime verification.

Before any cloud invocation, record owner approval for this exact repository, Depot organisation, allowed inputs, job/workflow hash, attempt limit, maximum spend/currency, expiry and stop condition. Confirm existing account/Code Access scope and billing behaviour without exposing credentials. **No authorisation or budget is supplied in this task; do not invoke Depot.** A subscription or trial is not a spending approval.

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
- [ ] Authorised Depot run IDs, only if account/budget approval exists; otherwise remote unverified.
- [ ] Owner approval of the exact film revision and destination before release.

The routine two-minute delivery goal is measured separately from filming. It does not waive critical checks.
