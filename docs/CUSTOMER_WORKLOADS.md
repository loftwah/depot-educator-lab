# Six Depot lessons built around real customer decisions

Start with the work someone is trying to finish. A developer wants to know whether their fix is safe. An on-call engineer wants the release queue moving again. A platform engineer wants a customer to recover their failed build without opening a support ticket. Each lesson should help that person decide what to do next.

The [customer map](CUSTOMER_MAP.md) summarises Depot’s published case studies and likely buyer roles. The reported customer situations below come from those vendor-published interviews. Our proposed pilot designs and role assignments are interpretations. Only the Maestro comparison in the next section is lab-observed. Sources reviewed **2026/12/04 AEDT (Australia/Melbourne) / 2026/12/03 UTC**.

## First customer-facing film — The PR was red. What did it actually break?

**Open on the decision.** A developer adds an optional CI selector to Maestro. The new Depot job checks out their PR, installs the locked dependencies and reports **33 TypeScript errors**. The isolated question is whether the change introduced a diagnostic or surfaced debt already present in the release candidate.

| Evidence shown on screen | What the viewer learns |
| --- | --- |
| Depot run `cqm0zb5wcp` ran `pnpm check` against PR commit `34b1c854` and failed | Hosted CI can execute the repository command correctly and still return a genuine product failure. |
| The same command on clean `main` at `9859c207` failed with the same 33 diagnostics, matched by file, line, column and TypeScript code | Compare the actual baseline before attributing a red result to a change or to the runner. Investigate any added, removed or moved diagnostics separately. |
| The 18 focused tests for this change passed, and Maestro’s separate release guard passed its audit, build and live-source checks | Each check answers a narrower question. Retain the broad failure in the evidence, and let the owning release policy determine whether it blocks the change. |

**The viewer’s exercise.** In a separate clean checkout of the main revision, install the pinned toolchain and lockfile, then run the same `pnpm check`. Compare its diagnostic locations and codes with the retained receipt. A different environment or a later main can produce a different result. The two original runs used different environments, so this exercise is a diagnostic comparison. Keep the synthetic fail/fix as the quickstart for anyone learning how to submit a working tree. Keep #1’s recording and #2’s independent replay as the first proof work. Put the first customer-facing lesson on the real case. [PR and release evidence][maestro-pr] · [Trial receipt](../evidence/depot-trial-20261204.json) · [Diagnostic comparison](../evidence/maestro-pr-diagnostic-comparison.json)

**Who buys into the lesson:** a developer who needs a trustworthy answer about the current change, a maintainer who needs consistent triage, and an engineering lead who wants to distinguish baseline noise from the effect of adding a provider. The scene works even if the team stays on GitHub Actions. A matched provider-speed story needs a separate benchmark.

## 1. A hotfix is stuck behind jobs that have nothing to do with it

**Reported case.** PlanetScale says a single Vitess PR could fan out into 200–400 jobs across supported versions. The runner fleet backed up as jobs competed for the same capacity. Their team was also spending time operating AWS runners and tuning queues. [PlanetScale][planetscale]

**Buying decision.** An on-call developer needs the hotfix checked quickly. Platform owns queue policy and failure recovery. An engineering director or infrastructure budget owner needs to know whether a better-managed DIY queue would solve the same problem with less migration effort.

**Episode and test.** Put a scheduled matrix and a release-candidate check on a timeline. Start with the existing runner lane. Compare a properly isolated DIY priority queue, then the same compatible GitHub Actions job on an eligible Depot runner. Preserve GitHub’s approvals. Feed the same bounded arrival pattern and capture enqueue to start, start to finish, max queue wait, interruption/retry and other jobs delayed. Set the acceptable hotfix wait and burst cost before the trial. If priority isolation already buys enough time, leave the workflow on its current platform. [Runner migration clinic #9](https://github.com/loftwah/depot-educator-lab/issues/9)

## 2. CI passes on retry and the monthly bill hides the cost

**Reported cases.** Jane describes flaky work, repeated image transfer and a separate quality effort before measuring savings on Depot. People Data Labs describes maintaining an AWS runner service and a slow path to its remote cache. These are different costs that can appear as the same slow or red pipeline. [Jane][jane] · [People Data Labs][pdl]

**Buying decision.** Developers want a first try they can trust. Delivery Engineering wants one reusable artifact and fewer restarts. FinOps wants cost per **verified result** including the attempts that failed. A security reviewer wants known writers and signed or otherwise traceable artifacts.

**Episode and test.** Start with one image rebuilt or downloaded by several jobs. Test three conditions using the same commit and suite: existing lane, same runner with one build and digest handoff, then one eligible Depot-backed job with the same digest handoff. Report lockfile installation, artifact transfer, first-attempt pass rate, retry causes and the bill across all attempts. Keep the build-once improvement even if the faster runner cannot cover its cost. [Economics #12](https://github.com/loftwah/depot-educator-lab/issues/12) · [Build once #17](https://github.com/loftwah/depot-educator-lab/issues/17)

## 3. More PRs arrive and one slow shard still decides the release

**Reported case.** Nominal describes increased validation load from AI-generated PRs and different downstream release paths for cloud, on-premises and air-gapped customers. Depot reports a Docker build improvement across three services after changes that also included test sharding and selective execution. That comparison combines workflow changes and infrastructure. [Nominal][nominal]

**Buying decision.** Developers want useful feedback before they start the next patch. The release owner wants assurance that no required test disappeared. The platform maintainer needs to know whether to fix the test split, choose different compute or reduce duplicated setup.

**Episode and test.** Show the last shard blocking the release. Compare one job, equal-count shards and timing-balanced shards for the same selected browser tests. Build once per attempt and identify the same bundle for every shard. Require the exact candidate-name union, preserve a known failing test as a failed overall run, and record the slowest shard alongside summed compute and download time. A larger runner or more shards earns its place only if the full wait and cost improve. [Timing-based splitting][split] · [Test splitting #15](https://github.com/loftwah/depot-educator-lab/issues/15)

**Owned workload to qualify.** Bubbles has an existing release-critical browser command covering gameplay, routing and replay. Its command builds once and runs a selected set using one worker. Use that as the starting comparison. Capture individual file durations to establish whether a long tail exists before building a sharding demonstration. A staged build or browser run does not replace physical-device checks. [Pinned Bubbles command][bubbles]

## 4. A real customer fix is waiting for an image, even after the code passes

**Reported case.** PostHog describes slow images as an obstacle to fixing something while Support is still talking with the customer. Its story uses several build baselines. Use the service problem in the premise; get a confirmed workload and method before quoting a multiplier. [PostHog][posthog]

**Buying decision.** The developer wants to know which layers should survive a source-only change. The release engineer wants both architectures to run the tested image. The buyer needs to see the whole handoff, including image export and a correct result at the destination.

**Episode and test.** Start with one maintained image and the team’s existing builder. Compare a tuned BuildKit runner and the Depot path on comparable native machines. Capture cold, warm source-edit and real locked-dependency-change conditions. Check what was reused, verify architecture-specific digests and smoke-test both images. Include wait through digest availability. Separate release/registry decisions and show how to fall back to the previous usable digest. If the network or registry dominates the wait, fix or measure that next. [Cache crime scene #8](https://github.com/loftwah/depot-educator-lab/issues/8) · [Native Arm #14](https://github.com/loftwah/depot-educator-lab/issues/14)

**Public candidate to investigate.** Oyster is useful if its maintained Computer image path can be pinned and reproduced with a synthetic project. The pinned public setup names Docker and Wrangler for the Computer image and points to the `@fungi.computer/computer` package. Start with that package, the generated project config and the existing Wrangler build. Qualify the replacement registry handoff before claiming an external build swap. Ordinary Maestro Workers use their own build path. Cloudflare Container image rules depend on the scheduling policy. [Oyster source candidate][oyster] · [Cloudflare image management][cf-images] · [Oyster lab #26](https://github.com/loftwah/depot-educator-lab/issues/26)

## 5. The person whose build failed has never heard of Depot

**Reported case.** Hathora lets game developers supply source and a Dockerfile. Depot’s build infrastructure sits behind that flow. The case says build history and logs became available to people who previously lost diagnostics after a page refresh. [Hathora][hathora]

**Buying decision.** A game developer wants to see why their submission failed and try again. The platform engineer needs tenant-scoped routing, deduplication, reliable partial failure and cancellation. Product leadership wants to avoid building and operating a fleet and support console whose cost per usable build it cannot predict.

**Episode and test.** Use an original game-server fixture and two synthetic projects. Submit one valid job, a duplicate request and a failing job. Reopen the form and retrieve the right result using its retained ID. Confirm each project sees its own result, a failed build has an actionable diagnostic, cancellation ends work and a successful build yields the right digest. Measure from customer submit to usable result, plus retries, support handoffs and attributable spend. Your platform keeps identity, quotas, data policy and the production scheduler. [Build API tutorial][build-api] · [Embedded execution #21](https://github.com/loftwah/depot-educator-lab/issues/21)

## 6. CI is green on Linux and the native release is still unproven

**Reported cases.** Astral’s story discusses improving a specific Ruff CI workload. Nominal describes cross-platform testing and several distinct release destinations. Use these to ask which proof belongs to which machine or target. A Linux result can be useful even when a platform-specific build remains pending. [Astral][astral] · [Nominal][nominal]

**Buying decision.** A maintainer wants portable checks early but needs actual platform packaging evidence. The release engineer owns signing, manifests and approvals. The buyer weighs the cost of parallel OS coverage and occasional specialist hardware against the cost of bad releases and blocked maintainers.

**Episode and test.** Take a real change in Prints Desktop. Split the portable assertion from the native package smoke test and report exactly which ran where. Use a supported native runner or existing Mac for the packaging step, with access kept distinct from ordinary checks. Measure queue, machine setup, build, artifact download and device acceptance separately. Keep the existing native lane if Linux checks already do the useful work and workload volume does not warrant moving signing. [Native release lesson #25](https://github.com/loftwah/depot-educator-lab/issues/25)

## What I’d make next

The Maestro PR case can be made now from retained evidence. The next performance story I would qualify is **the slowest Bubbles browser shard**. It gives viewers a visible release decision, a real suite, an existing single-worker baseline and a way to count total compute. If baseline timing shows shared build cost or nondeterminism dominates, make *that* the story and leave the unnecessary sharding out. Oyster is the stronger follow-on for viewers whose first useful action is shipping an OCI artifact. Hathora is the cleanest education example for buyers embedding build infrastructure behind their own product.

For interviews, start with the last release or customer build that got stuck. Ask who waited, what was already tuned and what result would persuade the budget owner to keep or change their setup. Then agree the actual event Depot would count as activation for that audience. [Interview questions](QUESTIONS_FOR_DEPOT.md)

[maestro-pr]: https://github.com/loftwah/app-composer/pull/1825#issuecomment-7384629203
[planetscale]: https://depot.dev/customers/planetscale
[jane]: https://depot.dev/customers/jane-app
[pdl]: https://depot.dev/customers/people-data-labs
[nominal]: https://depot.dev/customers/nominal
[split]: https://depot.dev/docs/ci/how-to-guides/split-tests
[bubbles]: https://github.com/loftwah/bubbles/blob/049002b9b4d7fe485d25487b450830c26cdbb3f4/package.json
[posthog]: https://depot.dev/customers/posthog
[oyster]: https://github.com/fungi-computer/oyster/blob/a1e9d445cd4ccfa20a6bb1d404a17d01b2b9e73d/README.md#deploy-to-cloudflare
[cf-images]: https://developers.cloudflare.com/containers/guides/image-management/
[hathora]: https://depot.dev/customers/hathora
[build-api]: https://depot.dev/docs/api/api-container-builds-tutorial
[astral]: https://depot.dev/customers/astral
