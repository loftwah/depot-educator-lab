# Where does Depot fit?

Start with the part of a normal change that takes too long or is hard to operate. Depot can build an image, execute a GitHub Actions job, orchestrate Linux CI, distribute artifacts and dependencies, or provide compute for an agent. Each product takes on a different part of the workflow. Your team decides what is correct, where to deploy and how to run production. [Canonical product map](RESEARCH.md#product-map-choose-the-seam-the-lesson-needs)

A capable team can run its own BuildKit builders, runners or sandbox service. Consider paying Depot if it improves the whole loop at acceptable cost and control: how long developers wait, whether the result is dependable, and how much fleet, cache and support work the team carries. Keep your setup if it meets the need. Like Vercel, Depot packages cloud infrastructure around a developer workflow. Vercel also serves applications, so follow the actual responsibility boundary of each product. [Architecture and business model](BUSINESS_STRATEGY.md) · [Fair buying comparison](COMPOSER_BUILD_COMPARISON.md)

**Evidence.** The product descriptions are documented capabilities. The scenarios are proposed decisions, with no Depot runs or independent scenario replay in this lab. Roles and first-success events are hypotheses. The [customer map](CUSTOMER_MAP.md) attributes vendor-reported results. Sources used here were reviewed **2026/12/04 AEDT (Australia/Melbourne) / 2026/12/03 UTC** alongside the [research source manifest](intel/business-sources.json).

## Follow one change

```mermaid
flowchart LR
    change["Developer or agent edits source"] --> check["Build or test: local, CI or Depot"]
    check --> result["Test report, bundle or image digest"]
    result --> release["Your release step approves and deploys"]
    release --> runtime["Your destination serves the request"]
```

A failed check sends the developer back to the change. A passed check yields evidence or an artifact. Capture that identity so the release step can promote the same output. Scope production credentials to the deployment step.

## Choose the smallest change

The account running the selected service owns the applicable Depot usage. Check its entitlement and price before enabling it. The deployment destination and model provider have their own accounts and meters. [Pricing and billing boundaries](BUSINESS_STRATEGY.md#3-what-does-a-customer-pay-for)

| Need | Input and result | Operator, permissions and billing |
| --- | --- | --- |
| Faster Dockerfile builds or native x86/Arm | **Container Builds.** Send the checked build context and target platforms. Receive an OCI image or published digest. | Depot operates remote BuildKit. Scope build-project source and registry access. The Depot account pays applicable build usage. Your host pulls and serves the image. [Builds][builds] |
| Different compute for existing GitHub CI | **GitHub Actions runners.** Keep the workflow and change one eligible job's runner. Read the result in GitHub. | GitHub dispatches jobs from an organisation-owned repository to Depot compute. The organisation authorises runner access and owns applicable usage. Linux, macOS and Windows options are documented. [Runners][runners] |
| Remote Linux checks from a working tree or new orchestration | **Depot CI.** Submit a compatible workflow and source revision or patch, then collect logs, results and artifacts. | Depot schedules and executes Linux jobs. Scope Code Access to the personal or organisation repository. The Depot account uses the shared sandbox compute allowance. Submitting from a laptop runs the job remotely. [CI versus runners][ci-choice] · [Compatibility][ci-compat] |
| Reuse build outputs or distribute inputs | **Cache** reuses compatible build outputs. **Registry** stores OCI artifacts and caches upstream images. **Packages** hosts private packages, caches dependencies and combines supported sources. | Depot serves the data paths. Scope writers, readers and upstream trust. The owning Depot account has shared storage terms and applicable transfer charges. [Cache][cache] · [Registry][registry] · [Packages][packages] |
| A supported agent should finish a bounded task remotely | **Managed Agents.** Connect a supported provider, submit the task and collect its result. | Depot provides compute. Scope the provider connection and repository. The Depot account uses the shared sandbox allowance. Model/provider charges are separate. [Managed Agents][agents] |
| Your application needs temporary programmable execution | **Sandboxes.** Start a Linux environment through the SDK, run a command, retrieve output and stop it. | Depot operates sandbox compute. The platform account owns SDK access and compute usage. The platform owns user identity, limits and cleanup. File snapshots preserve files and a stopped sandbox cannot restart. [Sandboxes][sandboxes] |
| Git access is the bottleneck | **Code.** Use hosted Git or a scoped GitHub mirror. | Depot operates the Git service. Set repository and mirror permissions. The public beta is currently free. Check required Git, review and governance features. [Code][code] |
| Depot build/cache or runner compute must run in your AWS account | **Managed.** Qualify AWS build/cache infrastructure or Managed runners with Depot. | Depot operates the documented data plane in the customer's AWS account with customer-approved access. Confirm AWS charges, Depot contract and plan/product coverage. [Managed][managed] · [Managed runners][runners] |

For every row, the application still runs at its deployment destination. The three “bring your own” questions are separate. Keeping the **application host** means handing off the artifact it accepts. Keeping **compute in your AWS account** means qualifying the scope of Managed. Keeping your **agent/model provider** means checking connection, identity and billing.

## Five scenarios to try

Pick a product or keep the current setup, then name who serves production. Record the choice and reason before opening the answer.

### 1. A solo developer with a personal repository

An Astro Worker builds quickly for routine edits. The occasional long Linux check would be useful after the laptop closes. What would you keep, and when would you try a different lane?

<details>
<summary>Suggested choice and first test</summary>

Keep the local Worker workflow by default. If the long job recurs or remote continuity matters, try one eligible Linux job in **Depot CI** after checking Code Access, workflow compatibility and cost. Depot's GitHub runner product requires a GitHub organisation. Verify that an intended working-tree edit reaches the scoped job and that the result is retrievable. Cloudflare still serves the Worker. The solo developer is user, champion and buyer. The first useful action is retrieving the result for the intended revision. [CI versus runners][ci-choice] · [Workers][workers] · [Cloudflare workload #10](https://github.com/loftwah/depot-educator-lab/issues/10)

</details>

### 2. A team keeping GitHub Actions

An organisation's Node test job is a recurring PR bottleneck. Branch protections and deployment approvals already run in GitHub. What is the smallest reversible change?

<details>
<summary>Suggested choice and first test</summary>

Try a **Depot GitHub Actions runner** for one non-deploy job in an approved evaluation workflow. Qualify the repository, runner label, cache and permission scope. Check the same assertions, required result and end-to-end time. GitHub keeps workflow ownership and the deployment destination keeps serving production. Developers use the result, a CI maintainer champions it, and an engineering manager or platform budget owner would likely buy. Keep the current runner if queue or network waits dominate and the measured benefit is too small. [Runners][runners] · [CI lane clinic #9](https://github.com/loftwah/depot-educator-lab/issues/9)

</details>

### 3. A service shipping x86 and Arm images

An API team builds amd64 and arm64 images via emulation. An Arm-dependent smoke test needs a real candidate image. What would you compare?

<details>
<summary>Suggested choice and first test</summary>

Try **Container Builds** on one production-shaped image with push access scoped to an evaluation registry repository. Build both architectures, record the manifest and each image digest, then smoke-test each on its intended architecture. Native execution addresses emulation. Cache reuse skips valid previous work. BuildKit graph parallelism can overlap independent stages. The deployment team keeps its ECS or existing runtime. Service developers use the images, a release engineer champions it, and Platform or FinOps would likely own spend. Keep a tuned native BuildKit pair if it already delivers at acceptable cost and effort. [Builds][builds] · [Parallelism][parallelism] · [Native Arm lab #14](https://github.com/loftwah/depot-educator-lab/issues/14)

</details>

### 4. A team whose developer agent needs to finish unattended

A team already uses a supported agent provider, but a long test-and-fix task dies when a laptop closes. Should they move the agent, the tests or the application?

<details>
<summary>Suggested choice and first test</summary>

Try **Managed Agents** if the provider, repository scope and model billing fit. Start with a bounded branch task and scoped tools. Retrieve the exact patch and test log, confirm the run stops, and observe compute and model usage separately. If test duration is the only pain, try a scoped **CI** check first. Keep local execution if the task finishes reliably there or required provider or governance controls are missing. Developer is user, a developer-experience lead may champion it, and an engineering budget owner may approve it. The application stays on its current host. [Managed Agents][agents] · [Agent lesson #11](https://github.com/loftwah/depot-educator-lab/issues/11)

</details>

### 5. A platform building software for customers

A game platform accepts a customer Dockerfile, builds an image and hands it to its own scheduler. It might later offer temporary shell tasks. Which responsibility does it hand off first?

<details>
<summary>Suggested choice and first test</summary>

Evaluate the **Container Builds API** for the image pipeline with one synthetic customer. Submit one approved context, capture logs, tie the digest to the request and check cancellation and charge attribution. The platform owns authentication, tenant controls, quotas, registry delivery and the game runtime. Evaluate the **Sandbox SDK** separately for temporary command execution. A platform engineer uses the API, an infrastructure lead champions it, and the platform operator likely pays. Keep the fleet if tenancy, region, latency or cost cannot be justified. Hathora is a vendor-reported example of the API route. [Hathora case](https://depot.dev/customers/hathora) · [Container Builds API](https://depot.dev/docs/api/api-container-builds-tutorial) · [Sandbox lab #21](https://github.com/loftwah/depot-educator-lab/issues/21)

</details>

## Check the destination before trying it

| Destination | Documented interface and proposed handoff | Execution here |
| --- | --- | --- |
| Cloudflare Workers and Pages | Build/test externally where useful, then use the appropriate Workers deployment path or the existing Pages project's documented prebuilt Direct Upload. | Composed workflow. [The Composer comparison](COMPOSER_BUILD_COMPARISON.md) covers the build stage. [Workers][workers] · [Pages][pages] · [#10](https://github.com/loftwah/depot-educator-lab/issues/10) |
| Cloudflare Containers | Follow the registry and image rules for the selected scheduling policy. | Composed design, untested here. [Image management][cf-images] · [#10](https://github.com/loftwah/depot-educator-lab/issues/10) |
| Vercel | Vercel documents prebuilt deployment. Check framework and build-time environment requirements. | Composed design, untested here. [Vercel CLI][vercel] · [#18](https://github.com/loftwah/depot-educator-lab/issues/18) |
| Coolify on a VPS | Coolify uses Docker on a connected server. Check the VPS plan, registry access, pull-by-digest and rollback. Check Docker eligibility independently for shared web hosting. | Composed design, untested here. [Coolify apps][coolify] · [Hostinger VPS][hostinger] · [#19](https://github.com/loftwah/depot-educator-lab/issues/19) |
| Managed container hosts or Kubernetes | Match registry access, architecture, runtime configuration and rollback by digest to the destination. ECS/ECR is one documented handoff. | Composed design, untested here. [ECS][ecs] · [Kubernetes][k8s] · [#20](https://github.com/loftwah/depot-educator-lab/issues/20) |
| Desktop/mobile | Check runner OS, SDK, signing and distribution. Linux can run portable checks. The app runs on the user's device. | Documented runner interface. Packaging and signing untested here. [Runner types][runner-types] · [#25](https://github.com/loftwah/depot-educator-lab/issues/25) |

Education can help a developer choose a worthwhile job, give their champion a reproducible check and fallback, and show the buyer which costs and responsibilities change. For the first unaided replay, record correct product **and** runtime choices out of attempted scenarios, with the original reasoning and friction. Track successful first workloads out of eligible attempts separately. Depot's actual activation event, attribution window and priority cohort are interview questions. Refresh this guide when eligibility, OS, runtime handoff or billing changes. [Replay template](../templates/replay-report.md) · [Measurement](MEASUREMENT.md) · [Owner #7](https://github.com/loftwah/depot-educator-lab/issues/7)

[builds]: https://depot.dev/docs/container-builds/overview
[parallelism]: https://depot.dev/docs/container-builds/build-parallelism
[runners]: https://depot.dev/docs/github-actions/overview
[runner-types]: https://depot.dev/docs/github-actions/runner-types
[ci-choice]: https://depot.dev/resources/guides/depot-ci-vs-github-actions-runners
[ci-compat]: https://depot.dev/docs/ci/compatibility
[cache]: https://depot.dev/docs/cache/overview
[registry]: https://depot.dev/docs/registry/overview
[packages]: https://depot.dev/docs/packages/overview
[agents]: https://depot.dev/docs/managed-agents/overview
[sandboxes]: https://depot.dev/docs/sandboxes/overview
[code]: https://depot.dev/docs/code/overview
[managed]: https://depot.dev/docs/managed/overview
[workers]: https://developers.cloudflare.com/workers/reference/how-workers-works/
[pages]: https://developers.cloudflare.com/pages/get-started/direct-upload/
[cf-images]: https://developers.cloudflare.com/containers/guides/image-management/
[vercel]: https://vercel.com/docs/cli/deploy
[coolify]: https://coolify.io/docs/applications/
[ecs]: https://docs.aws.amazon.com/AmazonECS/latest/developerguide/create-container-image.html
[k8s]: https://kubernetes.io/docs/concepts/containers/images/
[hostinger]: https://www.hostinger.com/support/12040789-hostinger-docker-manager-for-vps-simplify-your-container-deployments/
