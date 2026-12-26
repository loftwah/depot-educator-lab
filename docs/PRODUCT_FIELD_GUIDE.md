# Where does Maestro run your change?

You close the laptop halfway through a fix. What stops?

Your local editor stops. A job already accepted by a remote runner can finish. A public request still goes to the deployed Worker. Maestro gives you a place to start, choose a tool and check what shipped. Your chosen agent needs its own access to edit the project. Moving the build changes neither the serving account nor the right to deploy.

**Map M1, checked 2026/12/23 UTC.** The date applies to every row. Documentation describes the interface. The run column says what this exercise actually observed. Keep the host and billing owner visible even when one person pays for everything.

## Follow a change

```mermaid
flowchart LR
    A["Maestro brief"] --> B["Developer or chosen agent edits a checkout"]
    B --> C["Build and test locally or in CI"]
    C --> D["Store the checked bundle or digest"]
    D --> E["Authorised release step"]
    E --> F["Cloudflare Worker"]
    G["Browser request"] --> F
    F --> H["Response"]
    C -->|fails| B
```

Try [Spin](https://spin.loftwah.com/). Start a best of three and leave after the first spin. Return to the same browser and choose **Resume draw**. The browser remembers which unfinished draw to request. The Worker reads the score. The build machine has no part in that request.

On 2026/12/23 the browser change went through local checks, a Worker build, static asset upload and deployment. Some browsers still received an unavailable script during rollout. Repeating the first action caught what the version check missed. The interface was exercised against disposable draw data. No production score was created for that check.

For a smaller failure you can inspect without an account, compare the [original working tree](../evidence/local-starter/receipt.json) and [independent replay](../evidence/agent-replay/receipt.json). Both use a local fixture. The [Composer receipt](../evidence/composer-build-local.json) measures a separate build. Do not combine the three into a hosted speed claim.

## Pick the part to move

Keep fast checks local. If the wait is a network transfer, time that leg before renting compute. Stop if the replay costs more than it saves, or a required source boundary is unavailable. For an expensive image try a remote builder first. If only one GitHub job is slow, keep its orchestration. Consider moving the workflow when scheduling itself is the problem. Move an agent only when the task needs to continue unattended.

**The naming trap.** Depot Code stores source. Managed Agents run agent tasks. A mirrored repository cannot finish a conversation after the laptop closes.

## Optional Depot adapters

The account running the selected service owns the applicable Depot usage. Check its entitlement and price before enabling it. The deployment destination and model provider have their own accounts and meters. [Pricing and billing boundaries](BUSINESS_STRATEGY.md#3-what-does-a-customer-pay-for)

| Need | Input and result | Operator, permissions and billing | Documentation · run · next recipe |
| --- | --- | --- | --- |
| Faster Dockerfile builds or native x86/Arm | **Container Builds.** Send the checked build context and target platforms. Receive an OCI image or published digest. | Depot operates remote BuildKit. Scope build-project source and registry access. The Depot account pays applicable build usage. Your host pulls and serves the image. [Builds][builds] | Documented · no new provider run · [#14](https://github.com/loftwah/depot-educator-lab/issues/14) |
| Different compute for existing GitHub CI | **GitHub Actions runners.** Keep the workflow and change one eligible job's runner. Read the result in GitHub. | GitHub dispatches jobs from an organisation-owned repository to Depot compute. The organisation authorises runner access and owns applicable usage. Linux, macOS and Windows options are documented. [Runners][runners] | Documented · no new provider run · [#9](https://github.com/loftwah/depot-educator-lab/issues/9) |
| Remote checks from a working tree or new orchestration | **Depot CI.** Submit a compatible workflow and source revision or patch, then collect logs, results and artifacts. | Depot schedules Linux and Arm macOS jobs. [Check current eligibility][ci-choice]. Scope Code Access to the personal or organisation repository. The Depot account uses the shared sandbox compute allowance. Submitting from a laptop runs the job remotely. [CI versus runners][ci-choice] · [Compatibility][ci-compat] | Documented · no new provider run · [#9](https://github.com/loftwah/depot-educator-lab/issues/9) |
| Reuse build outputs or distribute inputs | **Cache** reuses compatible build outputs. **Registry** stores OCI artifacts and caches upstream images. **Packages** hosts private packages, caches dependencies and combines supported sources. | Depot serves the data paths. Scope writers, readers and upstream trust. The owning Depot account has shared storage terms and applicable transfer charges. [Cache][cache] · [Registry][registry] · [Packages][packages] | Documented · no new provider run · [#17](https://github.com/loftwah/depot-educator-lab/issues/17) |
| A supported agent should finish a bounded task remotely | **Managed Agents.** Connect a supported provider, submit the task and collect its result. | Depot provides compute. Scope the provider connection and repository. The Depot account uses the shared sandbox allowance. Model/provider charges are separate. [Managed Agents][agents] | Documented · no new provider run · [#11](https://github.com/loftwah/depot-educator-lab/issues/11) |
| Your application needs temporary programmable execution | **Sandboxes.** Start a Linux environment through the SDK, run a command, retrieve output and stop it. | Depot operates sandbox compute. The platform account owns SDK access and compute usage. The platform owns user identity, limits and cleanup. File snapshots preserve files and a stopped sandbox cannot restart. [Sandboxes][sandboxes] | Documented · no new provider run · [#26](https://github.com/loftwah/depot-educator-lab/issues/26) |
| Git access is the bottleneck | **Code.** Use hosted Git or a scoped GitHub mirror. | Depot operates the Git service. Set repository and mirror permissions. Confirm the repository plan and who pays for storage. Check required Git, review and governance features. [Code][code] | Documented · no new provider run · [#22](https://github.com/loftwah/depot-educator-lab/issues/22) |
| Depot build/cache or runner compute must run in your AWS account | **Managed.** Qualify AWS build/cache infrastructure or Managed runners with Depot. | Depot operates the documented data plane in the customer's AWS account with customer-approved access. Confirm AWS charges, Depot contract and plan/product coverage. [Managed][managed] · [Managed runners][runners] | Documented · no new provider run · [#24](https://github.com/loftwah/depot-educator-lab/issues/24) |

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

## Who takes the request?

The execution, permissions and payer columns below are for the destination. Check the account that owns the service before granting access.

| Product and interface | Input → output and execution location | Authority and payer | Serving owner | Run and recipe |
| --- | --- | --- | --- | --- |
| [Maestro](https://maestro.loftwah.com/ready), composed | Brief → chosen agent → patch in its workspace | Project owner grants repository scope and funds any model use | Existing application operator | Browser handoff checked, model billing unknown · [#11](https://github.com/loftwah/depot-educator-lab/issues/11) |
| [Workers][workers], documented | Bundle → request handler at Cloudflare | Worker deploy scope, Cloudflare account | Worker operator | Spin interface exercised · [#10](https://github.com/loftwah/depot-educator-lab/issues/10) |
| [Pages][pages], documented | Prebuilt files → site on Pages | Project upload scope, Cloudflare account | Pages operator | Untested · [#10](https://github.com/loftwah/depot-educator-lab/issues/10) |
| [Cloudflare Containers][cf-images], composed | Image → container behind Worker | Registry and deploy scopes, Cloudflare account | Worker and container operator | Untested · [#10](https://github.com/loftwah/depot-educator-lab/issues/10) |
| [Vercel][vercel], documented | Project or prebuilt output → Vercel deployment | Project token, team account | Vercel project operator | Untested · [#18](https://github.com/loftwah/depot-educator-lab/issues/18) |
| [Hostinger web or cloud][host-node], documented | Eligible Node app → managed deployment | Site access, plan subscriber | Site operator on Hostinger | Untested, check plan limits and persistent process support · [#19](https://github.com/loftwah/depot-educator-lab/issues/19) |
| [Hostinger VPS][hostinger] and [Coolify][coolify], composed | Docker image → service on your VPS | Server and pull access, VPS subscriber | Your server team | Untested, check ports and rollback · [#19](https://github.com/loftwah/depot-educator-lab/issues/19) |
| [ECS][ecs], composed | Registry image → AWS task | Task role and registry pull, AWS account | Service operator on ECS | Untested · [#20](https://github.com/loftwah/depot-educator-lab/issues/20) |
| [Kubernetes][k8s], composed | Image digest → pod on cluster nodes | Namespace deploy and registry pull, cluster customer | Cluster and workload teams | Untested here · [#20](https://github.com/loftwah/depot-educator-lab/issues/20) |
| [Desktop and mobile][runner-types], composed | Signed package → installed app | Signing identity and distribution grant, developer account | Device user runs the app | Signing and device untested · [#25](https://github.com/loftwah/depot-educator-lab/issues/25) |

[host-node]: https://www.hostinger.com/support/node-js-hosting-options-at-hostinger/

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
