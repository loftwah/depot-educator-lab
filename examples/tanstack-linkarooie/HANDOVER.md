# The correct build and the wrong link

**Support handover.** A visitor can reach the correct profile, read the correct button and still open yesterday's release. We seeded this in a disposable profile. On 24 December UTC, the public [Linkarooie](https://showcase.loftwah.com/) and [Composer](https://composer.loftwah.com/showcase/) profiles both opened signed out at 390 and 1366 pixels and returned HTTP 200. No public link was changed.

**Developer handover.** Hold the preview until the reviewed build and both rendered destinations match. TypeScript accepted every version. The fix in the scratch copy of [main.tsx](src/main.tsx) is one URL.

```diff
-    { title: 'Build and rollback lab', url: 'https://example.invalid/previous-release' },
+    { title: 'Build and rollback lab', url: 'https://github.com/loftwah/depot-educator-lab' },
```

## Replay the call

Start from [4801077](https://github.com/loftwah/depot-educator-lab/tree/4801077600d0b009ed6c5badaf612b40764d9bcd) or a clean main checkout. Node 22.23.4 and pnpm 10.34.4 were used. Run from this directory. Only installation needs network access. The two server runs use the same locked inputs and independent temporary builds. Wrangler 4.164.0 runs on loopback without remote bindings. No vendor account needed.

```sh
pnpm --dir ../workerd-failover/cli install --frozen-lockfile --ignore-scripts
npm ci --ignore-scripts
npx --no-install playwright install --only-shell chromium
npm run verify:browser -- browser-proof/vite destination
npm run verify:browser -- browser-proof/worker destination worker
node handover.mjs replay browser-proof/vite/receipt.json browser-proof/worker/receipt.json
```

For an offline review without installing anything beyond Node, replay the [saved checks](../../evidence/profile-hosting/checks.txt) against the current profile source.

```sh
node handover.mjs replay ../../evidence/profile-hosting/vite.json ../../evidence/profile-hosting/worker.json
```

### Captioned replay

Each [Worker frame](../../evidence/profile-hosting/worker.json) is a 390 × 844 touch capture. The diagnostic text under the links comes from reading the actual anchors. Requests outside the preview were blocked. The same assertions ran by keyboard at 1050 × 650. This verifies the target URLs, without following them.

| Capture | What to notice |
| --- | --- |
| [01 · Stale](../../evidence/profile-hosting/regression-mobile-touch-wrong-link.png) | The first link points at previous-release. Hold despite a green typecheck. |
| [02 · Repair](../../evidence/profile-hosting/recovery-mobile-touch-profile.png) | Both reviewed URLs appear. Compare the JS hash with the [Vite build](../../evidence/profile-hosting/vite.json). |
| [03 · New complaint](../../evidence/profile-hosting/transfer-mobile-touch-wrong-link.png) | Which link changed now? Check both before reading the result. |
| [04 · Recovery](../../evidence/profile-hosting/restore-mobile-touch-profile.png) | Rebuilding the prior good source restored the exact assets and both destinations. |

The transfer changes DevOps Round Robin while leaving the first link correct. Pairing the previous preview with the repaired source separately triggers a revision hold. Both servers reject the stale destination even when checked against its own source. The CLI succeeds when it catches the expected defects. If the previews disagree, check the two receipts' revision and lockfile before rebuilding. Save the browser-proof directory with its captures or remove only your own run. Interrupting a build leaves no promotion receipt. Treat an incomplete run as unknown and start with a fresh output path.

## Your shift as the platform owner

This second exercise models a separate OCI service. The profile above uses static assets. No Worker bundle becomes a container by changing the filename.

The platform team owns a preview change from service-41 to service-42. Only linux/amd64 is qualified here. The state serial is 8. Platform is the sole promotion owner. A healthy service needs a ready revision and HTTP 200 through ingress. Each plan is a small, synthetic Terraform plan summary. None can be applied.

```sh
mkdir -p browser-proof
node handover.mjs case aws > browser-proof/plan.json
node handover.mjs check aws browser-proof/plan.json
```

Expect exit 1 and the field that blocked the plan. Explain the risk before proceeding. In a copy of the exercise file, model what a fresh plan from the correct preview root should contain. Run the check again. Exit 0 means eligible for review only. In real work, discard a wrong plan and regenerate it. Never edit an approved plan into a different environment.

Try gcp and azure in place of aws in both commands. First hint, compare the state key with the target. Second hint, check who may promote and which platform is qualified. The [replay](handover.mjs) checks twelve faults per route including a lock, stale serial, wrong revision, two owners and a wrong-environment apply identity. On a lock, stop and contact the state owner. On drift, obtain the current serial and re-plan. Keep service-41 serving until service-42 has passed review and a live endpoint check.

### Operator key

Each cloud team owns its own preview root, backend and cost centre. The read-only reviewer cannot apply. The named release identity is the platform team's only apply route. No live budget is allocated. Each row is a separate fixture decision, with the [fault and recovery trace](../../evidence/profile-hosting/checks.txt). For all three, no provider plan, apply, rollout, restore, billing check or teardown ran. No cloud resources were created.

| Fixture and state | Pull and workload identities | Release owner action, evidence still needed |
| --- | --- | --- |
| ECR → ECS, aws/preview | [Task execution role](https://docs.aws.amazon.com/AmazonECS/latest/developerguide/task_execution_IAM_role.html) pulls. Task role runs the app. | aws-preview-release must reject the production target. Obtain a preview plan, digest, healthy task revision and load balancer probe. Restore the earlier task definition and verify the path. [AWS exercise](https://github.com/loftwah/depot-educator-lab/issues/20) |
| Artifact Registry → Cloud Run, gcp/preview | [Cloud Run service agent](https://cloud.google.com/run/docs/deploying) pulls. Service account runs the app. | gcp-preview-release must remove the builder's promotion path. Capture digest, ready revision, ingress probe and traffic split. Shift traffic back and probe again. |
| ACR → Container Apps, azure/preview | [Pull identity](https://learn.microsoft.com/en-us/azure/container-apps/managed-identity-image-pull) reads the registry. A separate app identity runs the workload. | azure-preview-release needs the qualified platform. Capture image manifest, readiness, ingress and weights. Restore prior revision weights and retest. |

## Decision for the release lead

**Keep Cloudflare.** The observed fault survives a change of local server. A different host cannot repair a wrong URL. The local [Workers asset configuration](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/) serves the Vite output with a navigation fallback. The existing Composer release owner retains deployment and rollback authority. For a live regression that owner would restore the last verified Worker version and assets and repeat both probes.

**Defer Vercel.** The [alternative preview](https://github.com/loftwah/depot-educator-lab/issues/18) would need a project build producing [Build Output](https://vercel.com/docs/cli/deploy), a matching preview URL and navigation fallback. Adapt Worker bindings and APIs separately if present. Its single project owner would restore the previous deployment and probe both destinations. No Vercel deployment, rollback or cost was observed.

**Defer a builder change.** [Earlier Depot run 77rzgdf7g3](../../evidence/enterprise-tanstack-trial-20261204.json) recorded one second to start and fourteen to finish after starting. That run checked typed routes at f4656bf. Today's local Vite build steps took 81, 52 and 50 ms. The Worker rehearsal built in 77, 55, 53 and 62 ms. Those times exclude browser work and startup. Queue and costs are unknown. No matched hosted or independent runner comparison, cancellation trial, hosted improvement or new spend is claimed. Reopen the decision only with equal inputs, recovery evidence and total costs including retention and cleanup.

**Marking.** Award one point each for the two destinations, matching revision and assets, a single owner with recovery evidence, and a defensible decision with cost limits. Keeping the current host can earn four out of four.

**For a local assistant** — Use this prompt with Codex, Claude Code, Grok Bot or OpenCode. No client-specific operation is required.

> Read HANDOVER.md and the two local receipts. Show the commands before running the offline replay. Ask me which link changed and whether the plan is safe. Return the failed check, fixed source hash, rollback owner and missing evidence. Keep the exercise local. Do not publish, apply, start a remote job or access an account.
