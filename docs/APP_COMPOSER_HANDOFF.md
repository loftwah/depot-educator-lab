# App Composer agent handoff

Use this in the existing App Composer agent session. It is a bounded read-only source audit; no production login, data export or deployment is needed. The purpose is to remove duplicate work while keeping this independent public source lab small. The returned report must be suitable for a public repository; private-source details stay in the owner's session.

```text
Audit the current App Composer checkout for Dean's public, independent
loftwah/depot-educator-lab. This is not Depot's official programme and Dean's
employment is not assumed. The lab starter already exists; do not build a new
personal platform or admin panel.

AUTHORITY
Read source and repository docs only. Do not edit source, create branches/PRs,
commit, install dependencies/tools, launch production checks, read secrets,
query private user/customer records, call paid services, generate media, post
messages, publish, merge/deploy, alter permissions or create a schedule. Return
the report in this session. Verify the source repository's actual visibility
before using implementation details in a public report. No copying of private
source excerpts, internal paths/revisions, personal platform data or company/
customer data into the lab. Read the checkout's AGENTS.md first and preserve
unrelated work. If an instruction conflicts with this read-only scope, report
the conflict rather than running a mutation.

FIRST ESTABLISH WHAT YOU ARE READING
Report owner/repository, branch, exact HEAD SHA and clean/dirty status for a
verified public source. If the checkout is dirty, distinguish public HEAD
evidence from unpublished working-tree observations; do not export the latter.
Do not dump the diff or private data. Use public commit-pinned source links.
State whether production identity was checked; it is not required and must not
be inferred from HEAD or a release note.

INSPECT THE EXISTING PATTERN
Find the actual owning files and read the relevant source/tests for:
1. Revision-bound owner feedback, original note retention, film timecodes,
   attempted deliveries, owner decisions and publication receipts.
2. The relationship between Share, Decisions, UI, REST and MCP. Identify the
   shared domain service where it exists; do not claim transport parity from
   a route name or roadmap entry.
3. Scoped read/propose versus review/publish; expiry/revocation; optimistic
   concurrency; idempotency-key plus request-digest handling; stale/revoked
   requests denied without mutation; uncertain paid outcome recovery.
4. Benchmark metadata: input and output identity, exact versions, failures,
   queue/execution/elapsed separation, observable cache state and cost per
   successful run. Keep technical results, lesson outcomes and production cost
   as separate measurements.
5. Source/date/impact/next-test intel entries. Locate the existing Tuesday
   public watch if its definition is available in source; do not duplicate it
   or inspect scheduler credentials. Missing definition means unknown.

KNOWN BASELINE TO RECHECK
The previous source audit read App Composer
a6669fc491044fb6ee4ffa76bc43e5b70d508aaf. At that revision,
src/lib/owner-feedback-contract.ts limited film feedback to keep-a-copy and
positions up to 35,000 ms. Verify the present code before recommending it for
the new 60–90 second uncut P0 proof. The separately owned Media Studio source
d7ca41b2233c006c5cdda57677568de52032661e had footage-export receipt scenes
capped at 60 seconds, with HD scenes at 3–10 seconds. Do not trim or disguise
the P0 proof to fit a tool. Preserve the complete local master; suggest a
scoped adaptation only if the supported path actually needs one.

OTHER REPOS
Only read sibling repos if they already exist locally and their instructions
allow this audit. Media Studio: loftwah/composer-media-studio. Prints/Rune:
loftwah/prints-desktop. Foilbury: loftwah/card-collector-bot. Verify each source's
visibility before exporting technical details. Otherwise mark unavailable;
do not clone, fetch, export records or claim an uninspected pattern. Keep
Astro/Workers, Vite/React, Bun games and Rust/Rune as they are.

OWNER-LOCAL PRIVATE SOURCES
Protocol 11 is private at the latest check. If the owner's already-authorised
local review needs that project, keep exact revisions, paths, code and private
implementation findings in the owner session only. Do not paste them into this
public repo or its issues. A separate generic design proposal may describe
synthetic rules testing, exact artifact identity or recovery without attributing
private implementation behaviour. Do not claim a public audit or source-backed
implementation result where the evidence cannot be shared.

OUTPUT
Return a concise Markdown report with:
- Exact public-source revisions and inspected public paths; source-observed, tested-now, previously
  reported and unknown evidence clearly distinguished. No tests run by default.
- At most three transfers ranked by concrete effort saved for the first lesson.
  For each: pain removed, source, smallest adaptation, acceptance behaviour,
  cost/authority boundary, unknowns and confidence percentage as judgement.
- A minimal synthetic JSON example for a lesson manifest linking source commit
  and working-tree hash, claim, receipt, clip revision/timecodes, owner review
  and destination receipt. Use clearly labelled synthetic placeholders; no
  copied live IDs, records, personal notes or tokens. State that the example
  is a proposed shape, not a validated existing API request.
- One recommended next change only, with owner repo, proposed focused PR,
  exact acceptance and the least costly check. This report does not authorise
  implementation. If a migration is later requested, deliver PR-only; use
  merge/deploy solely under a separately documented authorised lane.
- What should stay manual. Start with a manifest and existing editor; propose
  an admin view only if an observed handoff failure justifies it.

SUCCESS
We can make one independently replayed lesson and one engineer handoff with
less repeated work, truthful evidence and clear ownership. Keep the routine
two-minute release goal measured; it is never permission to skip critical
checks. Clef ranks blind edits against criteria and cannot establish facts.
```

The useful return is a short source-backed contract and one proposed improvement. It does not need a deployment, a new app, a personal archive export or a new automation.
