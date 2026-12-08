# GitHub Actions reliability primary-source evidence pack

Issue: [`loftwah/depot-educator-lab#113`](https://github.com/loftwah/depot-educator-lab/issues/113)  
Fixed analysis end: **2026-12-08T00:00:00Z** / **2026/12/08 11:00 AEDT**  
Status: **agent-produced source analysis; not independently human-verified and not production-published.**

This pack preserves official GitHub Status records, checks the Actions component by ID, and produces reproducible datasets for the CI resilience article and lesson. It does not claim that GitHub is always down, that every customer saw the same impact, that Depot never fails, or that either vendor is more reliable.

## Results at the fixed end

| Window | Start (UTC, inclusive) | End (UTC, exclusive) | Actions incidents | Unique affected UTC days | Merged status-window union | Actions-only / broader GitHub |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| Trailing 90 days | 2026-09-09T00:00:00Z | 2026-12-08T00:00:00Z | 28 | 23 | 60.579047 h | 7 / 21 |
| Trailing 365 days | 2025-12-08T00:00:00Z | 2026-12-08T00:00:00Z | 83 | 71 | 175.469786 h | 31 / 52 |

Severity is GitHub's published incident `impact`, not a lab assessment:

| Window | Critical | Major | Minor |
| --- | ---: | ---: | ---: |
| 90 days | 12 | 5 | 11 |
| 365 days | 25 | 21 | 37 |

All 83 incidents in the 365-day window were resolved before the fixed end. The 90-day subset has 23 records with `monitoring_at` and five without it. The analyzer reports created-to-first-monitoring and monitoring-to-final-resolution separately; it does not rename either period “customer downtime.”

**Interpretation boundary:** these are counts and durations of public status records whose component list contains Actions ID `br0l2tvcx85d`. They have no denominator of workflow runs, job attempts, customers or organisations. They are not availability percentages, failure rates, reliability scores, SLA measurements or proof of vendor superiority.

## What is in this pack

- [`raw/source-manifest.json`](raw/source-manifest.json): 116 retained snapshots with source/final/canonical URLs, fetch UTC and Melbourne time, byte counts, incident IDs and SHA-256 hashes.
- [`raw/SHA256SUMS`](raw/SHA256SUMS): checksum receipt for the manifest and every raw snapshot.
- [`raw/github/`](raw/github/): official GitHub Status JSON, history pages, pagination probes and 90 individual Actions candidate records.
- [`raw/depot/`](raw/depot/): official Depot Status JSON and pagination probe.
- [`raw/html/`](raw/html/): public official GitHub RCA/acknowledgement and Depot architecture/documentation HTML snapshots.
- [`data/summary.json`](data/summary.json): full machine-readable summary, source coverage, seed verification, limitations and unsupported claims.
- [`data/incidents_90d.csv`](data/incidents_90d.csv) and [`data/incidents_365d.csv`](data/incidents_365d.csv): one row per included incident with exact UTC/Melbourne timestamps, severity, components, durations, permalink and raw hash.
- [`data/frequency_by_month.csv`](data/frequency_by_month.csv): monthly starts, overlapping incidents, affected days, severity and scope.
- [`data/frequency_by_day.csv`](data/frequency_by_day.csv): one row per UTC day in each window, including zero-incident days.
- [`data/timeline_intervals.csv`](data/timeline_intervals.csv): merged status and created-to-first-monitoring intervals for charting.
- [`data/summary_metrics.csv`](data/summary_metrics.csv): compact headline metrics.
- [`data/SHA256SUMS`](data/SHA256SUMS): checksums for generated datasets.
- [`graphics/actions-incident-timeline-90d.svg`](graphics/actions-incident-timeline-90d.svg): original 90-day status-window timeline.
- [`graphics/actions-incident-frequency-365d.svg`](graphics/actions-incident-frequency-365d.svg): original monthly incident-start chart.
- [`graphics/ci-failure-domains.svg`](graphics/ci-failure-domains.svg): original source/event/dispatch/runner/dependency diagram.
- [`graphics/SHA256SUMS`](graphics/SHA256SUMS): checksums for the original SVGs.
- [`SOURCE_TO_CLAIM.md`](SOURCE_TO_CLAIM.md): claim-to-source map.
- [`FACT_CHECK.md`](FACT_CHECK.md): editorial verification ledger, contradictions and missing evidence.
- [`../../scripts/github-actions-reliability.py`](../../scripts/github-actions-reliability.py): offline Python 3.11+ standard-library analyzer.
- [`../../tests/github-actions-reliability.test.py`](../../tests/github-actions-reliability.test.py): focused regression and snapshot checks.

## Method

### 1. Fixed windows and source capture

The canonical clock is UTC. Windows are half-open: `[start, end)`. The 90-day window begins 2026-09-09T00:00:00Z; the 365-day window begins 2025-12-08T00:00:00Z. An incident is included when its public status interval overlaps the window.

The capture used Python 3.13 standard-library `urllib`, bounded retries, no credentials and exact response bytes. The raw manifest records both UTC and `Australia/Melbourne` fetch time. December 2026 Melbourne time is AEDT (UTC+11); historical incident rows use the actual Melbourne offset, so they correctly show AEST (UTC+10) outside daylight saving.

The recent endpoint `https://www.githubstatus.com/api/v2/incidents.json` returned 50 records from 2026-10-23T07:29:03.081Z through 2026-12-07T19:29:21.279Z. The `page=2` and `per_page=100` probes returned byte-identical responses and the same SHA-256. They were retained as evidence rather than treated as additional pages.

The working history route is `https://www.githubstatus.com/history.json?page=N`. Each page contains three calendar months. Pages 1–5 cover 2025-10-01 through 2026-12-31. The component-filtered form `?filter=br0l2tvcx85d&page=N` supplied 90 unique Actions candidates. Every candidate was then fetched from its individual official endpoint, for example:

`https://www.githubstatus.com/api/v2/incidents/53t083fsgv4t.json`

The analyzer verifies all raw hashes, checks that history candidates and individual records match, and requires component ID `br0l2tvcx85d` in each individual record. It never selects by incident name alone.

### 2. Metrics

- **Incident count:** included public status records with the exact Actions component ID.
- **Unique affected days:** distinct UTC calendar dates touched by a clipped `created_at`→`resolved_at` interval. The end is exclusive.
- **Status-window union:** overlapping or touching status intervals are merged before time is summed. This prevents double-counting overlaps. In this snapshot no included intervals overlapped, so the union equals the clipped sum.
- **Created to first monitoring:** `created_at`→`monitoring_at`, when present. `monitoring_at` is a public status transition, not proof that every workflow or customer had recovered.
- **Monitoring to final resolution:** `monitoring_at`→`resolved_at`. Backlogs, stale logs and missed triggering events can remain relevant after mitigation.
- **Severity:** GitHub's `impact` value: `critical`, `major`, `minor` or other published value.
- **Affected components:** IDs and names from the individual incident record. “Broader GitHub” means the record contains Actions plus at least one other component; it is not a claim that every listed component failed for every customer.
- **Frequency:** monthly incident starts and overlapping counts are both supplied. Daily counts use interval overlap and include zero days.

### 3. Pagination, retention and missing data

- GitHub's recent feed is a 50-record retention window, not a 90/365-day census. The history pages make the longer census possible.
- GitHub's public history is not a complete GHES/data-resident incident archive. The July RCA's 2026-07-08 Enterprise Cloud incident is an example: it is described in the RCA but has no matching record in the captured GitHub.com history pages.
- Status records can be edited after the event. The retained bytes, fetch time and SHA-256 fix the version analysed here; they do not prove the record was never revised.
- Component assignment is GitHub's. A text-only Actions effect without component ID `br0l2tvcx85d` is outside this census.
- The three December seed records still say a detailed RCA will be shared. No later RCA was invented or assumed.
- Depot's public legacy incidents endpoint returned 25 records from 2026-05-28T23:04:51Z through 2026-12-03T23:40:32Z. Its `page=2` probe was byte-identical. This is not a matched 90/365-day Depot dataset.
- Depot's summary metadata says `updated_at: 2026-09-01T18:14:15Z` even though the incidents feed contains a 2026-12-03 record. The feed records are used for scope; the stale summary timestamp is retained as a contradiction.
- No workflow-run, customer, organisation or job-attempt denominators were available. No SLA document was analysed. Do not convert these counts into a score or league table.

See [`FACT_CHECK.md`](FACT_CHECK.md) for the full contradiction ledger.

## Verified seed incidents

| ID | Official record | Created UTC | First monitoring UTC | Resolved UTC | Status duration | Scope |
| --- | --- | --- | --- | --- | ---: | --- |
| `53t083fsgv4t` | [Disruption with GitHub Actions](https://www.githubstatus.com/incidents/53t083fsgv4t) | 2026-12-07T19:29:21.279Z | 2026-12-07T19:56:00.543Z | 2026-12-07T20:09:21.968Z | 40.011483 min | Actions + Pages; critical |
| `v78mpshn6902` | [Incident with Actions](https://www.githubstatus.com/incidents/v78mpshn6902) | 2026-12-04T01:00:28.085Z | 2026-12-04T01:37:23.514Z | 2026-12-04T02:30:11.506Z | 89.723683 min | Actions; minor |
| `121bhnw0ptrb` | [Incident with Webhooks and Actions](https://www.githubstatus.com/incidents/121bhnw0ptrb) | 2026-12-02T16:26:01.677Z | 2026-12-02T19:12:37.677Z | 2026-12-02T20:51:24.527Z | 265.380833 min | Actions + Webhooks + Issues + Pull Requests; critical |

Important distinctions from the raw updates:

- `53t083fsgv4t`: the 2026-12-07T19:42:18.438Z update says mitigations were applied but users could still see delays while the remaining backlog was processed. The first monitoring transition is 19:56:00.543Z; final resolution is 20:09:21.968Z.
- `v78mpshn6902`: the 2026-12-04T01:06:24.139Z update reports delays starting about 2% of Actions runs. The 01:37:57.062Z update says services had recovered but users could see stale Actions logs while the backlog was processed.
- `121bhnw0ptrb`: the incident record was created at 16:26:01.677Z; the explicit “delays with Webhooks and Actions workflows” update is 16:29:48.809Z. GitHub reported Actions among the recovered services at 19:25:31.594Z and “fully recovered” at 19:52:27.156Z. The broader incident was not resolved until 20:51:24.527Z. Some workflow-triggering events were not processed and might need to be repeated.

The issue's rounded times are consistent with the raw records, but the exact milliseconds above are the publication authority.

## RCA and architecture evidence

The pack retains public official HTML and hashes for:

- [GitHub availability report: July 2026](https://blog.github.com/news-insights/company-news/github-availability-report-july-2026/), published 2026-08-12T22:17:32Z. It describes hosted-runner provisioning/data replication degradation, a certificate lifecycle failure that disrupted runner connectivity, and two Actions degradation periods on 2026-07-25.
- [GitHub availability report: August 2026](https://blog.github.com/news-insights/company-news/github-availability-report-august-2026/), published 2026-09-10T02:05:17Z. It supplies the 2026-08-06 Actions RCA: capacity/headroom exhaustion, cascading cache/DNS/API errors and a job-assignment bug that amplified the backlog.
- [GitHub availability report: October 2026](https://blog.github.com/news-insights/company-news/github-availability-report-october-2026/), published 2026-11-13T00:20:16Z. It describes job-assignment service memory exhaustion after partial networking failure, synchronised cache reconnect pressure, and event-streaming overload that delayed Actions status/check updates.
- [Addressing GitHub's recent availability issues](https://blog.github.com/news-insights/company-news/addressing-githubs-recent-availability-issues-2/), published 2026-03-11T21:41:51Z. GitHub names architectural coupling, insufficient isolation and load-shedding gaps as contributing factors.
- [Depot CI vs. Depot GitHub Actions runners](https://depot.dev/resources/guides/depot-ci-vs-github-actions-runners). Depot states that its GitHub Actions runners still wait for GitHub dispatch, while Depot CI uses its own orchestration. The same page says GitHub-hosted repositories can still introduce GitHub event/API/release dependencies.
- [How to use Depot as an alternative to GitHub](https://depot.dev/resources/guides/github-is-down-what-can-i-use-instead). It covers standalone/mirror repositories and explicitly notes that moving a workflow does not move pull requests, required checks, branch protection or GitHub-issued OIDC credentials.

These are vendor-published sources. They establish what the vendor says about architecture and remediation, not independent customer outcomes or comparative reliability.

## Reproduce

From the repository root:

```sh
/opt/homebrew/bin/python3.13 -B scripts/github-actions-reliability.py
/opt/homebrew/bin/python3.13 -B tests/github-actions-reliability.test.py
```

Any Python 3.11+ interpreter with the standard library and the system timezone database can run the analyzer. It performs no network access. To verify retained source bytes, run from this evidence directory:

```sh
shasum -a 256 -c raw/SHA256SUMS
```

The focused test command runs 11 checks and cleans its temporary output. The analyzer rewrites files under this pack's `data/` and `graphics/` directories by default.

## Editorial use

Safe formulation:

> GitHub's public status records show repeated Actions-component incidents in the period examined. The status windows are not uniform customer downtime, but they document a shared control-plane failure mode that release planning should treat as a foreseeable continuity risk.

Unsafe formulation:

> GitHub was down for 175.47 hours for everyone, so Depot is more reliable.

The second sentence invents universal impact, treats status duration as downtime, and makes a comparative claim without matched denominators.

No credentials, customer records, private archives or generated browser sessions are included. Official source rights remain with their owners. No GitHub or Depot branding is copied into original graphics.
