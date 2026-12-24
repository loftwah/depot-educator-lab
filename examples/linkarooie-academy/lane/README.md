# Eight minutes. Where did they go?

Open [the release desk](index.html) from your checkout. Keep the two traces out of sight until you play. A visitor followed an old Linkarooie URL and got stuck on a missing profile. A maintainer has restored one link. The PR takes eight minutes to clear. What would you change first?

**For the engineer** — Inspect the critical path before moving the job. Keep the missing profile check, event, revision and publisher fixed. Use the lab below to see a broken build rejected even when the reviewer approves it.

**For the engineering manager** — Ask how much of that wait a new machine can change. Set a ceiling for a trial, a way back and a named release owner. Keep the current service if nobody can show a gain at the same quality.

## The PR and its actual evidence

The exercise PR is one line in the missing profile branch of [main.tsx](../../tanstack-linkarooie/src/main.tsx).

```diff
       <h1>Profile not found</h1>
+      <Link to="/">Back to the lab</Link>
```

Use Node 22.23.4, npm and a clean checkout. From the repository root run the following. Installation may download dependencies. The checks use loopback. Keep the printed path for every attempt.

```sh
set -eu
proof=$(mktemp -d)
echo "$proof"
cd examples/tanstack-linkarooie
npm ci --ignore-scripts
npx --no-install playwright install --only-shell chromium
npm run verify:route > "$proof/route.log" 2>&1
cat "$proof/route.log"
npm run verify:browser -- "$proof/attempt" > "$proof/browser.log" 2>&1
node ../linkarooie-academy/lane/check.cjs "$proof/attempt/receipt.json" > "$proof/decisions.json"
cat "$proof/decisions.json"
```

The route log should include TS2322 for the intentionally unregistered route. A type check can still pass when a link is absent. Inspect the two dead-end screenshots in `attempt`. The browser test removes only the line above in a temporary tree. Both keyboard and touch reach the missing profile but fail `missing_profile_recovery_link`. It restores the line, rebuilds and retries just that browser scenario. Check the four recovery captures, including the destination after following the link. To retry separately use `npm run verify:browser -- "$proof/retry"` with a fresh output directory. A green **rehearsal** means it reproduced both outcomes. The broken build itself must stay red.

[December 5 receipt](../../../evidence/linkarooie-browser-20261205/receipt.json) records local and Depot CI runs of the personal repository on 365cebfd6d944f480bc22aa92740503206cdbf77. The [manual workflow](../../../.depot/workflows/enterprise-tanstack.yml) installs the same pinned toolkit. Hosted run bhghzcphct recorded Vite builds of 101 and 62 ms against 126 and 45 ms locally, regression then recovery. One pair, different machines, unknown allocated cost. No ranking follows. Save the new pair from your receipt. The verifier compares source, lock, emitted assets and browser results against the historical trial and checks your current revision separately. A changed fixture needs a fresh baseline and review.

Two modelled incumbents, GitHub and Azure, try eight calls each. Find the bad build, no approval, stale revision, wrong artefact, wrong check, competing publisher and duplicate. Each must fail. Only the approved incumbent gets one release decision per case. The record digest covers the ordered asset manifest. This local exercise cannot attest to an external identity, set branch protection or enforce a real registry lock.

## Four ways to run that check

First inventory dispatch events and schedules, reusable workflows and actions, runner image and architecture, fork permissions, OIDC audience and subject, secrets, job edges, cache keys and trust, artefact retention, required check name and issuing app, approval rules and release credentials. Start with read-only manual dispatch on a pinned commit and separate comparison storage. Here the release manager owns the sole existing protected GitHub job in every option.

| Option | Dispatch and execution | Evidence and required check |
| --- | --- | --- |
| Tune GitHub first | GitHub Actions runs the same job. Time checkout, dependency restore and browser setup separately. Cache only validated dependencies keyed on OS, runtime and lock. | GitHub Actions archives both results and reports the existing required check. |
| [Outsource the image](https://depot.dev/docs/container-builds/integrations/github-actions) | GitHub still runs tests. Only the image build goes to a remote builder. Verify context and identity before sending any bytes. | Return the image to the caller for checks. GitHub retains the approved artefact, logs and check. Remote cache is separate. |
| [Change runner](https://depot.dev/docs/github-actions/overview) | GitHub dispatches to an eligible organisation's Depot runner. Validate the actual runner OS and architecture. This personal repo cannot take that route. | Keep GitHub artefacts and required Actions check. Recheck tooling and resource limits. |
| [Change engine](https://depot.dev/docs/ci/overview) | Depot CI dispatches and executes its own manual verification. A local checkout submission uploads work for remote execution. | Trial output here came from Depot logs. Keep the comparison result distinct. The existing GitHub job stays required until its replacement's name, source app, SHA and failure behaviour are explicitly approved and tested. |

A reversible workflow review for the fourth option follows. Copy **only** the independent verification job into a separate file for comparison. Keep the original workflow intact. Use the linked workflow above for pinned action revisions and commands.

```diff
--- .github/workflows/profile.yml (incumbent example)
+++ .depot/workflows/enterprise-tanstack.yml (comparison)
-name: Profile
-on: [pull_request]
+name: Enterprise TanStack verification
+on:
+  workflow_dispatch:
 permissions:
   contents: read
 jobs:
   verify:
-    runs-on: ubuntu-24.04
+    runs-on: depot-ubuntu-24.04
```

No push or PR listener on the copy, no write token and no release job. A `needs` edge cannot cross these engines. If coordination ever becomes necessary, have a trusted incumbent fetch the exact check issuer, commit and digest, reject stale or missing results and atomically reserve the release once. An Actions outage still leaves the required Actions job and protected publisher unavailable. GitHub checkout, PR events and reporting can also be separate dependencies. Hold the release.

**Rollback** — Stop dispatching the comparison. Remove the copy, discard candidate storage and retain the last approved artefact. If a required check was changed in a later rollout, restore and rerun the original job on the current SHA, restore its required name and issuer before retiring the replacement and check that an intentionally broken build still blocks. Never skip review to recover time.

## Compatibility worksheet · 24 December 2026

Recheck the [feature matrix](https://depot.dev/docs/ci/compatibility), [comparison](https://depot.dev/resources/guides/depot-ci-vs-github-actions-runners) and product links above whenever triggers, runtimes, ownership or approvals change.

- **Supported** — Personal and organisation repos for Depot CI, organisation repos for Depot GitHub runners. CI documents manual dispatch, push, pull request, schedules, reusable workflows and internal dependencies. Linux x86 and Arm are available. Runner choices under Actions include Linux, macOS and Windows. Only the personal Linux CI trial above is evidenced here.
- **Unsupported** — CI lists `release` and `issues` triggers as unsupported. Environment names can select secrets. They do not enforce GitHub reviewers, timers or deployment branches. Keep those secrets and approvals in the protected incumbent.
- **Documented ambiguity** — The split in the runner guide steers Mac work to Actions while the current CI overview lists macOS Arm64. Verify entitlement, explicit Depot label, actual platform and toolchain before moving a mobile build. Other labels can map to default Linux.
- **Unverified here** — OIDC trust, private reusable workflows, action runtime compatibility, cache isolation, hosted artefact retrieval, check issuer and rules in your repo. Fork PRs have restricted tokens and no secrets. Never run untrusted changes in trusted `pull_request_target` jobs. Verify schedules in UTC. A daily `0 22 * * *` is 08:00 AEST or 09:00 AEDT **the following day** in Melbourne. Use the date's offset.

## Would another platform change the call?

| Incumbent | What would actually change? |
| --- | --- |
| [Jenkins](https://www.jenkins.io/doc/book/pipeline/shared-libraries/) | Can the existing agent and trusted shared library hand off a build without rewriting the pipeline? |
| [Buildkite](https://buildkite.com/docs/pipelines/clusters/manage-queues) | Is the delay in an agent queue with constrained capacity? A builder cannot run until an agent gets the job. |
| [GitLab CI/CD](https://docs.gitlab.com/ci/runners/) | Which runner tags and protected refs can execute this pipeline? Keep the merge gate while testing one eligible runner. |
| [Azure Pipelines](https://learn.microsoft.com/en-us/azure/devops/pipelines/process/approvals) | Keep the environment checks with the resource owner, including when a YAML branch changes. |
| [CircleCI](https://circleci.com/docs/executor-intro/) | Does the workflow's executor support the image, architecture and tools the job assumes? |
| [AWS CodePipeline](https://docs.aws.amazon.com/codepipeline/latest/userguide/approvals.html) and [CodeBuild](https://docs.aws.amazon.com/codepipeline/latest/userguide/action-reference-CodeBuild.html) | CodePipeline coordinates approval. Replacing a fast CodeBuild action cannot shorten a seven-minute manual review. |

**Azure exercise** — On the image-bound trace, leave the Azure trigger, profile check, artefact store, environment approval and deploy identity in place. Compare one non-publishing build from the same reviewed context and base digest. Pair cold with cold and warm with warm, include transfer, queue and restore, and record cost. Run both profile paths against the candidate. Stop at any output or gate mismatch. In the Azure rows of `decisions.json`, even the good build waits for approval. Only the incumbent may publish once. Drop the comparison on rollback. This map and its eight-minute traces are synthetic. Nobody ran a live Azure or AWS pipeline for this exercise.

**Developer handover** — Your PR needs the missing profile check on the revision under review. Keyboard and touch must both reach the release demo. A passing shadow job cannot clear a failing required check. Open the failed capture, restore the link and rerun the affected scenario.

**Release manager's record** — Keep the incumbent publisher and environment. Compare only the image on the first trace. On the second, ask where the review handoff stalled. Authorise no migration on timing alone. Save the desk's decision file and record first correct calls over attempts, eligible migrations accepted over attempted and unexpected release decisions. An untried migration has no success rate. The lab maintainer is Dean Lofts.

For an assisted replay, give your helper the local worksheet and ask the following.

> Show me the trace and the Linkarooie release contract. Ask me to choose and explain one change before revealing another trace. Challenge my choice with a repository or approval constraint. Check the output, rollback and sole publisher with me. Use supplied evidence only.
