# Whose build can Sam open?

Two teams teach the same [support shift](SUPPORT.md). The Blue shift can read an older build. Gold has lost its grant. If both teams follow the newest green build, both answer the wrong question.

## Run the exercise

Use Python 3.11 or later from the checkout root. No installation, network access, cloud credentials or provider fees. The operator supplies local CPU. All identities and work are fictional.

```sh
python3 examples/linkarooie-academy/pair.py
python3 -m unittest discover -s tests -p test_team.py -v
```

Before reading the result, identify the build open before refresh. Does Sam still have permission to read it? Change the proposed answer in a disposable copy of [the client](pair.py) and examine the failed receipt. Keep the check in [support.py](support.py) unchanged. Start the client again to reset both rooms.

The client starts one [stdio service](team.py) and plays the operator, instructor and learner. The trusted operator receives the two temporary admin grants. Each room admits one pair per run. The instructor assigns the task and responds to explicit questions. The learner can request help and submit a decision. Blue has three attempts and Gold has two. Incorrect submissions consume the same budget as correct submissions. A receipt includes the task, adaptation, source hash, Python environment, response, verdict and number of instructor replies. Outside assistance is unknown. No employee comparison is made.

## Interrupt and recover

The server checks the grant on every call and again when queued work executes. Use the tests to follow a queued answer through revocation. A new public revision flags the private adaptation and stops submission. Keep the old source and the approved preview until an instructor checks the replacement.

State expires at process exit. A room admin can export a local snapshot of the records and preview bytes without grants. Keep this with the matching checkout in private storage. The recovery test imports a trusted snapshot into a fresh service, compares the full export and checks that old grants fail. Recovery is for review. Start a new pair with reset, which clears attempts, questions, replies, queued work and pair access. Remove any saved exports separately at the end of the exercise. Never import untrusted snapshots.

## Before a buyer pilot

No buyer has supplied requirements or accepted this design. Every row remains unknown for a real deployment. The exercise covers one English-language pair per room on a single trusted machine. The operator can read both rooms. This is a synthetic service boundary, unsuitable for real customer data.

| Decision | Evidence needed from the buyer |
| --- | --- |
| Identity, SSO, provisioning, roles and audit | Approved role matrix, identity provider and offboarding procedure |
| Private search, storage, residency and subprocessors | Permitted locations, isolation tests and subprocessor list |
| Retention, deletion, export and recovery | Agreed retention period, backup owner and witnessed restore |
| Private dependencies, network access and credentials | Approved sources, connection policy and credential owner |
| Accessibility and languages | Target assistive technologies and locales |
| Costs, incidents, support and procurement | Payer, ceiling, on-call team, service commitments and signed terms |

An authorised pilot would compare a workshop alone with this exercise on the same workload. Record starts, correct decisions, requests for help, repeat blockers and time to an approved change. Keep assistance levels and cohort differences visible. No human results are available.
