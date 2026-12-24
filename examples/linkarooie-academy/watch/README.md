# Two greens, no traffic

**For the release engineer.** A Java job passed and a Node task returned HTTP 200. Work out which release the check covered. Prove recovery through the service before you accept traffic.

**For the incident lead.** Customers have lost a route. Decide who can get it back, which result proves it and whether buying faster builds would help.

## Take the shift

Download this [repository archive](https://github.com/loftwah/depot-educator-lab/archive/refs/heads/main.zip) and extract it. Open `examples/linkarooie-academy/watch/index.html` in a current browser. Keep `deck.js` alongside it. No login, install, network, sound or AWS account is needed. Choose each action by touch, pointer or Tab and Enter. The packet stays available under **Inspect both builds and the probes**.

1. Cover the Java check and ECS incident. A bad call should explain the consequence and leave you in charge. Try again. Use the hint button twice if you get stuck.
2. Inspect the two plan summaries. Name the state owner and the regions before deciding who acts next.
3. Hand the screen to a second operator for the EKS calls. Ask what changed and which evidence could reverse the decision. Keep their first attempt.
4. Save the incident receipt and print the one-page handover. Use **Start again** for a new attempt. Clearing the tab loses unsaved work.

From this directory use Node 22 or later to inspect the synthetic outcomes and check a saved handover.

```sh
node check.cjs
node check.cjs /path/to/two-greens.json
```

Expect **Consistent offline handover**. A missing call, reordered attempt or changed decision fails with **HOLD** and exit 1. This checks consistency. It cannot establish who played or authenticate a real incident. Delete your own export when finished. No remote resources exist.

> Coach me through Two greens, no traffic. Use only the supplied fictional packet. Ask me to identify the checked application and where the probe landed. Wait for my answers. Give one hint at a time. Save the Helm transfer for the next operator. Never run a cloud command or change a lock.

## Match the original packets

These independent exercises use repeated letters as example digests. The matching a’s teach a useful trap. A digest alone cannot tell you who ran the checks. No actual collision or registry lookup occurred.

| Evidence | Builder and handover | Limit |
| --- | --- | --- |
| [Java packet](https://github.com/loftwah/aws-lab-java/blob/588dbbc90bc35c14c3ae33282ecadb385c6875d9/docs/release-replay/packet.json) for [b2d72ff](https://github.com/loftwah/aws-lab-java/tree/b2d72ff92b1f3591734441bfc98e83085890bd98) | [GitHub](https://github.com/loftwah/aws-lab-java/blob/588dbbc90bc35c14c3ae33282ecadb385c6875d9/.github/workflows/ci.yml) owns the Gradle run and a separate main-branch GHCR publish. [CodeBuild](https://github.com/loftwah/aws-lab-java/blob/588dbbc90bc35c14c3ae33282ecadb385c6875d9/buildspecs/build-image.yml) supplies the AWS image to ECR. Its image detail uses a tag. | Only the Java fixture binds the Gradle check to aws-java. The moved-tag reply changes a to b. Neither GHCR nor the [separate Spring worker](../../../academy/linkarooie/release.json) supplies the Node image. |
| [Release packet](https://github.com/loftwah/devops-refresher/blob/b8a0732d65cd5c2265b7a1b20a879d06bf2f6683/aws-labs/workshop/release.json) for the [Node submodule](https://github.com/loftwah/demo-node-app/tree/e74a0aa3c34ed386dc92c2ae9801bb081f05983e) | [ECS pipeline](https://github.com/loftwah/devops-refresher/blob/b8a0732d65cd5c2265b7a1b20a879d06bf2f6683/aws-labs/15-cicd-ecs-pipeline/main.tf) supplies the ECR image. [The task](https://github.com/loftwah/devops-refresher/blob/b8a0732d65cd5c2265b7a1b20a879d06bf2f6683/aws-labs/14-ecs-service/main.tf) uses x86_64 Linux, TCP 3000 and /healthz. Keep execution-role image pulls separate from task-role access to data. | The task can answer while the load balancer has no ready targets. Use the service path. The exercise adds fictional repository names to the sample probes and pins the teaching source, without claiming the submodule was built by AWS. |
| [Helm transfer](https://github.com/loftwah/devops-refresher/tree/b8a0732d65cd5c2265b7a1b20a879d06bf2f6683/aws-labs/20-cicd-eks-pipeline) | CodeBuild resolves the Node tag and applies the digest through [Helm](https://github.com/loftwah/devops-refresher/blob/b8a0732d65cd5c2265b7a1b20a879d06bf2f6683/aws-labs/kubernetes/helm/demo-app/values.yml). | Require an endpoint, an ingress request and the correct image. Keep write access in the deploy namespace and data outside the container. |
| Terraform plan | [Backend](https://github.com/loftwah/devops-refresher/blob/b8a0732d65cd5c2265b7a1b20a879d06bf2f6683/aws-labs/20-cicd-eks-pipeline/backend.tf) in us-east-1. [Workload default](https://github.com/loftwah/devops-refresher/blob/b8a0732d65cd5c2265b7a1b20a879d06bf2f6683/aws-labs/20-cicd-eks-pipeline/variables.tf) in ap-southeast-2. | Teaching summaries in deck.js model a lock at serial 8 and a stale plan at 7. Platform owns the state. Reviewers receive no apply grant. A fresh plan still needs review. No state file is included. |

Download the two linked JSON packets if you want to compare their fields. Run `node check.cjs packet.json release.json` here. The expected message confirms both identities and five probe readings. Run the original [Java](https://github.com/loftwah/aws-lab-java/tree/588dbbc90bc35c14c3ae33282ecadb385c6875d9/docs/release-replay) and [ECS/EKS](https://github.com/loftwah/devops-refresher/tree/b8a0732d65cd5c2265b7a1b20a879d06bf2f6683/aws-labs/workshop) verifiers in their own pinned checkouts for their complete independent cases.

## Facilitator key

Keep the jobs separate. Hold traffic. The service probe at 30 s proves v41 recovered after the failure at 20 s. The probe at 10 s cannot establish recovery. Ask the platform owner to investigate the lock, then re-plan and review at serial 8. On EKS reject the wrong image despite the label. For the alternate packet at the same offset, accept the ready service probe when the digest matches. No evidence here justifies a builder change.

This rehearsal costs no provider spend. It creates no resources. A live trial needs a disposable authorised account, a budget, a region and an owner for service checks, image resolution and cleanup. Keep the actual build receipt, platform manifest, task or rollout ID and service recovery. Remove ingress, workloads and dependent network resources in the order in the [source runbook](https://github.com/loftwah/devops-refresher/tree/b8a0732d65cd5c2265b7a1b20a879d06bf2f6683/aws-labs/workshop). Reconcile registry, logs, storage, load balancer and NAT charges. Other runtimes are untested. The different [local OCI rehearsal](../../dispatch-image) has its own images and receipts.

Dean Lofts maintains this source exercise. Recheck after a source pin, region or deployment change. For the next facilitated session tally correct first EKS calls over attempts, hints, confusion and time to verified handover. Browser checks, technical peer replay and independent human outcomes stay separate.
