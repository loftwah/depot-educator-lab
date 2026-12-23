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
