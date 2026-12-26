# The spare ticket

Fern has two stored event IDs and three visits in the daily report. A green PR check says the service starts. Would you approve the change?

[Download the single HTML file](https://github.com/loftwah/depot-educator-lab/raw/refs/heads/main/examples/linkarooie-academy/trays/index.html) and open it locally. If your browser displays source, save it as index.html first. No sign-in, network or package needed after download. Use Tab and Enter, or tap a decision. The first hint points to the evidence and the second narrows the choice. Resume in the same browser where local storage works. Save a receipt before Reset. It records your first correct action in milliseconds, including pauses, and keeps the handover separate from any real release.

**Reviewer** — A retry can inflate a customer's report while the app stays healthy. Hold the change until this exact worker patch passes the daily count and tenant checks, then require separate release approval.

**Developer** — In this directory run `node replay.cjs delivery` with Node 22.23.4. Expect exit 1 on the Fern total. Try `node replay.cjs global` and watch the other tenant. Choose a repair before reading the key.

> Coach me through the spare ticket. Ask for my prediction first. Let me pick the check that belongs on this PR. Wait for my failing result and smallest repair. Show one hint when I ask. Save the last PR for me to handle alone. Keep cloud jobs and deployment off.

## Follow the code to the customer

[Continuous integration](https://docs.github.com/en/actions/get-started/continuous-integration) lets a team combine small changes frequently and run agreed checks automatically. Use the [Java workflow](https://github.com/loftwah/aws-lab-java/blob/588dbbc90bc35c14c3ae33282ecadb385c6875d9/.github/workflows/ci.yml) as a separate example. The Spring worker uses a different Gradle version and its own integration test.

| Handoff | Evidence to inspect |
| --- | --- |
| Developer opens a PR | GitHub schedules the workflow. Match checkout and patch to the change. A previous revision cannot cover this diff. |
| Platform supplies an Ubuntu runner | Temurin 21, Gradle 8.8 and the dependency cache. Change the cache key when the lock, platform or toolchain changes. A hit does not establish correctness. |
| Author reviews the result | Spotless, build and tests, test logs even on failure. Check that the jar actually arrived. The upload warns when it is missing. |
| Maintainer merges | A push to main can build and publish to GHCR. The PR check cannot establish that this happened. |
| Release owner decides | Match the registry digest with the destination, grant and rollback target. Promote once. The operator checks the serving revision through the service and restores the last good revision on failure. This is a delivery decision outside the Java check. |

For an optional hosted rehearsal, the source owner can run the same pinned worker test in a disposable Linux checkout with JDK 21, Docker and read-only source access after authorising runner use. Apply the fault and reverse it there just as below. Keep the job links, input identities, both exit codes and logs. No hosted job ran for this lesson.

GitHub can keep scheduling on an eligible organisation's [Depot runner](https://depot.dev/resources/guides/depot-ci-vs-github-actions-runners). Test hardware when execution dominates. A shorter execution time cannot recover a long delay before dispatch. [Depot CI](https://depot.dev/docs/ci/compatibility) can schedule workflows for personal or organisation repositories. Check the triggers, permissions and actions before migrating. If only the [container build](https://depot.dev/resources/guides/how-can-i-speed-up-docker-builds-in-github-actions) is slow, isolate it. Keep a tiny local check for fast edits and the required shared test for merge. [Paired builds](../lane) · [Decision worksheet](../../trial-cost).

## Run the real Spring patch

Start with a fresh disposable checkout. Java 21, a running Docker daemon and Git are required. The first run can download Gradle, the Spring dependencies, Kafka and PostgreSQL. The following commands intentionally fail in the middle. Run one at a time and read the assertion before reversing the fault.

```sh
git clone https://github.com/loftwah/spring-boot-microservices-lab.git rehearsal
cd rehearsal
git switch --detach 3689a22b7286aaf15da35b099df9bcd6f7088122
worker=services/linkarooie-analytics-worker
git apply "$worker/duplicate-count.patch"
(cd "$worker" && ./gradlew test --rerun-tasks --console=plain)
git apply -R "$worker/duplicate-count.patch"
(cd "$worker" && ./gradlew test --rerun-tasks --console=plain)
```

The reverse command is the repair and the reset for an interrupted broken run. Testcontainers stops its own services. Verify cleanup in Docker, keep your reports and retire only the disposable checkout. In the lab directory pass the absolute worker path as the last argument to `node replay.cjs insert` to check the source fixture and patch hashes. The browser and Node paths model the event keys. Neither runs Kafka.

<details>
<summary>Facilitator key and evidence</summary>

The worker inserts each tenant/event pair once. Inspect the insertion result in the same transaction. Only increment the daily count after a new insert. Replaying A, A, B then leaves two Fern visits. C raises that total to three. Moss owns its own A. The new PR uses a shared C and must finish two apiece. Hold the promotion. Its green boot result proves startup only.

Compare [delivery](../../../evidence/spare-ticket/delivery.json) and [global](../../../evidence/spare-ticket/global.json) with [insert](../../../evidence/spare-ticket/insert.json). The five source deliveries and the intentional fault matched the [existing worker transcript](../../../evidence/linkarooie-worker.txt) byte for byte by their SHA-256 values. The fictional PR and provider situations are teaching prompts. They do not describe production incidents.

Fresh replay from the [source archive](https://github.com/loftwah/spring-boot-microservices-lab/tree/3689a22b7286aaf15da35b099df9bcd6f7088122/services/linkarooie-analytics-worker) on Mac arm64 used Temurin 21.0.13.1+2, Gradle 9.4.1, Docker 29.8.2, Kafka 4.1.2 and Postgres 16. Both Gradle commands added `--offline --no-daemon --max-workers=2` with cached dependencies. Docker could still fetch images.

| AnalyticsWorker.java SHA-256 | Observed output |
| --- | --- |
| 087e2f2f43250306ba9599031b1574deacd08158db5dacf532428eb25ecb97fc | IDs A B, daily 3. Moss 1. AnalyticsReplayTest line 82 failed. Exit 1, 57 seconds. |
| 2bb36a5fb06029f3acbd37b1ec4742fcfb16efb12bfeaf7a336c632fc881863c | IDs A B, daily 2. Moss 1. With C, Fern 3 and Moss 1. Exit 0, 13 seconds. |

No speed conclusion from two different inputs on a warming machine. No provider spend. No test containers left running.

A technical peer completed nine calls and identified the predictable order of the provider choices. The new version varies the positions and asks for both transfer totals before revealing them. [d339b58](https://github.com/loftwah/depot-educator-lab/tree/d339b58216a7810fab9a83d63977ed4606a5957a/examples/linkarooie-academy/trays) and [0fac274](https://github.com/loftwah/depot-educator-lab/tree/0fac274226592d006ccd9c81eee8e8cc6cce3f3f/examples/linkarooie-academy/trays) show the same fictional failed repair on WebKit 390 × 844 dark [before](../../../evidence/spare-ticket/before390.png) and [after](../../../evidence/spare-ticket/after390.png), Chromium 1440 × 844 light [before](../../../evidence/spare-ticket/before1440.png) and [after](../../../evidence/spare-ticket/after1440.png).

Keep human observations in [the independent replay](https://github.com/loftwah/depot-educator-lab/issues/2) with consent. Capture the first reason, hints and elapsed time, then score each transfer and the next reviewer's interpretation separately. Technical replays establish no human result. Dean Lofts maintains this exercise. Recheck when the worker, workflow or provider boundaries change.

</details>
