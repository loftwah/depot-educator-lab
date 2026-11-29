# Replay one lesson and pilot the engineer handoff

**Owner:** Dean. **Priority:** next after P0. **Dependency:** P0 artifact and instructions ready for a person to review. No person is invited or contacted by this issue.

## Why this work

A green test does not establish that the lesson helps someone. Validate comprehension and contribution effort before building more production software.

## Do next

Dean chooses an available human reviewer and, with their agreement, gives them [the replay template](../../templates/replay-report.md). They attempt the non-agent path without the creator fixing it for them. Capture the exact confusion, elapsed effort, result and unaided takeaway. Separately pilot [the engineer handoff](../../templates/engineer-handoff.md): engineer supplies problem, rough take and commit; Dean owns production. Before hiring, Dean can simulate the contributor role using his own synthetic project; label this self-pilot and do not count it as a recruited engineer or independent reviewer.

## Acceptance

### Existing-project application

After the small P0 and its independent replay, use [the existing-work map](../EXISTING_WORK_FIT.md) to select one real project behaviour. Suggested first choice: App Composer's existing synthetic feedback test retains original notes, handles retries and rejects stale revisions. Media Studio's export-receipt tests or Foilbury's focused tooling check are alternatives if their setup better serves the lesson. Qualify the actual command and runtime first; this source review did not execute those tests.

Keep [App Composer #1432](https://github.com/loftwah/app-composer/issues/1432) and [#1463](https://github.com/loftwah/app-composer/issues/1463) authoritative for feedback/Decisions changes. A current 35-second, single-film feedback limit must not force the P0 recording to be shortened. Ordinary review notes can support the pilot while a necessary adaptation is handled in its owning project.

Personal `loftwah/*` repos are supported by Depot CI, while Depot's GitHub Actions runner product requires organisation-owned repos. Qualify one Linux Depot CI job only after the actual account/repo permissions and budget are approved. Preserve the current Cloudflare/native runtime and release lane; do not import deployment secrets or move repository ownership. [Official product comparison](https://depot.dev/resources/guides/depot-ci-vs-github-actions-runners)

### Pilot acceptance

- [ ] Name the selected current source revision, meaningful behaviour, existing owning issue and actual direct command. Record source-only, locally exercised and remotely exercised states separately.
- [ ] Retain one real failure and smallest repair, exact input identity and the same assertion. Any authorised Depot execution needs actual run IDs, conditions and cost; otherwise retain remote unverified.
- [ ] Record whether this is an independent human replay, separate-agent machine replay or self-pilot; never conflate them.
- [ ] Bind replay to exact source, working-tree input and reviewed artifact revision, with observed environment and result.
- [ ] Preserve one original timecoded concern, an addressed/unresolved decision and a corrected revision. Review approval binds only the corrected bytes.
- [ ] Measure engineer and producer minutes separately. The suggested 15 engineer minutes is a hypothesis, not a quota.
- [ ] Keep technical correctness, lesson outcome and production effort separate. Retention/activation/repeat use stay unknown if unavailable; agree Depot's actual activation event in an interview or authorised role.
- [ ] Record what should stay manual and one next improvement. No admin build until the measured repeated-friction gate in [SYSTEM.md](../SYSTEM.md) is met.
- [ ] Return a public-safe summary; confidential reviewer notes and permission evidence stay in the approved private place.

## Done evidence

One human replay report, one labelled handoff pilot, exact-revision feedback and owner Decision with outcome, limitation and next step. Passing local validators is a supporting check, not the human result. No outreach, deployment or publication is authorised by this issue.
