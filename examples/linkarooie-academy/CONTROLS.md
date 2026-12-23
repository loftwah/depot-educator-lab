# The build passed. Which image did we approve?

**Quick version.** A change manager approved yesterday’s image. Today’s tests passed. Decide whether anyone may move today’s image into staging and what would let them put the old one back.

**Technical version.** Match the Linkarooie build to the revision, image digest, scan scope, people, workload, target and change window. Compare the service response with both authorised digests. An advisory stays on the record even when the release passes.

This is the offline control exercise for the [Maestro release desk](../../docs/LINKAROOIE_ACADEMY.md). All records, identities, attestations and probes are synthetic. It uses the existing [packet and checks](../../academy/linkarooie/checks.js). No tenant, account, network call, deployment, credentials or install. Use Node 22.23.4 from the repository root. Allow ten minutes.

## Make the call

Run these in a shell. Inspect the first JSON object before asking for a verdict. A hold exits 1, a release exits 0 and invalid input exits 2. The date is fixed at 2026/12/06 UTC for reproducible replay. Windows include the start and exclude expiry.

```sh
room=examples/linkarooie-academy/controls.cjs
node "$room" packet incident
node "$room" packet incident | node "$room" review
node "$room" packet rechecked | node "$room" review
node "$room" packet transfer
```

The first command is also the manual inspection route. For the **incident**, try these in order if stuck.

1. Which revision did the code scanner read?
2. Which image does the approval name? Compare its full digest with both the build and the rollback record.
3. Check whether fixing just the report could possibly change the approved image.

**Reviewer note.** Hold release-42. The analytics replay passed, but the quality report describes release-41. The change covers the image ending in b, while the candidate ends in a. Ask the developer for the report on release-42 and the change manager for independent approval of the exact candidate. Keep release-41 available for recovery. In the rechecked packet, both corrections are present. The dependency exception is still in scope. The cloud observation stays with cloud security. Release to staging in the simulation.

**Transfer.** Before running review, write a decision for the new candidate. Name the field that would reverse it, the responsible person and the recovery digest. Then compare your answer and save the redacted audit trail.

```sh
mkdir -p .lab-runs
node "$room" packet transfer | node "$room" review > .lab-runs/controls.json
cat .lab-runs/controls.json
node --test tests/linkarooie-academy.test.cjs
```

The transfer keeps the approval role on the ticket. Compare it with the person’s directory entitlement. An authorised role correction in the test permits the fresh image and verifies recovery to the formerly approved image. The trial can be reset by generating the packet again. The only file above is the local receipt. Remove that copy when finished. Its fingerprint describes the parsed packet in JSON field order. It proves neither issuer identity nor real deployment.

## Who hands what to whom?

These are team rules for this exercise. The local verifier makes the decision. Tools supply observations. Vendor examples can be replaced wherever another product supplies equivalent evidence.

| Step and owner | Inspect, act and hand on |
| --- | --- |
| PR and merge · developer | Give the agreed revision to the builder. A passing test on an earlier commit does not count. |
| Build · CI owner | Run analytics-replay on linux/arm64. Hand the revision and digest to reviewers. A mismatch needs a fresh build record. |
| Scan · developer and security | Quality must pass on that revision. Require the dependency result on that image. An unavailable result blocks promotion. Only security can except F-7 for sample-parser@2 on this digest and environment before expiry. Otherwise remediate and rescan. |
| Cloud · platform security | Inspect the report reader in staging on that revision. An advisory creates a subnet follow-up. A block or missing scan needs a fresh assessment. These scans can run in parallel once their inputs exist. |
| Attest and register · build owner | Match the build-runner record to the image and revision. Repair missing evidence before presenting the digest to change management. |
| Identity · platform | Check the synthetic CI issuer, subject, audience, expiry, Vault role and staging deployer. A missing entitlement or expired claim goes back to the identity owner. Never issue credentials from this packet. |
| Change · change manager | The developer requests. A different entitled reviewer approves this revision, staging, digest, window and fallback. Replace expired or mismatched approval. |
| Promotion and recovery · on-call | The staging workload would promote by digest. Require a ready 200 through the service. If the response names the old image, hold. Rehearse restoring the approved last-good digest and checking it through the same service. |

## Role handoffs

Use the prompts only with the named synthetic source. Inspect the same fields by hand if working alone.

**Developer.** A passing build alone is insufficient. Give security the revision and package that need checking.

> Read the incident in examples/linkarooie-academy/controls.cjs and its base packet in academy/linkarooie/checks.js. Compare build, sonar and snyk. Which result must I rerun and which can I keep? Cite the fields. Take no action.

**Platform and security.** A valid workload cannot approve its own change. Give the change manager the identity scope, exception expiry and advisory owner.

> Read examples/linkarooie-academy/controls.cjs and academy/linkarooie/checks.js. Match the resource, environment, identity claims, Vault role and exception scope. Separate a blocking mismatch from an advisory. Use only these fixtures.

**Change manager.** A ticket role alone grants nothing. Give on-call a decision, exact image and recovery reference.

> Review the transfer in examples/linkarooie-academy/controls.cjs with academy/linkarooie/checks.js. Match the requester, directory entitlement, approval, window and digest. Explain release or hold and what new evidence would change it. Do not approve or deploy anything.

## Product boundaries

Checked 2026/12/24 Melbourne AEDT, 2026/12/23 UTC. The examples use local field names. No vendor output or service-side policy has been verified.

- [SonarQube quality gates](https://docs.sonarsource.com/sonarqube-cloud/standards/quality-gates) report quality against configured conditions. [Snyk test](https://docs.snyk.io/developer-tools/snyk-cli/commands/test) distinguishes findings from a scan failure. The scoped exception above is our policy.
- [Wiz infrastructure scanning](https://www.wiz.io/integrations/controlmonkey) illustrates checking planned infrastructure. The subnet finding and its consequence are fictional.
- [AD DS and Microsoft Entra ID](https://learn.microsoft.com/en-us/entra/identity/domain-services/compare-identity-solutions) are distinct. Here the AD DS group maps to an Entra approval entitlement. [Workload federation](https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation) and [Vault JWT authentication](https://developer.hashicorp.com/vault/docs/auth/jwt) illustrate separate trust relationships. The fixture models a CI claim presented to Vault, without tokens.
- [ServiceNow change requests](https://www.servicenow.com/docs/r/it-service-management/change-management/t_CreateAChange.html) supply change records. This team requires the additional image, independence and recovery checks.

[Run the release check on a disposable local worker](../maestro-job/README.md).
