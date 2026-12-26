# Where did those 45 seconds go?

The [App Composer release record](https://github.com/loftwah/app-composer/issues/11#issuecomment-8013486874) for feaf5747 puts 44.758 seconds of a 119.730 second release in the Worker upload. An AWS team offers to run the next build inside its own account. Which of those seconds could move?

**For a developer** — Try disconnecting the audio editor's dependency below. Keep the same accepted file through failure and recovery. A different build location still needs a working package path.

**For a platform lead** — Leave the release on the existing path. Get a written placement and access decision before considering a pilot. Moving a build cannot by itself shorten the Cloudflare upload or establish where every log lives.

## Follow a proposed request

Reading order runs from 1 to 6. Dotted edges are questions for the pilot. The diagram combines a documented service boundary and a proposed handoff. The App Composer release above did not run this design.

```text
1  Developer or CI client ── request ──► 2  Depot control plane
   reviewed revision                     application and API
          │                                     ⋮
          │ build context                 management and support
          ▼                                     ⋮
   ┌──── Customer AWS organisation · dedicated account ────┐
   │ 3  Build compute ◄────► cache                        │
   │           ⋮             storage and lifetime TBD     │
   │ 4  Private dependency via approved network and IAM   │
   └───────────┬──────────────────────────────────────────┘
               ▼
5  Candidate + digest ──► existing release owner ──► Cloudflare
                           approval and upload          │
6  Retained baseline ◄──── rollback decision ◄──── user check
```

1. The developer pins the revision, lockfile, runtime and accepted test. Send only the authorised context. Keep deployment credentials out of it.
2. Depot still runs the service. The [overview](https://depot.dev/docs/managed/overview) describes existing client interfaces, direct CLI contact with build infrastructure, an isolated AWS data plane, operational support and optional private connectivity. Ask what request metadata crosses the boundary, where it lands and how long it remains.
3. [AWS setup](https://depot.dev/docs/managed/on-aws) requires coordination and a new dedicated account. The published bootstrap grants administrative access to provisioning and operations roles. An isolated account limits what is there initially. Adding peering, package access or delegated roles changes the review. Ask who can assume each role and who reviews support access. For a cache incident, capture the failing job ID, ask the operator to inspect the affected storage and reconcile the support action with the customer's audit trail before retrying.
4. Route the job to a synthetic private dependency only. Verify the expected endpoint, package digest and refusal when access disappears. A cache hit can mask a broken dependency path. Use a clean workspace for the negative check.
5. The proposed verifier records an immutable digest and hands the candidate back. Only the existing release owner may approve or upload. Keep a candidate isolated until the artefact, revision, check and owner all match. No AWS build credential needs production authority.
6. Probe the actual user action on the served revision. For the historical release that meant downloading an Init page and opening it offline. If the check fails, keep or restore the known good release, verify the user action and isolate the candidate for diagnosis.

## Try the handoff with one file

Use a trusted checkout, Python 3.11+ and Node 22+. From the repository root choose a new output directory. No cloud login or dependency installation is involved.

```sh
python3 examples/managed/disconnect.py ./.lab-runs/boundary-review
cat ./.lab-runs/boundary-review/evidence.json
```

The script serves the [WAV writer](../last-call/splice.js) as a package over a temporary loopback endpoint. It is public source standing in for a private dependency. Predict whether an earlier success can clear a fresh request when the endpoint is unavailable. Read the HTTP result and inspect the log before deciding.

| Call | What to inspect | Decision |
| --- | --- | --- |
| Baseline | 200 and a passing header check in baseline.log | Keep accepted.js and its SHA-256. |
| Disconnected | 503, no check exit, unchanged retained digest | Hold. The failed step is retrieval. A cached success says nothing about this connection. |
| Recovered | 200, the same assertion in recovered.log and the same digest | Eligible for review. No publisher ran. |

All three attempts use the same package pin. The header test includes a labelled artificial delay, so do not extrapolate the elapsed times to cloud builds. The script refuses to reuse an existing directory. Choose a new path to keep the first record intact. If a log fails, inspect the Node version and source hashes before changing the assertion. The listener and temporary test trees close automatically. Keep the evidence and accepted file through review, then remove only that new directory when retention permits.

## Who can settle the open questions?

Document review on 24 December 2026. The two documented placement categories below are build compute and cache in the customer's account. No particular account or region has been verified here.

| Product | Evidence boundary | Decision owner and next evidence |
| --- | --- | --- |
| Container builds | General build and cache placement documented. Project routing unverified. | Build lead and Depot confirm project, export path, region and cache resources. |
| GitHub Actions runners | The [GPU guide](https://depot.dev/docs/managed/using-gpus) describes a runner example using customer capacity and an arranged image. | Platform lead confirms labels, CPU and GPU access, image maintenance and scheduling separately. |
| Depot CI | Specific placement unconfirmed. | CI lead asks which execution and orchestration components move. |
| Sandboxes | Specific placement unconfirmed. | Platform lead asks about snapshots, persistent disks and egress. |
| Managed Agents | Specific placement unconfirmed. | Security lead asks about prompts, tools, model routing and session retention. |
| Registry | Specific placement unconfirmed. | Release owner asks where manifests and layers replicate and who deletes them. |
| Code | Specific placement unconfirmed. | Source owner asks about mirrors, checkout, backup copies and deletion. |

For each product, require the region list, log and metadata destinations, backup and restoration locations, control-plane dependencies, incident access and erasure terms in writing. Account ownership alone settles none of those. The seven rows have **zero project-specific confirmations** here. AWS is the documented option. No other cloud is implied.

## Price and stop the pilot before starting it

The [Managed overview](https://depot.dev/docs/managed/overview) names the Business plan and Marketplace as a purchasing option. Check [current pricing](https://depot.dev/pricing) and obtain an actual quote. Ask which regions, support hours, minimums, Marketplace terms and discounts apply. The customer owns the AWS bill. Record the same period and currency for both invoices.

| Budget line | Evidence to gather |
| --- | --- |
| Capacity | Check [regional EC2 quotas](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-resource-limits.html), requested increases, instance type, peak concurrency and idle hours before sharing a schedule. |
| Compute | Reconcile billed instance time, CPU or GPU rates, commitments and warm capacity. |
| Storage | Include cache size over time, requests, snapshots, retention and replication. |
| Networking | Price [VPC infrastructure](https://aws.amazon.com/vpc/pricing/), private endpoints, addresses and gateways for the actual design. |
| Transfer | Record traffic by path, including zone, region, dependency downloads, export and internet egress. Check the contract for included quantities. |
| Support | Allocate AWS support, internal operational cover and incident response separately. |
| Service | Confirm the Depot quote, billing meter, overages and Marketplace treatment before adding any incremental fees. |

The local exercise requests no paid resources. No pilot invoices exist and zero of seven budget lines have a reconciled price. Unknown amounts must stay unknown.

**Pilot decision** — Hold until vendor scope, region, privileges, account model, operational duties, network path, commercial terms, spend cap and the owner's approval are recorded. Agree a target for verified time to customer action and all-in cost before the comparison. Use one synthetic, non-publishing job. Inspect the job identity, customer account resource inventory, cache object location, region and audit events together. Confirm a cold miss, warm hit, disconnected failure and recovery. Reject an unexpected destination, resource, privilege, cost or digest immediately. Compare equal inputs on the incumbent and candidate.

**Return path** — Stop new candidate dispatch, drain or cancel approved work and switch the selected project back with the operator. Recheck the baseline from a clean workspace. Preserve outputs, digests, audit records and required backups under the agreed retention owner. Inventory dependent pipelines, endpoints, storage and keys. Have the account owner coordinate offboarding, revoke delegated access and confirm a read refusal, including already-issued sessions. Verify the retained artefact is still readable by the incumbent. Review remaining chargeable resources and retention holds before approving any removal. Reconcile the next bill and record exceptions. No resources or permissions were changed for this worksheet.

Maintainer · Dean Lofts. Recheck after changes to the bootstrap, supported products, placement, regions, prices or incident access. The local evidence can establish retrieval and byte continuity. Only an authorised pilot can establish the real placement.
