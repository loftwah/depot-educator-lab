# The extra event

[Teach this example offline](speaker-exercise.md) · [Plan a timed demonstration](CFP_AND_SPEAKING_PLAYBOOK.md). These are source materials for a future class. The public Academy starts empty.

[Offline edition](https://github.com/loftwah/depot-educator-lab/releases/download/linkarooie-academy-v12/linkarooie-academy.html) · [Programme evidence](https://github.com/loftwah/depot-educator-lab/issues/49)

Fern receives A, A, B. Its database stores A and B, but its daily report reads three. Follow that count from the merge check to the report. Each checkpoint asks for a decision, shows the consequence, offers a changed case and exports a handoff. The browser replays practice inputs. The Java worker’s Kafka and Postgres results have their own transcript.

| Priority and issue | First action and deliverable | Source, owner and evidence |
| --- | --- | --- |
| P0 [#74 CI](https://github.com/loftwah/depot-educator-lab/issues/74) and [#75 course](https://github.com/loftwah/depot-educator-lab/issues/75) | PR author, first visit. Correct Fern’s daily count without dropping B or Moss’s A. Keep red, green and a transfer result. | [Spring worker](https://github.com/loftwah/spring-boot-microservices-lab/pull/3), [pinned transcript](../evidence/linkarooie-worker.txt). Java/Docker integration exercised. |
| P1 [#9 execution](https://github.com/loftwah/depot-educator-lab/issues/9), [#12 economics](https://github.com/loftwah/depot-educator-lab/issues/12) | CI owner, after the acceptance check. Compare paired attempts, including wasted spend. Send a pilot or keep record. | [AWS Java check and image handoff](https://github.com/loftwah/aws-lab-java/pull/7). Local smoke observed; provider prices and timing in this unit are synthetic. |
| P1 [#115 dispatch](https://github.com/loftwah/depot-educator-lab/issues/115) | Release on-call, after the runner decision. Name the failed boundary before changing capacity. First case has a workflow run but no job; the transfer reaches a runner and waits. | Two eight-second faceless openings, captions, `checks.js` fixtures and the [vertical CTA](../academy/linkarooie/dispatch-cta-9x16-v1.mp4). Synthetic only; no provider run or real runner was changed. |
| P1 [#76 controls](https://github.com/loftwah/depot-educator-lab/issues/76), [#50 Spring](https://github.com/loftwah/depot-educator-lab/issues/50) | Release reviewer, after CI. Compare approved and candidate digests. Keep an approval or a hold and rollback target. | [Offline evidence review and transfer](../examples/linkarooie-academy/CONTROLS.md). Vendor tenant enforcement remains pending. |
| P1 [#77 BI](https://github.com/loftwah/depot-educator-lab/issues/77) | Analyst, after the worker. Reconcile model refresh, count and viewer rows. Export the review decision. | Worker evidence plus the local report fixture. Fabric deployment and viewer-role proof remain pending. |
| P2 [#17 promotion](https://github.com/loftwah/depot-educator-lab/issues/17), [#20 portability](https://github.com/loftwah/depot-educator-lab/issues/20) | On-call engineer, after the digest gate. Detect a false green at the service and verify the last-good image. | [DevOps Refresher rollback and validator](https://github.com/loftwah/devops-refresher/pull/20). Credential-free ECS/EKS decisions exercised; the demo-node-app is a separate workload. |
| P2 [#18 Vercel](https://github.com/loftwah/depot-educator-lab/issues/18), [#52 multicloud](https://github.com/loftwah/depot-educator-lab/issues/52) | Hosting owner, after rollout. Reject a stale link or a plan for the wrong environment. Give support the revision, destination and owner. | Local preview-receipt exercise, existing [TanStack browser rehearsal](../evidence/linkarooie-browser-20261205). Live Vercel/cloud rollouts and cleanup remain pending. |
| P2 [#27 workshop](https://github.com/loftwah/depot-educator-lab/issues/27), [#51 prompts](https://github.com/loftwah/depot-educator-lab/issues/51), [#33 Release Desk](https://github.com/loftwah/depot-educator-lab/issues/33) | Facilitator, after opening the course offline. Hand the next person an attempt receipt and explain who owns the release. | [Facilitator kit](LINKAROOIE_WORKSHOPS.md), [browser evidence](../evidence/linkarooie-academy/), [independent replay issue](https://github.com/loftwah/depot-educator-lab/issues/2). |

The initial CI case includes [editable event trays](../academy/linkarooie/linkarooie-trays-v1.excalidraw). The figure groups all four deliveries by tenant. The course also shows the same inputs as text. Both the figure and editable download are embedded in the offline edition. The fresh case displays its own new input. [Recipe and comparison](https://composer.loftwah.com/demo/examples/event-trays) · [Pinned figure and provenance](https://github.com/loftwah/app-composer/tree/fe055fee738e29d75a7540b893e6b338a616dcff/public/diagrams/event-trays).

The original queue case and CI proof remain at [the Academy index](https://maestro.loftwah.com/depot-academy/). Use the Patch Lab for working-tree verification, Release Desk for extra troubleshooting, and the [lab inventory](LAB_REFERENCE.md) for the provider reference. They do not block the first Linkarooie attempt.

## Follow the release

[The spare ticket](../examples/linkarooie-academy/trays) is a standalone first CI exercise. Start with the disputed count, then decide what the green result covers on the next PR. The downloadable file works offline. Keep live Academy placement separate.

```mermaid
flowchart LR
    A["PR revision + patch"] --> B["GitHub Actions or Depot CI schedules"]
    B --> B2["Workflow run created"]
    B2 --> B3["Job dispatched to a runner"]
    B3 --> C["Runner executes required check"]
    C --> D["Builder produces artefact + digest"]
    D --> E["Registry records digest"]
    E --> F["Independent approval binds digest + environment"]
    F --> G["Deployment owner promotes"]
    G --> H["Operator checks serving revision"]
    H --> I["BI owner checks refresh + viewer scope"]
```

A read-only PR job reports behaviour for its checkout. Publishing jobs use registry credentials and deployment has its own identity. The check author owns the assertion, platform owns the runner, security owns exceptions and the release reviewer owns authorisation. The on-call engineer verifies the response through the service and has the last-good identity ready. The analyst compares the refreshed result against the worker’s grain.

### Which execution layer?

- Keep a quick deterministic check local. Keep GitHub Actions where the incumbent meets its acceptance and economics. Change the runner only when comparable jobs show the work benefits and the repository qualifies. Consider a remote builder when container building is the bottleneck. Compare Depot CI when scheduling, workflow replay or the execution environment is the actual problem. Keep a single promotion owner. [Depot execution choices](https://depot.dev/resources/guides/depot-ci-vs-github-actions-runners) · [Container builds from GitHub Actions](https://depot.dev/resources/guides/how-can-i-speed-up-docker-builds-in-github-actions)
- Price failed and cancelled attempts, storage, transfer and maintenance as well as successful runs. Report queue and run separately. Developer wait is a separate estimate. In the sample, 10 → 7.5 minutes and US$2.00 → US$2.10 earns a bounded pilot. At 6 → 5.7 minutes and US$2.00 → US$2.40, keep the baseline. A real pilot sets its own limits and uses the same revision, acceptance, artefact and cache strata.

### Who holds the release?

| Layer | Example signal | Action and handoff |
| --- | --- | --- |
| SonarQube quality gate | Failed or stale revision gate | Developer gets the required gate on the candidate revision. |
| Snyk dependency result | Mandatory result missing or exception expired | Security reruns the result for this image and scopes any time-limited exception. |
| Wiz exposure signal | Advisory on the intended environment | Cloud security records the exposure and owner. The sample policy allows a scoped advisory to proceed. |
| AD DS / Entra / Vault | Human change role and short-lived pipeline identity | IAM validates human entitlement separately from the federated workload claim, Vault role and expiry. |
| ServiceNow change and registry | Approved ticket references another digest | Release manager gets separate approval tied to the exact image, environment and window. |

These are sample policy rules. They run locally in the course verifier. [SonarQube quality gates](https://docs.sonarsource.com/sonarqube-cloud/standards) · [Snyk](https://docs.snyk.io/scan-with-snyk/snyk-open-source) · [Wiz documentation](https://docs.wiz.io/) · [Vault JWT auth](https://developer.hashicorp.com/vault/docs/auth/jwt) · [Microsoft identity comparison](https://learn.microsoft.com/en-us/entra/identity/domain-services/compare-identity-solutions) · [ServiceNow Change Management](https://www.servicenow.com/products/itsm/what-is-change-management.html)

### Analyst handoff

Read the store at tenant and event ID grain. Use a test copy and compare the filtered report as a viewer, after the refresh for the accepted model revision.

```sql
SELECT tenant_id, COUNT(DISTINCT event_id) AS logical_events
FROM analytics_events
WHERE occurred_on = DATE '2026-12-05'
GROUP BY tenant_id;
```

Record Fern 2 and Moss 1, model version, completed refresh ID and rows visible per viewer. When rolling back a model, restore the last accepted model and report together, refresh, and repeat both the count and role checks. A live walkthrough needs a disposable licensed Fabric test workspace, the deployment owner, distinct viewers assigned to the appropriate roles and a refresh receipt. [Microsoft deployment pipelines and permissions](https://learn.microsoft.com/en-us/power-bi/create-reports/deployment-pipelines-process) · [Row-level security](https://learn.microsoft.com/en-us/fabric/security/service-admin-row-level-security)

### Replay the saved BI decision

The analyst passes the last check by **holding** the report. The total is right, but Fern can see a Moss row. The report owner needs both facts before deciding what to do.

Use Python 3.11 or later and Node 22.13 or later from the repository root. The exercise uses local files and in-memory SQLite. It needs no account. Keep receipts outside the checkout.

1. Run `python3 scripts/export_linkarooie.py linkarooie-academy.html`. Open the file and choose **Reconcile the report**. Predict Fern and Moss separately. Count A once for each tenant. Use the SQL above or run `node examples/linkarooie-academy/replay.cjs bi --verify` to inspect the local tables and queries.
2. Try publishing **Refresh revision** unchanged. Inspect the version and retry. Check **Tenant visibility** and **Repaired report**. Return to **Practice**, reconcile it and choose **Try a fresh case**. Decide which viewer could see the new batch. Choose **Download my receipt**.
3. Run the following command with your download path. Send the resulting reconciliation to your practice partner, keeping your other workshop answers local.

```sh
node examples/linkarooie-academy/replay.cjs bi --review < linkarooie-handoff.json > review.json
```

Exit 0 means you made the correct call in every case. Exit 1 lists missing exercises and marks wrong calls with `correct: false`. Exit 2 means the receipt could not be replayed. Export again from the current exercise. The replay checks the answers and evidence against the pinned synthetic cases. It cannot establish who made the decisions.

**Analyst.** Compare `expected` to `report.rows`, then look at `visible` for each viewer. Under `swapped`, the total of three hides two wrong counts. In `transfer`, the new C raises Fern to three. The report counts agree, yet the Fern viewer sees Moss too.

**Platform engineer.** Hold the refresh at release-41. Restore the accepted release-42 model and report together. Run the refresh again and check both viewers against the same input. In this drill, `repaired` is the reference for the original batch. For the changed batch compare `transfer-leak` with `transfer` in the SQLite verifier. A fresh model alone cannot repair access.

**Report owner.** Name the affected customer and state what evidence would reverse your decision. Record the actual refresh ID and Viewer results separately in an authorised workspace. A local replay cannot produce those records.

> Using the supplied review.json only, show the first mismatch in each case. Compare the model version and the rows visible to each viewer. Give the report owner a two-sentence decision for the changed batch. Name the person who should act and the evidence needed to reverse the decision. Do not publish or change any settings.

To start over, clear the browser exercise under **From PR to release** after saving your attempts. Keep the original download for comparison.

### Platform handoff

| Runtime | Build output and owner | Verify and recover |
| --- | --- | --- |
| AWS ECS/EKS | ECR image at the digest for the configured platform. ECS deploy action or EKS CodeBuild and Helm. | Verify task or workload identity, ready service, routing, then restore the prior task or chart revision. |
| Google Cloud Run | OCI image in Artifact Registry. Cloud Run deployer selects platform and service account. | Inspect ready revision and ingress, probe the service URL, shift traffic to known-good revision. |
| Azure Container Apps | OCI image in ACR. Container Apps deployer and registry pull identity are distinct. | Inspect ready revision and traffic weights, probe ingress, restore previous revision weights. |
| Vercel | Vercel Build Output from a matched project build. One deployment owner uploads it with `vercel deploy --prebuilt`. | Probe the preview for the edited link. Keep one production trigger and restore the previous deployment on failure. |
| Cloudflare Workers | Worker version and static assets built for the Workers runtime. | Probe the signed-out preview URL, then restore a known-good Workers version if needed. |

The local verifier detects a stale preview, wrong architecture, duplicate promotion owner and wrong environment. The cloud routes need their own test tenants and receipts. Use a distinct Terraform state boundary per environment and provider. On a stale plan or lock, hold, recheck the backend and ask the state owner for a fresh plan. Confirm cleanup with the runtime and billing owners. [Vercel prebuilt](https://vercel.com/docs/cli/deploy) · [Cloudflare versions](https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/) · [Cloud Run revisions](https://cloud.google.com/run/docs/managing/revisions) · [Azure revisions](https://learn.microsoft.com/en-us/azure/container-apps/revisions)

## What to replay

Build the offline edition with `python3 scripts/export_linkarooie.py linkarooie-academy.html`. Use Node 22+ for the offline verifier. The full worker command needs JDK 21 and Docker. Browser data stays local and can be cleared under **From PR to release**. There are no accounts or hosted jobs in the browser exercise.

| Benchmark | Adopted practice | This edition's remaining check |
| --- | --- | --- |
| [Boot.dev practice](https://www.boot.dev/practice) | Commit to a guess, run it, see the counterexample, retry, transfer. | Time and unassisted transfer by an independent learner. |
| [Vercel Academy project setup](https://vercel.com/academy/filesystem-agents/filesystem-project-setup) | Name the exact files and commands at the task, keep an optional tutor with a manual equivalent. | A new facilitator can recover a learner who has no local dependencies. |

## Real browser captures

![Signed-out desktop lesson and original artwork](../evidence/linkarooie-academy/desktop-1440.png)

![Offline 390-pixel practice with the clipboard fallback](../evidence/linkarooie-academy/mobile-390.png)

[Wrong count and recovery feedback](../evidence/linkarooie-academy/wrong-attempt.png) · [Original Release Desk feedback](../evidence/linkarooie-academy/release-desk-before.png) · [Corrected feedback](../evidence/linkarooie-academy/release-desk-after.png)
