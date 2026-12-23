# Late change

**At the desk** · Tonight’s programme changed after the backup ran. Decide which copy to trust and what must wait for the release owner. Keep the four calls and corrections as a local file.

**For engineers** · Run this from the repository root with Python 3.11+, Git, Node 22+ and a POSIX shell. Use a trusted machine. Only a synthetic Git project and two loopback services are involved.

```sh
python3 examples/last-call/shift.py
```

Open the printed HTML file. Make one wrong call before correcting it. Follow **Run record** and compare the request, backup, recovered commit and admitted list. Look for two passing checks but only one simulated release. In the last call, find the difference between a blocked route and a refused grant. If Git hooks cannot run on your temporary volume, set TMPDIR to an empty, writable local directory that permits execution and try again.

## How to run it by hand

1. Run `python3 examples/last-call/mirror.py` for the Git half. The two commits contain the actual radio editor and tests from this directory plus a fictional rundown. Local post-receive hooks record pushes on main. The initial backup lags by one commit. A manual push updates that one branch. The recorded lag includes deliberate inspection and correction. It cannot estimate a provider’s sync time.
2. In the printed directory, inspect `commands.json`. Each cold clone uses a file URL. Each warm fetch starts with the matching commit. `source.json` separates transfer, local queue and job seconds. One serial worker checks both existing copies while the original remote is deliberately unavailable. Compare the elapsed time with queue time before asking for a faster checkout.
3. Inspect the export and restore. From the printed directory, try the following with a fresh destination. Match the final hash to the request. The original hook remains at the original remote. Git bundles preserve reachable history and refs, not event hooks, approval records, project settings or credentials.

```sh
git -C backup.git bundle create ../second.bundle --all
git clone second.bundle second-restore
git -C second-restore fsck --full
git -C second-restore remote set-url origin "$(git -C desk remote get-url origin)"
git -C second-restore fetch origin
git -C second-restore rev-parse HEAD origin/main
```

4. Compare the release checks in `mirror.py`. A missing check, stale approval, second publisher and duplicate event are each refused. Restore the upstream connection and event delivery before relying on the previous workflow. Reconnect protected checks and compare the revision before releasing. A repository mirror alone does not replace event dispatch, pull request APIs, action downloads, package registries or account access. Those dependencies remain untested here.
5. Run `python3 examples/last-call/pilot.py` for the policy half. The local broker chooses a fixed list of destinations for each new job. The service independently checks the request. A guest cannot read, an editor cannot publish, and removing the editor’s grant prevents a queued read. The archive receives no requests. The broker constrains its own requests only. It provides no host-wide firewall or isolation for arbitrary code.

```text
desk → original Git → branch event → checked revision → release owner
    ↘ backup Git  → branch event → comparison only
job → route policy → test service → grant check → synthetic rundown
    ↘ blocked route                           ↘ refusal
logs and bundle → local temporary directory
```

## Pilot worksheet

Keep the existing release owner. Defer a hosted pilot until the outstanding requirements have evidence. No customer data, model calls, hosted tests or credentials enter this exercise.

| Requirement | Owner | Status and evidence |
| --- | --- | --- |
| One checked release and local history recovery | Release engineer | Tested locally in source.json and commands.json |
| Service reads, failed writes and revocation | Application owner | Tested in shift.json under access.jobs |
| Policy changes and restricted recovery | Network owner | Tested on the local broker, policies 0 through 3. Hosted enforcement unverified |
| Secret handling and usage | Operations | The two tokens stay in memory. The export checks for their absence. Count requests at both services in access |
| Cache trust | Build owner | No shared cache configured. Separate projects and credentials across trust levels before allowing builds from forks, other repositories, branches or external contributors |
| Identity and approval equivalence | Release owner | Unmet for a hosted replacement. Require evidence of branch protection, required checks, identities, app integration and environment approval before switching |
| Contract and recovery | Procurement | Awaiting confirmation of metadata use, subprocessors, model processing, support, incident notices, SLA, recovery times and data loss, backups, retention, deletion and export |
| Customer or regulated data | Data owner | Excluded. Obtain scoped approval and redact evidence before any external review |

**Offboarding drill.** Stop intake and cancel pending jobs. Remove connections and grants. Recheck a denied read, inspect the archive count and restore only the programme route. Stop the rehearsal with Control-C if needed. Its services end with the process. Keep the recovery bundle privately until the restored ref is verified. Delete the exercise’s printed temporary directory and downloaded decisions when done. For a hosted trial, revoke tokens and app trust, inventory retained artefacts and caches, submit deletion requests through the owning account and obtain confirmation including backup expiry before calling the exit complete.

## Sources to revisit

Checked 2026/12/24 Melbourne, 2026/12/23 UTC. [Depot Code](https://depot.dev/docs/code/overview) describes upstream mirroring and free public beta access. Recheck pricing, review UI and API coverage before considering migration. [CI compatibility](https://depot.dev/docs/ci/compatibility) lists partial environment support. Name matching alone cannot prove approval enforcement. [Network policies](https://depot.dev/docs/network-policies) distinguish an assigned profile from unrestricted access. Confirm the active revision, region and supported workload. [Security](https://depot.dev/docs/security) explains the project trust boundary for builders and caches. Recheck these sources after any provider or policy change.

**Agent prompt** · Run the local shift. Compare both commit IDs and both events. Which dependency still controls release? Show which access attempt never reached the archive and which reached the service after revocation. Keep the receipts, name any unproved assumption and leave hosted accounts alone.
