'use strict';

const arcadeCases = [
  {
    id: 'missing-file', title: 'The missing file', shelf: 'The patch',
    question: 'Lint runs on source. Tests need result.txt. Which route do you save?',
    options: [
      ['Lint beside build, then test after build.', 'Lint overlaps. The test keeps its input.'],
      ['Lint, build and test start together.', 'The test can read before the build writes the file.'],
      ['Run lint and skip the build if lint passes.', 'Lint cannot produce result.txt.'],
    ],
    answer: 0, hint: 'Put the file producer before its reader.', lesson: 'parallel',
    source: ['Observed parallel-step run', 'https://github.com/loftwah/depot-educator-lab/blob/main/evidence/parallel-steps-20261205.json'],
  },
  {
    id: 'missing-eight', title: 'The missing eight seconds', shelf: 'The patch',
    question: 'Eight seconds queued, twelve running. Which number goes under elapsed time?',
    options: [
      ['12 seconds', 'Twelve is the time the job ran. Add the time it waited.'],
      ['20 seconds', 'Eight plus twelve. Keep the two readings beside the total.'],
      ['8 seconds', 'Eight is the wait. The job still had to run.'],
    ],
    answer: 1, hint: 'The clock starts when the job enters the queue.', lesson: 'planetscale',
    source: ['Observed Depot trial', 'https://github.com/loftwah/depot-educator-lab/blob/main/evidence/depot-trial-20261204.json'],
  },
  {
    id: 'missing-test', title: 'The missing test', shelf: 'The patch',
    question: 'Run all six files once. Their times are 35, 24, 15, 10, 8 and 6 seconds. Which split would you save?',
    options: [
      ['50s + 40s, with the 8s test missing.', 'A shorter run is easy when you leave a test out.'],
      ['58s + 48s, with the 8s test on both shards.', 'One file runs twice. Check the inventory.'],
      ['53s + 45s, each file appears once.', 'Every file runs once. The last shard finishes at 53 seconds.'],
    ],
    answer: 2, hint: 'Count the files before comparing the clocks.', lesson: 'shards',
  },
  {
    id: 'last-slot', title: 'The last runner slot', shelf: 'The queue',
    question: 'Three hundred jobs hit the queue. Which reading tells you whether the extra slots helped?',
    options: [
      ['Average job runtime only.', 'Runtime starts after the wait. It can stay flat while the queue improves.'],
      ['Time until the last job starts, alongside total cost.', 'The last start shows whether the burst cleared sooner. The cost shows what you paid for it.'],
      ['The time the first job starts.', 'The first job may start at once in either trial.'],
    ],
    answer: 1, hint: 'Look at the job at the back of the line.', lesson: 'planetscale',
  },
  {
    id: 'last-dollar', title: 'The last dollar', shelf: 'The queue',
    question: 'The same checks must finish inside 75 seconds. Which runner gets the job?',
    options: [
      ['US$0.024 and 72 seconds.', 'It meets the time target and is the lowest qualifying cost here.'],
      ['US$0.020 and 83 seconds.', 'It saves four-tenths of a cent and misses the check deadline.'],
      ['US$0.079 and 59 seconds.', 'It meets the target. The 72-second option also fits for less.'],
    ],
    answer: 0, hint: 'First rule out options that miss the deadline.', lesson: 'sizing',
  },
  {
    id: 'warm-cache', title: 'The warm cache', shelf: 'The queue',
    question: 'The old runner built cold. The new one had its cache ready. Which slide would you save for the migration meeting?',
    options: [
      ['New runner is twice as fast.', 'The comparison changed the runner and the cache.'],
      ['New runner halves every team’s bill.', 'Two timings cannot establish the bill.'],
      ['One cold and one warm reading. Repeat both conditions on each runner.', 'That preserves what happened and gives the team a fair next comparison.'],
    ],
    answer: 2, hint: 'Which variable changed alongside the runner?', lesson: 'jane',
  },
  {
    id: 'arm-release', title: 'The Arm release', shelf: 'The release',
    question: 'x86 passed. Your release promises Arm support. Which receipt is worth saving?',
    options: [
      ['The x86 badge with “all platforms” in the caption.', 'The badge cannot tell you whether Arm ran.'],
      ['The Arm job result and the identity of the Arm image it produced.', 'Now you can trace the promised image back to the run.'],
      ['The tagged release name alone.', 'The tag identifies the release. Find the target-specific run and image as well.'],
    ],
    answer: 1, hint: 'Follow the promise all the way to an artifact.', lesson: 'astral',
  },
  {
    id: 'lost-log', title: 'The vanished log', shelf: 'The release',
    question: 'A customer refreshed while a build was running. Which record do you save so support can help?',
    options: [
      ['The original build ID and an access-controlled log link.', 'Support can find the same build. Access checks still apply to the log.'],
      ['The browser tab title and the current time.', 'Those clues leave support searching for the actual run.'],
      ['A replacement build ID from a build kicked off on refresh.', 'Now there are two runs, and the original failure is still missing.'],
    ],
    answer: 0, hint: 'Keep the identity from the first submit.', lesson: 'parallel',
    source: ['Hathora on build history', 'https://depot.dev/customers/hathora'],
  },
  {
    id: 'runner-boundary', title: 'The healthy runner', shelf: 'The queue',
    question: 'The event and workflow run exist, but no job was created. The runner pool is healthy. What do you change?',
    options: [
      ['Replace the healthy runners first.', 'Capacity cannot repair a job that never reached it.'],
      ['Name the missing job record before changing capacity.', 'The last positive record is the workflow run. The first missing record is the job.'],
      ['Retry the deployment.', 'No deployment was requested yet. Retrying it does not create the missing job.'],
    ],
    answer: 1, hint: 'Find the first record that should exist and does not.', lesson: 'parallel',
    source: ['Synthetic maintainer correction', 'https://github.com/loftwah/depot-educator-lab/blob/main/academy/workbench/sources/runner-boundary.md'],
  },
  {
    id: 'agent-green', title: 'The green badge', shelf: 'The release',
    question: 'An agent changed the working tree. Which green result would you save before merging?',
    options: [
      ['A screenshot of a green check from before the edit.', 'The screenshot covers another input.'],
      ['A green check from another job on the same commit.', 'Same commit can still mean a different patch or a different check.'],
      ['The named check on the exact patch, with the failed result kept beside it.', 'You can see the failure, the repair and the check that exercised it.'],
    ],
    answer: 2, hint: 'Ask what input the green run actually used.', lesson: 'nominal',
    source: ['Fail-and-fix trial receipt', 'https://github.com/loftwah/depot-educator-lab/blob/main/evidence/depot-trial-20261204.json'],
  },
];
