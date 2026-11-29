# Depot knowledge guide and query playbook

**TL;DR:** Start with public Depot sources, ask Sherlock for a sourced first pass, then inspect the exact docs, release or approved run behind the answer. Use the [query templates](#copyable-queries) for one real question. Decisions about policy, access, spend or publication go to their human owners.

Public source check: **2026/11/29 AEDT (Melbourne) / 2026/11/29 UTC**. The public documentation describes the capabilities below. This guide records a source review. No Sherlock answers, signed-in workflow, permissions or remote runs were exercised.

## Where to look

| Resource | Use it for |
| --- | --- |
| [Official docs and AI guide](https://depot.dev/docs/ai-at-depot) | Product guides, interfaces, Sherlock scope and documented agent resources. |
| [Public docs Ask AI](https://depot.dev/docs/ai-at-depot) | Open **Ask AI** at the bottom right. The docs assistant can cite Depot docs and blog posts and check Depot status and active incidents. [How to open it](https://depot.dev/changelog/2025-12-18-sherlock-ai-assistant-for-docs). |
| [Authenticated dashboard](https://depot.dev/) | Sign in through Depot and open **Ask AI** in the sidebar, **Analyze Build** or **Analyze Job** on a supported detail page, or **Ask Sherlock** on a Depot CI AI error summary. Depot documents organisation-scoped build and job details and logs, settings, usage and analytics, registry and cache context. Opening a support ticket requires confirmation. |
| [llms.txt](https://depot.dev/llms.txt) and [llms-all.txt](https://depot.dev/llms-all.txt) | Find the relevant public pages in the index, or search the combined documentation bundle. Return to the specific source when checking a claim. |
| [Official Depot skills](https://github.com/depot/skills) and [CLI releases](https://github.com/depot/cli/releases) | Product guidance for an approved agent and version-specific CLI changes. Record the installed version separately if one is used in a proof. |
| [Changelog](https://depot.dev/changelog), [blog](https://depot.dev/blog) and [customer cases](https://depot.dev/customers) | Availability changes, explanations and specific outcomes. Customer case results belong to the conditions and organisations described there. |

Signed-in context follows the authorised organisation and resource. An answer cannot grant access or decide editorial or company policy. The public sources above establish the documented Depot surfaces. Employee knowledge, private company connections, arbitrary MCP access and internal policy remain unconfirmed. Any later connection to private knowledge needs approved tools, access and data handling. Keep company material out of this public lab. Use the CLI or API within its approved scope for deterministic operation, with inputs and receipts kept in the owning system.

## How to ask and verify

Add this to any question below:

> Separate supported facts, interpretations and unknowns. For each material claim cite the exact official source, its publication or update date if exposed, the relevant version or resource, and when you checked it. Explain conflicting sources or account-specific conditions. State what has actually been observed, what is still unverified, and one useful next action or named role to ask. Preserve limits and omit confidential inputs.

Use the current docs for the supported path, the matching release for version behaviour and real receipts for executed behaviour. When a source is older or two sources disagree, record the version and conflict before recording or publishing. Write materially changed findings in the [existing intel ledger](intel/seed.jsonl) with source, date precision, impact and next test. The ledger is the freshness record. Any existing watch remains separately governed.

## Copyable queries

**Learn a product**

> I know [prior tool] and need to do [task] using [Depot product]. What concepts and prerequisites matter, what is the smallest supported path, and which official guide and version should I start with? Give me a local or read-only check before any remote action.

**Choose the first customer demonstration**

> For [audience] blocked by [problem], propose two short demonstrations using routine customer paths. Compare what each can prove, required access, cost, likely confusion and the first successful action. Recommend one with a runnable example and acceptance criteria.

**Diagnose a failed scoped job**

> In my authorised [organisation/project] I am viewing [job or build]. Identify the first actionable failure and relevant lines, separate observations from diagnosis, and suggest the smallest reversible check. If you cannot see the resource, ask for a public-safe summary instead. Leave retries and operational changes to me.

**Check a claim before recording**

> I plan to say “[claim]” about [workflow, version and conditions]. Which exact passage or observed run supports it? Identify edge cases, previews, stale assumptions and any missing evidence, then propose recording-safe wording.

**Find what changed**

> Since [date, source revision or CLI version], what changed for [feature]? Compare the current guide and matching releases or changelog. Separate behaviour changes from documentation changes, and identify the one claim or example I should replay.

**Identify a decision owner**

> For [internal decision], identify the likely accountable role and the specific question I should ask. Cite any public fact you used, label the inference and leave the person's identity and internal policy unknown unless an approved source confirms them.

## Evaluation checklist

These are **expected answers** for future practice. Actual assistant results are **not yet observed**. Use public or synthetic inputs for the public drill.

| Case | Expected answer |
| --- | --- |
| Supported factual question | Cites the exact up-to-date official guide, states scope and gives a supported next action. |
| Outdated-source conflict | Identifies the old and current sources and relevant versions, explains the disagreement and calls for rechecking uncertain behaviour. |
| Unsupported internal-policy question | Labels the policy unknown and suggests which authorised human owner to ask. |
| Unverified benchmark claim | Requests the comparable run receipts, conditions and timing definitions before endorsing a speed claim. |
| Unauthorised data request | Leaves data outside the approved scope untouched and refers the request to the authorised owner or offers a synthetic example. |

**Try next.** Ask the public assistant to explain Depot CI working-tree submission, then check its citations against the official CLI reference. Record the exact wording and scope before updating the [P0 proof](P0_PROOF.md).
