# Replay report — copy, then edit

## Who and what was replayed

- Replay ID:
- Episode / proof ID:
- Reviewer identity:
- Reviewer kind: independent human / separate agent / original author
- Prior involvement in implementation:
- Same machine as the author? yes / no / unknown
- Environment, OS/architecture, exact Python and Git versions:
- Repository, source commit and working-tree input digest:
- Instructions revision:
- Started, Australia/Melbourne (`YYYY/MM/DD HH:MM:SS TZ`):
- Started, UTC (`YYYY/MM/DD HH:MM:SS UTC`):
- Finished, Australia/Melbourne (`YYYY/MM/DD HH:MM:SS TZ`):
- Finished, UTC (`YYYY/MM/DD HH:MM:SS UTC`):

## Non-agent command path

From an authorised fresh checkout, using Python 3.11+ and Git. Replace only paths/receipt locations with real observed values; do not execute placeholders literally.

```sh
python3 --version
git --version
python3 scripts/proof.py job
python3 scripts/proof.py run
```

The last command creates a new isolated local replay and prints the actual receipt path. Verify that exact path:

```sh
python3 scripts/proof.py verify PATH_PRINTED_BY_THE_RUN
```

For a manual working-tree demonstration, use a separate disposable checkout/copy so the author's working tree is not changed:

```sh
python3 scripts/proof.py job
python3 scripts/proof.py break
python3 scripts/proof.py job
python3 scripts/proof.py fix
python3 scripts/proof.py job
```

Run manual commands one at a time; do not join them with `&&` or hide the expected non-zero result. Expected job exits are **0, 1, 0**. The middle command fails the named elapsed-time assertion because the demo regression subtracts the execution start instead of the enqueue time. Stop if the command fails for an unrelated reason; record that failure rather than calling it a successful demonstration. No commit, paid compute, remote Depot execution or agent is required for this local path.

## Actual observations

| Step | Actual command | Exit/result | Receipt/log/hash | Help required |
| --- | --- | --- | --- | --- |
| Baseline | | | | |
| Regression | | | | |
| Smallest fix | | | | |
| Same test after fix | | | | |
| Receipt verification | | | | |

- Did the source commit stay the same between the regression and repair?
- Was the failed assertion the expected one, with the test unchanged?
- Did the fixed source restore the intended behaviour?
- What differed from the instructions?
- What explanation or intervention was needed?
- Receipt integrity passed? yes / no / not attempted
- Human comprehension checked? yes / no
- Remote Depot verified? **no unless a separate authorised real remote receipt exists**
- Exact words answering “What was the one thing this taught?”:

## Decision

- Pass / fail / blocked, with reason:
- What this replay proves:
- What it does not prove:
- Confidence (%; judgement and basis):
- Next smallest repair:
- Owner review: pending / accepted exact revision / changes requested

Hashes establish retained-byte consistency; unsigned local records do not prove authorship or rule out fabrication by their creator. A second agent on the same machine is useful reproduction evidence and must be labelled that way, not independent human validation.
