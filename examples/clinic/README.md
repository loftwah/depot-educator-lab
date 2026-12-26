# Why did a one-line edit reinstall every gem?

Open [the build clinic](index.html) from your checkout. Predict what happens when you edit `app.rb`. Save on this device before closing the tab, or download your session to take the prediction to another browser. Open only session files you trust. A downloaded copy can contain notes you typed. Forget session clears the saved browser entry. Delete downloaded copies separately.

## Run it without help

From the repository root, run `make docker-cache` with Python 3 and a running Docker daemon with Buildx. The [replay](../docker-cache/replay.py) downloads public images and uses a temporary builder. Compare [the original](../docker-cache/Dockerfile.before) with [the repair](../docker-cache/Dockerfile.after). Both must return the changed status. Look at the install step, then predict what happens if you change the lockfile instead.

In the clinic, choose the original Dockerfile to see the suggested change. Only a byte match earns a patch. An unfamiliar file gets no proposed edit. Pick the Worker case to separate the job that builds an app from the host that runs it. Follow [the build comparison](../../docs/COMPOSER_BUILD_COMPARISON.md) for a local exercise. Use [provider help](https://depot.dev/docs/ai-at-depot) for account questions. The clinic has no access to your dashboard.

## Take a question to your agent

Choose **Teach my agent** and copy the pinned question, references and expected check. Alternatively configure a local stdio MCP server in your chosen client with command `node` and one argument, the absolute path to [mcp.cjs](mcp.cjs). Use Node 22 or newer. Ask for `review_lesson` with lesson `source` and step `hint`. The other lessons are `lock`, `worker` and `unknown`. Steps are `hint`, `explain`, `proposal` and `pack`. The optional digest is the SHA-256 of the selected teaching fixture. Do not send file contents.

The browser and the tool call [the same read-only function](lesson.js). It cannot read a repository, run a patch or deploy. Browser predictions and corrections stay separate until you deliberately share them. Run `node examples/clinic/check.cjs` to compare both interfaces. No hosted model is needed.

## What the replay established

On 2026/12/24 in Melbourne (2026/12/23 UTC), the [pinned fixture](https://github.com/loftwah/depot-educator-lab/tree/ea60cd53fd197a4c3eb822afe8f5d14baa460b34/examples/docker-cache) ran nine local attempts. Bundler ran after the first source edit (4.302 s overall), stayed cached after the same edit with the repair (0.549 s) and ran again after the lockfile change (4.230 s). These are single observations. Compare the cache decisions across machines before comparing seconds.

The direct replay needed no hints. A separate scripted pass took one hint and one patch suggestion on the same starter. Both paths identified the source change and the lockfile exception. An unknown Dockerfile got no patch and an unsupported runner question got no assurance. Neither path incurred provider fees. Local compute was unpriced. These checks establish behaviour only. Learner explanations and intervention rates still need an independent session.

## Handoff

**For the team** · A small app change can trigger minutes of unnecessary work. Check which files the build reads before the expensive step.

**For the developer** · Keep the lockfile in the dependency layer. Copy application code after installation. The replay removes its temporary builder on exit. If Docker is unavailable, compare the two files and mark execution pending. Tested with Python 3.13.14 for the package checks, Docker 29.8.2, Buildx 0.37.2 and Node 22.23.4.

> Read the two Dockerfiles under examples/docker-cache. Ask which change will invalidate the install. Point to the line that explains it. Give me the local replay command, leave my files untouched and wait for my result.

## When a replay fails

Keep the original wording and evidence in the approved workspace. From the repository root, use Python 3.11 or newer. This example uses fictional feedback.

```sh
python3 scripts/learning.py add <<'JSON'
{"thread":"transfer","owner":"Lab maintainer","wording":"Where did my note go?","evidence":"private capture 1","revision":"7fd30be","task":"Change cases before recording","help":"none","outcome":"failed","decision":"correct","reason":"The note disappeared."}
JSON
python3 scripts/learning.py review transfer
```

Use the same local thread key for each attempt. Record who owns the next check, the exact revision, what assistance was used and a pointer to the result. Send the corrected exercise back in the original conversation. Ask another person or agent to repeat the same steps and say which did the work. Append that result with its own evidence. Use `inconclusive` for missing evidence and `defer` or `stop` when another attempt cannot settle the question. A successful replay can support `keep`. It says nothing about other learners.

The inbox shows what to investigate next. Review compares each saved dependency with the checkout, including missing files. A changed Dockerfile flags the affected exercise for review. It cannot invalidate a claim on its own. Compare attempts only on the same task and setup. Preserve assistance and missing observations. See [Measurement](../../docs/MEASUREMENT.md).

`decision` prepares a Decisions brief for local review. It deliberately omits free text, identities, evidence and thread keys. No brief is sent. Keep private notes out of public search, exports for publication, analytics and team reports. These records live in a separate table in the ignored local editorial database. Only collect material approved for that location. Redirect `review` to a private file for a full export. Keep it only through the correction review, then run `python3 scripts/learning.py forget transfer` and remove any exported copies in their own workspaces. There is no automatic expiry. Do not use the ledger to rank people.

## Bring one question to a partner

[Run a paired replay](workshop.html). A session keeps your private working notes. A card contains only the displayed question, fixture revision, check, recent help steps, first reference and the note you preview. You choose whether anyone receives it. Record a result after exporting the card if you also want it in your own history.

The [first reported interruption](https://github.com/loftwah/depot-educator-lab/issues/35) is a useful test for the next pair. Enter a note in Private runner, change cases and come back. In 7fd30be the prediction survived but the note disappeared. After [the correction](https://github.com/loftwah/depot-educator-lab/pull/137) a repeat on WebKit at 390 CSS pixels recovered both in a new browser. Record the note once and reload. Look for one result. The facilitator keeps the report and attribution with the original private thread.

## Clinic 2

Start with **App edit** for a slow install. Try **Lockfile edit** on the same build to see where the repair stops helping. **Worker hosting** follows the handoff from a runner to a live request. **Private runner** asks what you can conclude without access to a job. You can use all four offline. A remote agent surviving a laptop shutdown is a separate [handoff exercise](../../docs/COMPOSER_BUILD_COMPARISON.md).

Watch the silent four-step reconstruction or open its transcript. Each caption and the matching instruction come from [the same sequence](replay.js). Step through at your pace. Check the [original recording of the build results](../../evidence/docker-cache-replay-20261206.json) or use the direct command above. The Dockerfile and local receipt are enough for this exercise. Dockerfile Explorer can help inspect another file, hosted logs can explain a specific remote job and a provider assistant can help with account questions. None of those services has seen this local run.

Record your result before changing your prediction. New results keep that prediction alongside the explanation. Imported older results have no recorded prediction of their own. The session lists the fixture revision and the clinic edition that exported it. Download it before switching devices. [Report a correction](https://github.com/loftwah/depot-educator-lab/issues/32) with the edition and the failing step. Keep the session file private.
