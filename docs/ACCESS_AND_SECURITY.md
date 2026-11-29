# Access, keys and safe working boundaries

**TL;DR:** Propose customer-level product access in an isolated demonstration environment, scoped repository changes and read-only measurement. Ask authorised owners to apply any account-specific flags or limits. Keep secrets in the company's approved systems and give automated tools only the capabilities they need. Production, customer data, organisation administration and destructive access are not default requirements for this educator workflow.

This is Dean Lofts's **independent access proposal**, not a statement of Depot's internal security policy or an access grant. The current public lab contains synthetic examples and local evidence; remote Depot execution remains unverified. Read [AGENTS.md](../AGENTS.md) for the actual authority in this lab and [SYSTEM.md](SYSTEM.md) for the proposed future service boundaries.

## Do I need access to anything important or destructive?

**A useful educator role can reasonably start without production administration or customer data.** The first work is to experience the product as a developer, reproduce a scoped behaviour, record honest proof and help another person repeat it. That is a proposed operating model, not a guarantee that every future task is possible with the same permissions.

> I'd like to work through the same paths a customer uses. Give me a safe demonstration account, an agreed spend limit and a clear way to ask for help. If a lesson needs a preview flag or a higher limit, can its owner apply that to my named demo account with an expiry? I don't need release keys or customer production access to make useful teaching material. If a specific task needs more, let's name the capability and the reason first.

A preview may differ from the generally available product. Record that difference in the lesson and retest the ordinary customer path before making a general claim. The need for an internal explanation does not automatically require direct access to the internal system; an authorised engineer can supply reviewed, sanitised evidence.

## What current product documentation actually establishes

Depot's [CLI authentication documentation](https://depot.dev/docs/cli/authentication) distinguishes user, organisation, project and pull tokens. User tokens inherit the person's permissions and are intended for local development. The current service matrix permits user or organisation tokens for Depot CI; it does not list project or pull tokens for that service. Documented project OIDC trust relationships grant project-token permissions and are described for container builds. **Do not assume a container-build OIDC setup authorises Depot CI or another API operation.** Pull tokens are temporary registry-read credentials, not general service access.

This matters when choosing credentials for P0: verify the exact job and account capabilities with the product/security owner. A narrower token is useful only if it supports the required operation. Where the service needs organisation scope, isolate the demo organisation and confirm the smallest supported permissions instead of granting a wider company credential.

[GitHub's OIDC documentation](https://docs.github.com/en/actions/concepts/security/openid-connect) explains how a trusted workflow exchanges identity for short-lived provider credentials. That is a reason to prefer supported workload identity over persistent shared keys, **where the particular provider and operation support it**. Trust configuration must identify the intended workload and its permissions; the existence of OIDC does not itself approve a job or its spend.

## Proposed access matrix

Every row is a request to agree with the relevant owner. Nothing here establishes that these exact roles or permission controls exist in Depot's internal systems.

| Resource | Starting capability | Boundary and accountable owner |
| --- | --- | --- |
| Ordinary product account | Use the customer-visible UI, docs, CLI and supported APIs needed for the lesson. | Named account; individual sign-in; approved demonstrations only. Product owner confirms the actual capabilities. |
| Demonstration organisation/project | Run scoped jobs with synthetic code/data; inspect their own logs, artifacts and usage. | Separate from production/customer resources; explicit limits, retention and cleanup owner. No spend before an approved cap. |
| Example repositories | Read, propose changes and open focused PRs in named repositories. | Existing review rules remain. Merge/deploy is a separate authorised lane; organisation administration is unnecessary. |
| Product source | Only the read access needed for a named task, if appropriate. | Engineering supplies a reviewed explanation or sanitised fixture when that is enough. No copying private code into this public lab. |
| Usage and content analytics | Relevant aggregate or approved read-only views. | Data owner agrees fields, cohorts, privacy, retention and export permissions. No assumption of customer-level identifiers. |
| Customer friction | Sanitised themes and approved examples from Support/Solutions. | Those teams own customer contact and data handling. Direct ticket or customer-environment access is not the default. |
| Media and editorial systems | Draft/upload/review capabilities for approved assets. | Company-controlled storage, versioning and rights records; public links only in the approved review lane. |
| Social accounts and CMS | Prepare drafts, graphics, metadata, captions and proposed schedules. | Publishing needs an explicit delegated lane or exact owner approval. No personal password sharing or automatic publishing through a draft credential. |
| Feature flags, preview access and quota changes | Request a change for named demonstration accounts/resources. | Authorised product/admin owner applies and records it, with expiry and rollback. No self-escalation. |
| Budget and billing | Inspect the relevant usage/budget information where supported. | Budget owner approves the cap and funding. Payment methods, invoices, purchasing and organisation billing administration stay with their owner. |
| CI/tool integrations | One identity per workload, scoped to the intended resources and action. | Security/platform owner approves auth method, secret storage, logs, expiry and revocation. |
| Production databases, customer secrets, root/IAM, signing/release keys and destructive administration | **No default access.** | A specific exceptional task needs separate scope, training and authorisation. Prefer an owner-run action or a synthetic reproduction. |

Read access can still reveal confidential data. “Read-only” is a capability limit, not permission to copy the result into prompts, screenshots, music, public repositories or third-party tools.

## Where keys would live

The starting proposal is to use **the employer's approved identity, vault and platform secret systems**. The actual products, device requirements and access process are unknown until Depot confirms them. Do not create a parallel personal credential store for company work.

Separate three identities:

1. **Human access:** Dean's individual account, with the organisation's supported SSO/MFA/passkey and managed-device requirements. Sign in through the supported client; do not share an employee login with an agent.
2. **Application/integration access:** a named integration identity with the minimum supported scopes. Store its secret in the approved vault or runtime secret binding, with an owner and revocation route.
3. **Job access:** short-lived workload identity when supported. Otherwise use a scoped job credential approved for that particular service, retrieved through the approved mechanism. Never reuse a personal interactive credential simply because it is convenient.

[OWASP's secrets-management guidance](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) supports central management, least privilege, attributable access and a defined lifecycle for creation, rotation, revocation and expiry. It also distinguishes identity exchange from permission to read a secret. Apply those principles through Depot's chosen systems rather than treating this document as an implementation.

For each approved credential, keep a **non-secret inventory entry**: owner, purpose, environment, resource scope, storage reference, expiry/rotation requirement and revocation method. Record credential identifiers where safe; never the credential value.

Inject secrets only into the authorised process through its approved mechanism. Keep values out of source, fixtures, manifests, shell history, command-line examples, build output, screen recordings, agent prompts and review records. Avoid recording an authenticated terminal until the visible command/output and environment have been checked for sensitive material. Log masking helps; it is not permission to print a key.

Use the supported official authorisation path for each tool. A browser or third-party cookie/token bridge is not a workaround for missing API permissions, plan access, client support or an employer restriction. Ask whether the chosen AI service can receive the proposed input at all, including its retention/training settings, before connecting company work. Public/synthetic drafts can proceed only within the existing authorised scope; confidential inputs need their own approved boundary.

## A bounded feature-flag request

It is reasonable to ask the product owner to enable a capability for a particular demonstration account. Whether the product supports that isolation, expiry or rollback is a question to verify, not an assumption. A request can be short:

```text
Purpose: reproduce one named customer-visible behaviour for a reviewed lesson
Account/resource: the named demonstration account and isolated project
Capability: the one flag, limit or preview needed; no other permission change
Duration: start and expiry, each recorded in Melbourne time and UTC
Budget: approved cap and the person who owns it
Evidence: expected observation and the synthetic fixture revision
Disclosure: what differs from a generally available customer account
Recovery: authorised owner removes the change; verification recorded
```

Keep a baseline account or evidence of ordinary defaults when the comparison depends on them. A raised quota, preview feature or special infrastructure allocation can change the result. It must not disappear from the limitations merely because the demonstration looks better.

## Agents, media automation and publishing

The proposed App Composer-inspired service uses **one permission model behind UI, REST and MCP**. An agent can read permitted evidence and propose drafts; a human owner reviews and approves. The server derives identity and resource scope from authenticated access, rather than accepting a role asserted in a prompt or request. These controls are proposed acceptance criteria; the current starter does not implement that service.

Bind a privileged approval to the actor, action, exact source/media revision, destination, resource scope, expiry and budget where applicable. A later edit needs a decision on the changed revision. Keep original timecoded feedback and the eventual destination receipt. Clef or another decision tool can compare eligible edits; it cannot verify factual truth, rights or customer outcomes.

A social automation should prepare a reviewable package before it receives publishing authority: approved copy, media hashes, captions/alt text, channel crops, destination and attribution parameters. Automated scheduling or publication still needs the established owner lane. Reading analytics does not imply permission to export audience data or create new tracking.

For any future mutation, test the same idempotency key with the same request returning the original receipt; changed content under that key must conflict. A stale revision must not overwrite a newer human change. A queued publication must recheck authority before its external action. If a paid call has an uncertain result, inspect the existing operation before retrying. See [SYSTEM.md](SYSTEM.md) for the full design contract.

## Budget and revocation are observable boundaries

An available subscription or credit balance does not constitute an approved budget. Agree the service, operation, maximum attempts, cap, expiry and owner before paid compute or generation. Where a provider cannot enforce a hard cap, state the residual risk and use an approved practical limit; do not describe an alert or an estimate as enforcement.

Depot's [CLI overview](https://depot.dev/docs/cli/reference/overview) says the organisation-credit readout excludes unbilled usage and certain allowances. Consequently it is **not sufficient by itself to prove a remaining safe spend limit**. Capture actual operation receipts and keep unknown cost distinct from zero.

Prove revocation only in an authorised, owned, synthetic environment. A useful acceptance test is:

1. Create or select an approved test principal scoped to one harmless fixture resource.
2. Confirm its intended read/propose operation succeeds; keep a sanitised receipt.
3. Have the authorised owner revoke the grant or credential through the actual control.
4. Attempt the same protected fixture operation and confirm denial, without exposing a secret or unrelated data.
5. Confirm a queued fixture action also refuses to proceed after revocation, if queues are part of the system.
6. Record identity reference, scope, revision, outcome and Melbourne/UTC timestamps, then remove temporary test material through the approved path.

Distinguish revoking an application grant from expiring an issued provider token: verify the effective behaviour and any documented delay. Logging out locally is not proof that all issued credentials are invalid. Do not exercise a destructive production action to test a boundary.

If a credential may have leaked, stop the affected recording/automation and use the company's incident route. The authorised owner revokes or rotates it and investigates access. Removing a visible string from a file alone does not invalidate the credential. Keep sensitive incident details in the approved private system.

## Questions to resolve with Depot

| Question | Decision it enables |
| --- | --- |
| Can the ordinary customer path plus an isolated demo organisation cover the first lesson? Which exact permissions does the selected Depot CI operation need? | The smallest workable access request. |
| Who owns demo accounts, account-specific flags, limits, cleanup and the budget? Can those changes expire? | A safe route to preview capabilities without admin access. |
| What identity, device, vault, token and audit requirements apply? How is emergency revocation handled? | The real credential lifecycle and onboarding checklist. |
| Which AI/media providers and input classes are approved? What must stay inside company-controlled systems? | An explicit hybrid production workflow. |
| What can I draft, merge, deploy, schedule or publish independently, and what requires whose review? | A documented delegated lane instead of either constant guessing or blanket authority. |
| Which analytics and customer-friction evidence may I use, and where can review artifacts be stored? | Useful measurement without unnecessary customer access. |
| Is any on-call or production response responsibility part of this role? | Scope, training and working-hours expectations before access expands. |

## CTA: approve the smallest first access request

For the first Depot proof, ask for a **named isolated demo environment, the documented capability for one scoped job, an approved budget or explicit no-spend route, and a technical reviewer**. Keep all other access at its agreed default. If no authorised remote account or budget is available, use the runnable local fixture and visibly retain **remote unverified**.

**Confidence: 95% as design judgement** that least privilege and explicit ownership are the right starting principles. Exact Depot internal roles, controls, approved vendors and account capabilities remain to be confirmed with their owners.
