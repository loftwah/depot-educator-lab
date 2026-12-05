'use strict';

const missions = [
  {
    id: 'ship', title: 'Fix the failing check', role: 'Product development',
    goal: 'A fix is ready. The test still needs a file from the build.',
    drills: ['parallel', 'shards'],
    scenario: 'The build writes result.txt. Lint reads source files. A teammate wants to start everything at once. What goes in the patch?',
    choices: [
      ['Run lint beside the build. Run the test after the file exists.', 'Lint can overlap. The test still gets the file it needs.'],
      ['Start the build, lint and test together.', 'The test can start before result.txt exists. Check what each step reads.'],
      ['Remove the test from this branch and run it after merge.', 'The required check needs to pass before the patch gets through.'],
    ],
    answer: 0,
    evidence: ['PostHog on build feedback', 'https://depot.dev/customers/posthog'],
    handoff: 'Take one slow PR check. Write down what each step reads and writes. Move one independent step, then compare the outputs and total elapsed time.',
  },
  {
    id: 'queue', title: 'Clear the queue', role: 'Platform and CI',
    goal: 'The jobs run fine. They spend half the afternoon waiting to start.',
    drills: ['planetscale', 'sizing'],
    scenario: 'The last job waits 12 minutes, then runs for 90 seconds. The same runner has plenty of CPU headroom. What would you trial first?',
    choices: [
      ['Double CPU per job and use runtime as the result.', 'The observed delay is before execution. Keep runtime on the report, and measure the wait separately.'],
      ['Run the same burst with more slots. Compare queue time, runtime and cost.', 'Keep the job fixed. Compare when the last job starts and what the full burst costs.'],
      ['Drop the slowest jobs from the result.', 'Those are the jobs people are waiting for. Keep the whole batch in the sample.'],
    ],
    answer: 1,
    evidence: ['PlanetScale on CI contention', 'https://depot.dev/customers/planetscale'],
    handoff: 'Pick one busy workflow. Record queue time and runtime per job, the last finish, retries and cost. Give the CI owner the baseline and a rollback condition.',
  },
  {
    id: 'release', title: 'Prove the Arm release', role: 'Release and maintainers',
    goal: 'Linux is green. The release still owes people a working Arm image.',
    drills: ['astral', 'xcode'],
    scenario: 'An x86 build passes. The release also ships a Linux Arm image and a macOS binary. What belongs in the release evidence?',
    choices: [
      ['The x86 log and one green badge for the release.', 'The badge gives you one result. Look for a run and output for each release target.'],
      ['The fastest target’s time and the total number of targets.', 'That leaves the slower targets and their outputs out of the handoff.'],
      ['A run and output identity for each target, with timings and cache states labelled.', 'A maintainer can now inspect the Arm, x86 and macOS results separately.'],
    ],
    answer: 2,
    evidence: ['Astral’s uv container workflow', 'https://github.com/astral-sh/uv/blob/main/.github/workflows/build-docker.yml'],
    handoff: 'List every target you ship. Record the operating system, architecture, elapsed time and artifact identity for each. Pick the target that actually holds up the release.',
  },
  {
    id: 'embed', title: 'Recover a customer build', role: 'Product integrations',
    goal: 'A customer starts a build in your app. They’ll need the result after a refresh.',
    drills: ['parallel'],
    scenario: 'A customer refreshes while their build runs. Your app sees a delayed status response. What should it do?',
    choices: [
      ['Reconnect to the saved build ID and show its status and logs to the owning customer.', 'One build, one record. The customer can pick up the attempt after a refresh.'],
      ['Start a new build on every page load so there’s always a fresh status.', 'A refresh can launch another build and make the original failure harder to find.'],
      ['Put the build log at a public URL so support can find it.', 'Logs may contain customer information. Check access before showing the log.'],
    ],
    answer: 0,
    evidence: ['Hathora on customer build logs', 'https://depot.dev/customers/hathora'],
    handoff: 'In a local mock, submit a build, refresh mid-run and retry a status fetch. Check that the customer sees the original build and that a second account cannot see its logs.',
  },
  {
    id: 'agent', title: 'Check the agent’s patch', role: 'AI-assisted development',
    goal: 'The agent says it’s fixed. Get something you can check.',
    drills: ['nominal', 'mcp'],
    scenario: 'An agent changed one line and says the check passed. The only green log is from before the edit. What do you ask for?',
    choices: [
      ['A longer summary of why the change should fix it.', 'The summary can explain the idea. It leaves the current patch unchecked.'],
      ['The exact patch, the failed assertion and a new result from the same check on the fix.', 'The job result now belongs to the input you are about to review.'],
      ['A green result from a different job on the same commit.', 'A commit cannot identify a working-tree edit. Use the check that exercised the change.'],
    ],
    answer: 1,
    evidence: ['Academy fail-and-fix trial receipt', 'https://github.com/loftwah/depot-educator-lab/blob/main/evidence/depot-trial-20261204.json'],
    handoff: 'Ask for the diff, failed log, passing log and the exact command. Run that command yourself if you need more confidence before pushing.',
  },
];
