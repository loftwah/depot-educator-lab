# Does Depot improve App Composer's build loop?

**Workload:** App Composer's existing `pnpm build`, the build stage in the guarded Cloudflare release path. It checks generated sources, builds the actual Astro/EmDash Worker output and runs a publication guard. The experiment ends with verified build evidence available to the requester. The production deploy and Cloudflare runtime stay outside the job. App Composer is a useful real workload with observable installation and build stages. Their presence does not establish that build time is the bottleneck for its developers. [README at the pinned revision][composer] · [Release build stage][deployment] · [#12](https://github.com/loftwah/depot-educator-lab/issues/12) · [App Composer pilot #1466](https://github.com/loftwah/app-composer/issues/1466)

## Three comparison lanes

| Lane | Design | Question it answers |
| --- | --- | --- |
| Existing baseline | Disposable clean checkout of pinned public main on the normal local macOS Arm workflow. Run the existing frozen install and build. Reuse its package store on repeat runs. | Does moving this job off a developer's machine improve time to verified output enough to be useful? |
| Competent DIY | Native Linux Arm job on a self-managed worker or VM. Start from the pinned Node image below and the same commands. Use a persistent SSD-backed pnpm store keyed by OS, architecture, Node, pnpm and lockfile. Keep a warm worker/image for repeat jobs, bound concurrency and apply retention. | How does Depot compare against a team that already knows how to keep dependencies hot and operate the job? A local Linux rehearsal qualifies the job shape. A provisioned remote DIY service and its costs are separate evidence. |
| Candidate | One non-deploy **Depot CI** Linux Arm job in an isolated evaluation repository. Fetch the public Composer revision, provision the same toolchain, run the same checks and return a bounded receipt. Use a scoped persistent store for repeat runs. | Does the managed setup justify the time, cost and operating trade-offs against the alternatives? |

**Mechanism experiment:** within one host, runner image, toolchain and version, change only the pnpm store state. For a cross-service mechanism claim, additionally match native architecture, CPU model/effective limits, memory, disk, region/network and the start/end boundaries. Keep unmatched hardware or unavailable cache observations visible. The macOS/local and Linux/remote lanes are practical configurations with different operating conditions.

**Practical buying comparison:** choose the real configurations and agree a feedback budget or service target in advance. Compare cost per verified change, end-to-end developer wait, reliability and operating overhead. Choose how frequently developers use the workload and how much concurrent demand to model. Extra compute, prewarmed workers or faster disk are fair in this comparison when their cost is included. Decide whether to keep local, DIY or Depot from observed evidence. [Measurement contract](MEASUREMENT.md#comparison-rules)

## Reproduce the local baseline

Use Git, Bash, shasum, Node **26.14.0**, and pnpm **12.25.1**. The [runner](../examples/composer-build-comparison/run.sh) creates and cleans a disposable checkout of public commit [`f59f89b0f442184ad00fb5dc2ae99e48fa4ccf1a`][composer]. Use an explicit temporary home with no Cloudflare or Depot credentials and the public registry. For initial setup, clone the public Composer repository once or use an existing clone that contains the pinned public revision. Keep the same clean build check in every lane. Public dependency downloads and enough local disk for the source, store and build are required.

```sh
# From this lab, set composer_clone and tools_path to absolute local paths.
# tools_path puts the pinned Node and pnpm binaries before your ordinary PATH.
study=$(mktemp -d "${TMPDIR:-/tmp}/composer-build-study.XXXXXXXX")
mkdir "$study/home" "$study/receipts"
for condition in cold warm; do
  env -i PATH="$tools_path:/usr/bin:/bin" HOME="$study/home" \
    bash examples/composer-build-comparison/run.sh \
      "$composer_clone" "$study/store" "$study/receipts/$condition"
done
```

Keep the needed receipt files, then remove the study directory you created. Record the cost and elapsed time of bootstrapping Node/pnpm and obtaining the initial Composer source separately. The runner's elapsed boundary begins immediately before its fresh checkout and ends when the artifact smoke check returns. The local comparison includes the same publication verifier in both lanes, once during the build and once when verifying the output. Published local observations use that exact boundary. The remote submission-to-receipt measure additionally includes provider queue, provisioning and client retrieval. Match the remote DIY boundary before comparing it with Depot.

### Rehearse the DIY job

Use a native Linux Arm worker with Git, Bash, shasum and the same Node and pnpm versions. The following rehearsal uses 4 CPUs and 8 GiB on a local Arm VM with Docker. The pinned Bookworm image supplies Node. The public source and pnpm are prepared once, outside the individual attempt timings. An approved remote worker should expose its own setup time and retain its scoped warm store for subsequent jobs.

```sh
receipt_root=$(mktemp -d "${TMPDIR:-/tmp}/composer-build-receipts.XXXXXXXX")
docker run --rm --platform linux/arm64 --cpus 4 --memory 8g \
  --mount "type=bind,source=$PWD/examples/composer-build-comparison,target=/harness,readonly" \
  --mount "type=bind,source=$receipt_root,target=/receipts" \
  node@sha256:2676ec44a448a636849bf356af0c5779171f5c0cf74d693ac961c9a62612f781 \
  bash -ceu '
    revision=f59f89b0f442184ad00fb5dc2ae99e48fa4ccf1a
    export HOME=/tmp/study-home npm_config_registry=https://registry.npmjs.org
    mkdir "$HOME"
    git init --bare /tmp/public-composer
    git -C /tmp/public-composer -c protocol.version=2 fetch --depth 1 \
      https://github.com/loftwah/app-composer.git "$revision:refs/heads/pilot"
    npm install --prefix /tmp/toolchain --no-audit --no-fund pnpm@12.25.1
    export PATH=/tmp/toolchain/node_modules/.bin:$PATH
    for condition in cold warm; do
      bash /harness/run.sh /tmp/public-composer /tmp/study-store "/receipts/$condition"
    done
  '
```

Keep the receipts you need and remove the temporary receipt directory when finished. For the practical DIY service, record real CPU/network/disk availability, the warm worker's cost when idle, the cost and owner of patching and cache management, and startup when scaled to zero. Use a dedicated cache volume with finite retention and authenticated job submission rather than an unbounded public runner.

## Cache, correctness and measurement

| Condition | Setup and evidence |
| --- | --- |
| Cold pnpm store | Brand-new empty store for the locked project, fresh checkout and no node_modules. Retain the store-at-start line and pnpm counts for resolved, downloaded, reused and added packages. Registry/CDN or OS caches remain unknown. |
| Warm pnpm store | Fresh checkout with identical lockfile using the exact store populated by its paired cold attempt. Retain reuse/download counts. A second run alone does not establish a hit. |
| Invalidated store key | Preserve the warm store and pass a new, empty store path or approved cache key. Keep the same source and equivalent outputs. This simulates a cache-key rollover. A source-only edit should retain the dependency key. Treat actual lockfile and toolchain changes as separate, newly pinned experiments. |

For a local cache-key rehearsal, seed the declared store, then pass a new nonexistent store path to the runner with the same source and toolchain. Check the second install's download and reuse counts. To exercise a deliberate failure, put a pnpm shim ahead of the pinned binary on PATH that adds the explicit `--offline` flag only to `pnpm install`. Give the runner a fresh home and store. Retain the expected install failure and confirm the build stage was skipped. Select the real pinned binary again and repeat into a fresh receipt directory using that same store. Use the CLI flag for this drill. The environment-only setting did not take effect in the local trial.

A successful build must use the declared clean revision and all pinned inputs, finish the existing build and publication verifier, produce the server entry and client directory and omit local secret files. Record exit codes and the entry hash. Entry bytes may differ across builds. Check the expected output paths and passing guard for this build-only acceptance, and establish semantic equivalence separately with one controlled preview if later promoting it. Keep source tree and patch hashes, platform/image and resource limits, exact Node and pnpm, command timestamps and raw attempt phases. Never copy private environment values.

Capture all attempts, including failed, cancelled and retried jobs. After approval, do one cold/warm feasibility pair before increasing sample count, then pair up to five per condition if the evidence will change the decision and the cap permits it. Balance order over independent seeded stores, or register cold preceding warm when measuring the same store. Report each attempt and median and spread per observed state. Five pairs do not establish stable tail latency. Verify failure handling with one intentionally unsuccessful run in the isolated lane within the approved cap, retain the failure and then confirm the unchanged command recovers on clean inputs. Use the [attempt template](../templates/benchmark-run.json).

For a provider/DIY service receipt record the same trigger-to-retrieval boundary, enqueue to start, setup (image provisioning, source transfer/checkout and dependency installation), the build and validation stages, and proof artifact upload and retrieval. Preserve native timings and explain overlap or unavailable stages. Preserve cancellation confirmation and billed usage after cancellation. Do not use local timings to fill a missing provider field.

## Cost worksheet

Choose one currency and observation window. Use actual invoice exports or metered receipts, with approved estimates in a separate column. Include every attempt's attributable charge once, even if the attempt produced no result. Keep plan allocation and marginal charges visible so included credits do not count twice.

| Input | Fill from | Include |
| --- | --- | --- |
| A. Compute and orchestration | Metered entries or apportioned VM bills | Job setup/queue where billed, successful/failed/cancelled attempts, retries, provisioned idle time and concurrency. |
| B. Plan, cache/storage and transfer | Bill, allowances and measured bytes | Allocated fixed subscription, storage, registry or artifact transfer, taxes/credits as applicable. For DIY include disk, egress and monitoring. |
| C. Setup and support effort | Operator time log and explicitly agreed labour rate | Initial configuration, patching, capacity planning, incidents and cache cleanup over the same window. Report hours separately before valuing them. |
| D. Successful verified changes | Accepted receipts from the declared workload | Successful outcomes under the stated criterion, deduplicated across retries. |

Infrastructure cost per verified change is `(A + B) / D`. Show `(A + B + C) / D` separately when the buyer wants an operating-cost view. Unknown included charges or a zero denominator leave the relevant result unknown. Keep developer time saved as a stated scenario and reconcile estimates against actual usage before making a purchasing claim. [Depot pricing][pricing] · [Observability][observability]

## Exact missing inputs before a paid or repeated comparison

The [trial receipt](../evidence/depot-trial-20261204.json) already establishes that Dean's existing Depot organisation ran the pinned public Maestro workload. The comparison still needs the inputs below.

1. **Existing account and operator.** Confirm the active plan and named billing owner, permission to read usage, and the actor authorised to start and cancel the comparison. Confirm Code Access covers the exact public repo and source in the new cohort. Use the pinned Composer commit and reviewed lab harness with no production credentials.
2. **Exact job and cache.** Review the [dormant comparison workflow](../examples/composer-build-comparison/depot-ci.example.yml) and record its revision and hash, target job, runner label and effective limits, CLI version and artifact receipt path. The separate trial workflow proved a cold-store build. This comparison workflow adds persistent cache and has its own qualification step. A Depot CI cache disk name is organisation-wide. Choose a unique evaluation name, record which jobs can read or write it, and confirm retention and cleanup with the owner before the first warm pair. Use public dependencies only. [Cache disk rules][cache-disk] · [Depot CI documentation][ci]
3. **Spend and stop.** Record explicit currency, total cap including setup/storage and failures, per-attempt timeout, max runs, concurrency, expiry and an operator who can cancel. Confirm actual plan allowances/multipliers and a billing/usage readout. Determine whether a real cap is enforceable. If the proposed cap cannot be bounded and monitored, reduce the pilot scope or leave it pending.
4. **DIY buying baseline.** Identify an existing approved native Arm VM/worker, owning team, hardware/limits/region, cache volume, usage/billing access and comparable artifact retrieval boundary. If it needs provisioning, the owner must separately approve its cost and shutdown. Define the target feedback budget and expected workload frequency before the paired buying pilot.

If or when approved, initial remote setup is one manual build job using the checked harness, with no production triggers. If the result is uncertain, read back the run and billed usage before retrying. Cancel any remaining attempts, confirm resources stopped, remove only the evaluation store/workspace and recover by rerunning the original local build. The existing deployment workflow stays in use. See the [Depot CLI reference][cli] for actual run IDs, status and logs.

## Observed execution

One build per cache state in each local environment passed the publication and file checks. The observed reuse was in the pnpm store. The build times were similar within each pair and the Worker entry hashes differed. These results qualify the workload and do not establish runtime equivalence or a provider speedup.

| Local lane | Cold install / build / elapsed | Warm install / build / elapsed |
| --- | ---: | ---: |
| Existing macOS Arm | 19.27 s / 30.15 s / 62.62 s | 1.47 s / 30.06 s / 44.87 s |
| DIY Linux Arm rehearsal | 18.31 s / 31.01 s / 65.93 s | 1.19 s / 30.73 s / 50.29 s |

The macOS Arm store-key rollover downloaded all 686 packages from the same lockfile. The separate deliberate offline install exited with `ERR_PNPM_NO_OFFLINE_META` before the build. The online retry downloaded 686 packages and passed the same build and publication checks. These local trials cover a store-path rollover and failure recovery. The hosted comparison still needs separately observed cache and failure conditions.

See the [local receipt](../evidence/composer-build-local.json) for source hashes, observed stages and package-store counters. The local baseline and Linux rehearsal are different configurations. The [trial receipt](../evidence/depot-trial-20261204.json) adds one real cold-store Depot run [using this bounded workflow](../examples/composer-build-comparison/maestro-build-qualification.yml). It passed five contract tests, the build and the output guard. Depot reported 84 seconds from creation to finish, including checkout and tooling. The logged install took 5.98 seconds, build 35.82 seconds and output check 12.41 seconds. The scope and hardware differ from the local attempts. Remote DIY results, hosted warm/invalidated repetitions, provider ranking, independent replay and actual charges remain open.

[composer]: https://github.com/loftwah/app-composer/blob/f59f89b0f442184ad00fb5dc2ae99e48fa4ccf1a/README.md#run-locally
[deployment]: https://github.com/loftwah/app-composer/blob/f59f89b0f442184ad00fb5dc2ae99e48fa4ccf1a/scripts/deploy.mjs#L155-L175
[ci]: https://depot.dev/docs/ci/overview
[cli]: https://depot.dev/docs/cli/reference/depot-ci
[pricing]: https://depot.dev/pricing
[observability]: https://depot.dev/docs/observability
[cache-disk]: https://depot.dev/docs/ci/how-to-guides/cache-disks
