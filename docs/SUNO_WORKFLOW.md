# Suno: connection, budget and provenance

**Current state: disconnected/unverified in this lab; generation and release are blocked. Approved credit cap: 0. No account, plan, balance, model, callable tool or commercial entitlement has been established.**

This public source draft prepares a small experiment for the independent lab. Sharing this written workflow does not authorise an API call, media upload, purchase, generation, download that consumes an allowance, audio/video publication or voice model.

## Verified public capabilities

| Source | Observed fact | What remains unverified here |
| --- | --- | --- |
| [Official MCP page](https://suno.com/mcp) | Uses `https://api.suno.com/mcp`, supported-client sign-in and authorisation; advertises music generation, audio upload, Covers/Mashups/Extend and paid visuals. Requests use the account's credits. | Current connected tools and schemas, access to each feature, model, cost and private-output behaviour. |
| [MCP FAQ](https://help.suno.com/en/articles/14486145) | MCP is described as available across Suno plans, including Free. | Dean's plan and connected-client permissions. |
| [Studio export guide](https://help.suno.com/en/articles/13925249) | Studio describes full mixes, selected ranges and multitrack exports; audio exports are WAV. | Studio access, usable stem quality and whether any export is exposed through MCP. **Studio documentation is not an MCP tool contract.** |

Use the supported client's official connection flow. Do not use third-party cookie/token bridges, extract browser sessions, paste credentials into repository files, or substitute an unofficial endpoint. If the connected client cannot discover the required tools, record the gap and use the supported app only after its action is approved.

## Material rights ambiguity found during research

The [distribution page](https://help.suno.com/en/articles/2410177) links commercial use to songs made while subscribed to Pro/Premier. The [retroactive-rights page](https://help.suno.com/en/articles/2425729) says upgrading does not grant commercial rights to free-plan songs by default. These support the user's conservative generation-time rule.

However, the newer [paid-subscription page](https://help.suno.com/en/articles/9601665) refers to songs **downloaded while subscribed** and separately warns that commercial permission does not establish copyright. The [current Terms](https://suno.com/terms), effective **2026/09/03 (source date only; timezone unstated, Melbourne/UTC conversion unavailable)**, condition commercial use on a permitted download through an approved channel and retain separate restrictions for remixes. The Terms also require input rights and contain content-use permissions relevant to uploads.

**Lab decision:** retain generation-time plan evidence **and** approved-download evidence; do not infer that a paid download converts an old free draft into a commercially releasable song. Resolve any conflicting guidance against the account's current terms or an explicit Suno response before release. No commercial remix of another person's output is planned. Do not upload confidential employer material or another person's voice. This is an operational release gate, not a legal conclusion about copyright ownership.

## Discovery record before requesting a budget

Collect only the minimum non-secret evidence. Keep invoices, identity details and account screenshots outside the repository; record redacted facts and a private receipt reference.

| Field | Current value |
| --- | --- |
| Official server / client | `https://api.suno.com/mcp` / unverified |
| Authorised account and permission scope | Unknown |
| Plan at generation / next renewal | Unknown |
| Credit balance / applicable download allowance | Unknown |
| Callable tool names and schema revision or hash | Unknown; do not invent names |
| Selected model/version | Unknown; save `not_exposed` if the actual tool does not expose it |
| Cost of each approved action / maximum outputs | Unknown |
| Private generation behaviour | Unknown; verify before any request |
| Input, sample and voice permissions | Draft text only; human review pending |
| Lyric SHA-256 / beat-brief SHA-256 | Not locked |
| Approved credits / paid currency spend | **0 / 0** |
| Approver / approval revision / expiry | None |

A small proposed cap is not approval. Once actual costs are known, prepare a concrete request covering exactly two CACHE MISS treatments, a maximum number of outputs and retries, any stem/export fees, and an expiry. If the plan cannot satisfy the scope within the cap, return the estimate; do not purchase a plan or top-up.

## Execution after explicit approval

1. Re-check the approval's exact lyric and brief digests, account, allowed tools, credit ceiling, expiry and private destination. Confirm the spoken lyric and proof lesson passed human review.
2. Record pre-call credits, model/version if exposed, prompt, tool/schema revision and an operation ID. Both treatments reference **one identical lyric revision**.
3. Request the smallest allowed treatment A, then retain all returned clip IDs/statuses and reported cost. Request B only if the remaining cap covers it. No automatic Extend, Cover, Mashup, visuals, stems or extra candidates.
4. On timeout or unknown result, inspect status/library through an authorised read before retrying. A repeated prompt can create a second billable job. The manifest operation ID is a local duplicate guard, not a claim that Suno accepts idempotency keys.
5. Record failures as well as successes, post-call balance, actual credits, elapsed time and redacted request receipts. Keep missing provider data `unknown`; do not backfill a guessed model or cost.
6. Export only through an approved channel after confirming allowance and approval. Preserve provenance metadata. Review actual audio; an API success is not a quality pass.

## Exact-revision approval record

Use `templates/song-video-brief.json`. Required states are draft → human-reviewed lyrics → generation-approved → generated → human-listened → revision-approved → release-approved. Transitions are assertions backed by receipts, not automatic permissions. Any change to a lyric, beat brief, master or technical claim invalidates the affected approval.

For each clip save: input revisions and hashes, original prompt, intended treatment, provider/model if exposed, actual clip IDs, creation date in both zones, plan evidence, generation/download credits, rights source/version, private asset reference, human notes and exclusions. Store the small manifest in Git; keep large audio in the explicitly approved private asset destination. Never include secrets or private company/customer material.

## Release package gate

Human approval must cover the exact chosen audio/video revision, technical lesson, clean/explicit choice, lyrics, sounds, voice, sample rights, applicable plan and download evidence, privacy and any necessary employer/Depot brand permission. Check distributor rules then, rather than treating this starter as permanent legal clearance. Public sharing of this repository's source drafts authorises no purchase or audio/video publication.

Sources checked **2026/11/29 16:07 AEDT (Australia/Melbourne) / 2026/11/29 05:07 UTC**. Confidence in the public capability summary: **95%**. Confidence in commercial eligibility of any future track: **not assessed; no track or account exists in this lab**. Rights conflict remains an explicit open question.
