# Who lost a click?

Fern and Moss both send an event called A. Count each ID once across the whole service and Fern still gets two clicks. Moss gets none. Can a reviewer ask for that failure to stay visible, then check what a second client actually received?

[Try the counts by hand](README.md#try-the-choices) first. Use this exercise for [the first Maestro integration](https://github.com/loftwah/depot-educator-lab/issues/36) when the handoff matters. It makes one fictional review in a disposable queue. It leaves the public Academy empty.

## Run the review

Start in the Lab checkout. The run executes local code from both projects. Use trusted copies. Tested on macOS with Node 22.23.4, Python 3.11.18, [App Composer](https://github.com/loftwah/app-composer/tree/ef840fb78711ea607c722c34ca7999c30e5fdc27) alongside the Lab and Playwright 1.67.0-alpha-2026-12-17 in a separate tools directory. Install Composer dependencies with its pinned pnpm and frozen lockfile. Use a local Chrome installation or omit CHROME_CHANNEL for Playwright's installed Chromium.

```sh
(cd ../app-composer && pnpm install --frozen-lockfile)
export PLAYWRIGHT_MODULE=/absolute/path/to/node_modules/playwright/index.mjs
export CHROME_CHANNEL=chrome
review=$(mktemp -d)
node examples/choices/rehearse.mjs ../app-composer "$review/review.json"
node examples/choices/rehearse.mjs --check "$review/review.json"
```

The run expects the global rule to fail at 2/0. The repaired rule counts by customer and event, producing 2/1, then 3/1 on the changed batch. A hash links the release, checks, units, replay script, proposal and counts to the request ID. The Decisions context carries the counts and lesson revision. A material change produces a new question ID.

The browser submits “Keep the failed count for Moss visible before showing the repair.” Expect response revision 1 with no selection. A separate MCP process reads the same brief and response. The check reruns the local lesson with just Node, Python and the Lab sources. It checks the receipt checksum and lesson match. Anyone can recompute a checksum. Keep the original receipt to compare notes. A match establishes neither identity nor approval.

For a read-only agent handoff, ask “Run the receipt check against this checkout. Which count disproves the global rule? What does the second batch test? Leave the review unchanged.” Give it only this fictional example.

## What has authority?

The existing Composer Decisions plugin owns the queue. The runner maps a fictional workspace to an isolated administrator ID and gives each caller a narrower job. The proposer can add. The reader can read. The reviewer can read and respond. Publication has no grant in this exercise. The browser loads the actual Decisions review form with local request interception. Its API requests and the MCP tool use the same route schemas and handlers. SQLite stands in for D1. The exercise supplies the principals locally. Hosted sign-in, concurrent D1 writes and production permissions need separate tests.

The SDK client starts a stdio server with a temporary session bound to one workspace and one brief. The server opens the database read-only and checks the grant on every call. A second workspace cannot read or change the record. Passing a workspace in the input fails. Removing the grant fails the next read on the connected client.

An identical proposal returns the original ID. Changing the question under that ID conflicts. A stale brief or response cannot replace the saved note. If the reply goes missing, read the saved revision and compare the note and selections before trying again. A different note requires a fresh review.

## Keep or recover a result

The operator owns the local machine, dependencies and backup. Each run copies the database, opens the copy read-only and checks both revisions before removing temporary state. The optional export uses a new file with owner-only access. Back it up alongside the source revisions. Recover a damaged export from that backup and rerun the check. To roll back the exercise, return to the recorded checkouts and rerun into a fresh directory. The export is a review copy and cannot update a live queue.

Three runs on one Mac took 207, 103 and 109 ms to prepare the question and replay the counts. Adding the form, API, conflict checks, two clients and recovery took another 5,543, 2,743 and 10,132 ms respectively. The successful client session including startup and revocation took 415, 396 and 493 ms within those totals. Backup and readback took 1, 3 and 2 ms. Each run needed one invocation, no manual repair and no provider job. Setup, local operating cost and human review time were unmeasured. These runs tell us nothing about learner success.

Use the short replay for teaching the count. The longer path catches a lost review and costs a browser install plus upkeep whenever the six schema migrations, admin form, pnpm layout or SDK change. Keep independent experiments on Composer's Workers path if hosted testing becomes necessary. Verify identity, tenancy, storage and recovery there first. Rails and PostgreSQL would need another application owner. A company adoption needs its own stack decision, accounts and explicit code and design licences before deployment. This exercise grants no reuse rights. Depot remains an optional execution provider.

## Keep the failure on screen

Use the same setup to [revise the lesson](https://github.com/loftwah/depot-educator-lab/issues/30).
A fictional reviewer wants the failed count to remain visible when the repair appears.

```sh
node examples/choices/rehearse.mjs ../app-composer "$review/revision.json" --revise
node examples/choices/rehearse.mjs --check "$review/revision.json"
```

Open the private JSON file. Follow the same decision ID through five entries
in `history`. The first note names the missing click. The proposal preserves
the note, records what to change and leaves a question for the next learner.
The second response chooses the playable exercise. The last two entries show
what the class could see and when access ended.

The runner repeats the selected lesson. A browser opens the class preview,
presses Enter on **Show the repair** and checks that Moss’s zero stays beside
the corrected count. Only the question and two count lines reach the class.
After withdrawal, a fresh visit gets HTTP 410. Retrying the old share request
returns its receipt without bringing the preview back. Withdrawal cannot
erase a copy someone already saved.

The example keeps request receipts in the same temporary SQLite transaction
as each response. Composer still owns the answers. A changed request with a
used key fails. Read the latest response before submitting a correction with
a fresh key. The local runner serialises requests and checks the restored
history. Neither a hosted publication nor a real owner decision takes place.
Keep the private receipt out of the classroom.

## What happens when Fern gets visit C?

Run the follow-up in the same checkout with the environment above.

```sh
node examples/choices/rehearse.mjs ../app-composer "$review/visit-c.json" --revise --transfer
node examples/choices/rehearse.mjs --check "$review/visit-c.json"
```

Ask the learner to count Fern’s visits after adding C. The broken rule
counts three for Fern and still gives Moss zero. Now reveal the repair.
Moss gets one because each customer can have an event called A. A repeat
delivery of Fern’s A still counts once.

The sixth history entry links both results to response 2. Replaying the
task leaves one entry. The withdrawn class preview stays closed. The
instructor can check the result without sharing the private review.
