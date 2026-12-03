# Depot, GitHub Actions and Maestro

**Start local. Use GitHub Actions if it already meets your needs. Try Depot on one slow or awkward job and keep it only if the result justifies the cost.** Maestro can carry the project and its checks across those choices. Each project retains its source, data, destination and release authority.

## The first useful run

The [trial receipt](../evidence/depot-trial-20261204.json) records two real Depot runs of the lab's unchanged assertion and a third run of Maestro's own delivery tests and production build step. Depot applied the one-line uncommitted regression from the submitted working tree. The second run used the same commit and passed after the line was restored. The separate Maestro Arm build passed its output and publication checks. This is hosted execution evidence. The human recording and unaided replay are still #1 and #2. One trial build does not establish a speed or cost win.

| What happened | What it proves |
| --- | --- |
| Lab failed, then passed against the same checked-out commit | The scoped CI job ran, received the intended patch, and reproduced a useful result before commit. |
| Maestro passed five contract tests, installed 685 packages from the registry, built a Worker bundle and passed the publication guard | A real public Maestro workload fits Depot CI on Linux Arm. The job used a build-only path without a production deploy. |
| Maestro’s downloaded check workflow reached the same repository command, then failed on 33 TypeScript errors | Provider setup, revision checkout and locked installation worked. Clean main reproduced all 33 diagnostic locations and codes. The source check itself failed. Report the failed result instead of treating a submitted job as a pass. |
| The signed-in dashboard showed a seven-day trial, and a later plugin read reported two whole sandbox minutes for the account period | The aggregate includes the account's sandbox work. It does not allocate consumption or a charge to these three attempts. |

## Check provider or release destination?

```mermaid
flowchart LR
    P["Project and source revision"] --> C["Chosen optional checks"]
    C --> L["Local"]
    C --> G["GitHub Actions"]
    C --> D["Depot CI"]
    C --> O["Off: record skipped"]
    L --> R["Review evidence"]
    G --> R
    D --> R
    O --> R
    R --> A["Authorised repository release"]
    A --> H["Project's production host"]
```

Maestro provides the owner-facing project and agent handoff, review and evidence. Depot takes on a chosen execution or distribution task. GitHub can continue to own source and review. Cloudflare can continue to serve the app. A finished check records the source, provider, path or job, outcome and receipt. Production has a separate destination, credentials and guard.

| Project mode | Use it when | What starts the work |
| --- | --- | --- |
| Off | You are sketching and can tolerate skips. | No optional check. Keep the skipped status visible. A production release still runs its required checks. |
| Local | Feedback is quick, work must stay on your machine, or you want a reliable fallback. | Your terminal or chosen agent invokes the app's existing command. |
| GitHub Actions | GitHub events, required checks, review, environments or existing Mac/Windows jobs already work well. | GitHub schedules a repository workflow. Standard hosted runners are free for public repositories under GitHub's documented conditions. Verify private/larger runner usage separately. [Workflow overview][gha] · [Billing][gha-billing] |
| Depot CI | A specific recurring Linux workflow benefits from remote working-tree checks, cache, easier recovery or measurable time savings. | Depot runs the compatible workflow on its own Linux compute. GitHub can remain the source host. Check compatibility and use a scoped repository. [Depot CI][ci] · [Compatibility][compat] |
| GitHub Actions with Depot runners | You want GitHub orchestration and want to change just the eligible job's machine. | Use a supported Depot label in the GitHub workflow after connecting an eligible organisation-owned repository. This runner product offers Linux, macOS and Windows. A repository owned by a personal GitHub account can use Depot CI instead. [CI versus runners][runner-choice] |
| Existing DIY runner | You already have a tuned runner fleet, hardware, approved network path or an operating team. | The existing agent runs the same check. Price the machine and the time spent keeping it healthy. |

**Why shouldn't I just use GitHub Actions?** You often should. If its required checks, status visibility, approvals and runner performance already work, another account and workflow are a cost. A good reason to try Depot is a specific improvement to show, such as getting a result for a patch before pushing, keeping dependency state available, running native multi-architecture image builds, or handing off a fleet you spend time maintaining. Use a separate measured pilot even if the two systems use similar workflow YAML. Check provider identity, features and billing separately. [GitHub Actions][gha] · [Depot comparison][runner-choice]

## Get started with the Codex plugin

1. **Connect Depot in Codex.** The setup prompt uses the plugin's Setup skill to list **Container Build projects** and **Depot Code repositories** in the chosen organisation. These are separate lists. In the trial it returned one build project named `default` and no Depot Code repositories. GitHub Code Access already showed the two public repositories used for the trial. A build project and a Code repository are different from GitHub access.
2. **Confirm the organisation, remaining trial and billing.** Open the dashboard and inspect the selected organisation and Usage. Use an existing scope for one public repository. For a new connection, select only the repositories needed by the project. Keep credentials in the supported browser or CLI sign-in flow. Signed-in access and selection in Maestro are separate from authority to start a job.
3. **Use the plugin to inspect.** Ask “Show recent Depot CI runs for this repository,” “Why did this job fail?” or “What used the most time?” Record the actual attempt ID, logs, duration and exit status. A Depot Code repository, where configured, can be opened from the plugin and referenced by repository or branch with an @ mention.
4. **Use the CLI for a local working tree.** Sign in with Depot's supported flow, verify the organisation, read the checkout and patch, then run the scoped workflow using the commands in the [proof guide](P0_PROOF.md). A committed-revision run can instead use the plugin. A local submission sends a patch to Depot. Check for untracked files, private or generated inputs before using it.
5. **Try the existing command before migrating.** Use Maestro Init's project-check choice where available. The hosted manual workflow needs the owned project's `.node-version`, pinned pnpm version, lockfile and `pnpm check`. Save one workflow in the chosen provider's directory, inspect the account and revision, and run it manually. GitHub requires a manually dispatched workflow to exist on the default branch. Leave production secrets out. Return the provider result to the existing review or lab receipt.

The provider setup wizard also offers migrating secrets and variables. A public build or test generally needs no production credentials. Use a scoped test identity only if a specific approved task requires one. Core source operations, build caches, artifact storage and runtime accounts can each have different owners and policies. [Depot CLI authentication][auth] · [Depot CI quickstart][quickstart]

## What Depot could do for the portfolio

The actual ownership map and Project Map are the evolving inventories. This table covers the pinned composition apps, the connected creator tools, and the independently operated projects that supply useful examples. A project may use one job locally and another on a provider. These are proposed jobs unless the evidence column says observed. [Maestro ecosystem][ecosystem] · [Project Map source][project-map]

| Project or surface | First check or useful experiment | Boundary and evidence |
| --- | --- | --- |
| Maestro, Get Ready, Init, Explorer, Projects and Decisions | Start with the owned contract tests and Worker build. Measure source/setup, build and returned evidence. Later record chosen mode, source, run and outcome in the existing project evidence. | Public Maestro build observed on Depot. Get Ready owns actual account/workspace checks and the project owns deployment. Decisions keeps human approval. |
| Here / there and Linkarooie | Run each repository's check. Use synthetic inputs to replay the member-service call and prove publication/moderation boundaries. | Independent Workers, repositories and stored data. Test deployment uses its own bindings. Composition joins apps without transferring ownership. |
| Hello, Paperwork, Launch Kit, Link Check, LDraw, Carry / forward and Creator Hub examples | Keep the quick offline or browser checks local. Trial a Linux job only for repeatable dependency, build or binary/render checks that actually take time. | Preserve each app's existing runtime and platform capabilities. Link Check requests and private Carry / forward records stay within their approved scopes. |
| Media Studio | The [public release check](MEDIA_STUDIO_RELEASE_CHECK.md) exercises footage receipts, portable projects and publication derivatives. The same 22 tests took a median of 1.14 seconds in serial and 0.48 seconds with three local workers on one Mac. Keep that check local. Evaluate rendering and upload separately if either becomes a bottleneck. | Studio owns the private library, versions, review, export and publishing. The observed comparison used local test fixtures. Hosted execution, artifact transfer and production publication were outside its scope. |
| Prints, Oyster, Fungi Computers, Shed and Shiitake | Test a public OCI build if image delivery is the pain. Walk digest handoff and rollback. A one-off sandbox task may help prove API lifecycle. | Oyster and the Fungi installation keep app/runtime ownership. Shed controls its process. Shiitake owns agent interaction. A Depot sandbox is temporary and a file snapshot does not resume a running process. |
| Prints Desktop and Fastfingaz | Split portable unit/build checks from native packaging. Evaluate Rust cache or Xcode timings only on the real OS/SDK. | Native release/signing and actual device acceptance stay with the project. Depot CI is Linux. Check GitHub's hosted macOS or the eligible Depot runner product for the native job. |
| Bubbles and Protocol 11 | Run deterministic physics, replay, save compatibility and selected integration checks as separate jobs. Report shard imbalance and enough independent runs before increasing parallelism. | Public Workers/runtime and game/state release owners stay put. A passing replay does not prove phone performance or player experience. |
| Foilbury | First compare a public print-render or asset verification step with a synthetic print. Keep native integration and production acceptance separate. | Preserve exact print/digest and ownership semantics. Private cabinet, collectible state and real customer data remain outside hosted trials. |
| LoftwahFM | Check route/data manifests, then compare one real CPU-only asset build if warranted. | Originals and media rights belong to the music project. Keep R2/media publication and listening judgement in that project. |
| Signal Room | Link public-safe measurements to the recorded job and exact app revision, with separate compute and runtime attribution. | Signal Room reads evidence. It does not grant execution, deployment or access to private telemetry. |

## Buy, build or wait

| Person | What they care about | Evidence to show them |
| --- | --- | --- |
| Developer / creator | How long until I know the change works? Can I reproduce the failure? What leaves my machine? | One exact run, the same local command, understandable failure and fallback. |
| Developer experience / CI maintainer | Will the existing workflow still work? Can I migrate one job and undo it easily? | Compatibility check, unchanged assertions, job status and cold/warm/invalidated observations. |
| Platform engineer / SRE | Will I lose control of tenancy, networking, artifacts, availability or recovery? How much fleet work goes away? | Who owns orchestration/compute/runtime, cancellable job, invoices and incident/maintenance log. |
| Security and procurement | Which identity reads which source/data, and what do support, retention and plan terms cover? | Named repo scopes, isolation, trusted cache writers, approved retention and plan terms. |
| Engineering leader / FinOps | Are delivery outcomes better, and what is the real cost per verified change? | Matched trials, spend and labour allocation, failures, idle spend and the practical alternative. |
| Platform embedding Depot | Can my customer get a result without tenant confusion, leaked cost or stale work? | One synthetic request with output digest, per-tenant routing, cancellation and usage attribution. |
| Educator / technical champion | Can a learner choose the right tool, finish the first workload and explain the result? | An unaided replay, the original confusion, a changed lesson and one agreed activation event. |

A competent self-managed option uses selected runner images, cache retention, network placement, finite concurrency, observability, and a named operator. The managed case needs to outperform that setup on an outcome the buyer cares about. An existing slow job is useful evidence only when you understand where the time goes. Vendors' published customer stories are examples to ask about, with attribution. [Customer map](CUSTOMER_MAP.md)

## Drive time and cost down

1. **Measure the full wait.** Record submit, queue, setup, check/build, artifact transfer and result available. Track billed compute separately from developer time. Preserve failed and cancelled jobs and capture effective CPU, memory, OS, region and cache observations.
2. **Remove unnecessary work before buying bigger machines.** Scope a check to the files and contract at risk. Reuse verified identical inputs and content-addressed outputs. Keep the release-critical checks. To avoid duplicated GitHub and Depot jobs, opt in to one provider per routine path. Compare each with the existing baseline.
3. **Warm the right thing.** Test clean installs, package-store reuse and intentional invalidation. Cache by platform, toolchain and dependency inputs, preserve valid cross-run reuse, and bound storage/retention. Avoid relying on unknown upstream cache state. Only trusted jobs may write reusable inputs.
4. **Choose native architecture, then size and parallelise.** Inspect queue and CPU/memory before moving sizes. Check whether I/O, network, serial setup, emulation or a long test tail is limiting progress. Size or shard after a measured result, then compare total billed time and user wait. Larger hardware can reduce duration while increasing cost.
5. **Reduce failed or wasted work.** Fail early on bad input, keep durable job IDs, cancel superseded jobs where safe, bound retries and verify cancellation. Check transfer, cache, test results, retention, and model/provider charges where applicable. Short-lived sandboxes and container builders need separate meter accounting.
6. **Choose a decision rule.** Track cost per verified change with all included attempts in the numerator. Show plan allocation, marginal costs, storage, transfer, idle capacity and measured operating effort. If a required charge is unknown, the result is unknown. Keep local, GitHub or DIY where the result does not justify another provider. [Measurement](MEASUREMENT.md) · [Comparison and approval inputs](COMPOSER_BUILD_COMPARISON.md) · [Pricing][pricing]

The [customer workload lessons](CUSTOMER_WORKLOADS.md) are the production brief for stronger episodes. Start with the real Maestro red CI run and its clean-main comparison. Keep the small fail/fix fixture as the onboarding replay.

## What to teach and film

| Episode | Show on screen | What the viewer can do next |
| --- | --- | --- |
| **Why not just use GitHub Actions?** | The same check choice in Local, GitHub, Depot and Off. Explain the project, check and release boundaries and the GitHub runner hybrid. | Choose a fitting mode in a realistic scenario. |
| **Catch a bug before you commit** | One unchanged test, one-line patch, failed and fixed receipts. Show which run happened on the laptop and which happened in Depot. | Replay one example without the presenter. |
| **Did CI get faster, or did the cache get warmer?** | Real stage table and pnpm counters with a deliberate failure and recovery. Distinguish a package-store hit from a faster build. | Reproduce one cold/warm pair and say what changed. |
| **Build once, know what you shipped** | Same public Worker source passing CI, then show the separate owner release step and exact deployed identity in an approved preview. | Identify the build artifact and its actual runtime owner. |
| **Stop benchmarking the wrong build** | Native Arm image build, OCI manifest, and digest-verified runtime handoff. Use a real maintained Dockerfile when selected. | Smoke-test both architectures and explain cache versus emulation. |
| **Close the laptop, keep the agent working** | A bounded remote job, result, stop and billing boundary. Demonstrate an authorised supported agent with scoped tools only when available. | Retrieve a patch/log and confirm the run ended. |
| **You can make CI faster and still pay more** | Queue, idle time, setup, test sharding, transfer and exact cost denominator across retained attempts. | Fill the cost worksheet and keep the current lane if it wins. |

For the first short, use the actual terminal, source and dashboard result, then link the replay commands. A later buyer-oriented episode can include a tuned DIY lane and a practical comparison. The public job posting mentions traffic, sign-ups and content-attributed activation. Depot’s company definition and segment priorities are still interview questions. Measure eligible first useful results and repeat use separately from views. [Interview questions](QUESTIONS_FOR_DEPOT.md) · [Educator enablement #13](https://github.com/loftwah/depot-educator-lab/issues/13)

[gha]: https://docs.github.com/en/actions/get-started/understand-github-actions
[gha-billing]: https://docs.github.com/en/billing/concepts/product-billing/github-actions
[ci]: https://depot.dev/docs/ci/overview
[compat]: https://depot.dev/docs/ci/compatibility
[runner-choice]: https://depot.dev/resources/guides/depot-ci-vs-github-actions-runners
[quickstart]: https://depot.dev/docs/ci/quickstart
[auth]: https://depot.dev/docs/cli/authentication
[pricing]: https://depot.dev/pricing
[ecosystem]: https://maestro.loftwah.com/ecosystem#projects
[project-map]: https://github.com/loftwah/app-composer/blob/main/docs/project-map.md
