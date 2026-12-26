'use strict';

const stationNames = ['Patch', 'Queue', 'Release'];
const releaseRecord = {
  'missing-file': {
    owner: 'PR author', kind: 'Practice log', file: 'parallel.log',
    rows: ['00:00  lint   start', '00:00  build  start', '00:00  test   ENOENT result.txt', '00:03  build  wrote result.txt'],
    results: ['00:03  build  wrote result.txt\n00:03  test   read result.txt\n00:04  test   PASS', '00:00  test   ENOENT result.txt', 'SKIP build\nFAIL test input absent'],
    keep: 'Artifact dependency preserved',
  },
  'missing-eight': {
    owner: 'PR author', kind: 'Recorded assertion · fixture input', file: 'proof.log',
    rows: ['queued_at = 0', 'started_at = 8', 'finished_at = 20', 'FAIL test_elapsed_includes_queue', 'AssertionError: 12 != 20'],
    results: ['elapsed = 12s\nqueue omitted', 'queue = 8s\nexecution = 12s\nelapsed = 20s', 'elapsed = 8s\nexecution omitted'],
    keep: 'Queue and elapsed time recorded',
  },
  'missing-test': {
    owner: 'Test maintainer', kind: 'Practice inventory', file: 'tests.tsv',
    rows: ['api       35s', 'auth      24s', 'cache     15s', 'jobs      10s', 'ui         8s', 'docs       6s'],
    results: ['5/6 unique files\nMissing: ui', '6/6 unique files · 7 executions\nDuplicate: ui', '6/6 unique files · 6 executions\nlast finish = 53s'],
    keep: 'Whole test inventory accounted for',
  },
  'last-slot': {
    owner: 'CI owner', kind: 'Practice queue · 90s per job', file: 'runner-queue.tsv',
    rows: ['slots       first start     last start', '30          0s              13m 30s', '60          0s               6m 00s'],
    results: ['run time: 90s → 90s\nQueue wait unresolved', 'last start: 13m 30s → 6m 00s\nrun time: 90s → 90s\nCost: measure in trial', 'first start: 0s → 0s\nLast start missing'],
    keep: 'Queue comparison captures the wait',
  },
  'last-dollar': {
    owner: 'Trial approver', kind: 'Practice invoice · per successful check', file: 'runner-cost.tsv',
    rows: ['deadline: 75s', 'A     72s    US$0.024', 'B     83s    US$0.020', 'C     59s    US$0.079'],
    results: ['A  PASS deadline\nUS$0.024 per check', 'B  MISS deadline by 8s', 'C  PASS deadline\nUS$0.055 more than A'],
    keep: 'Runner selected within deadline and cost',
  },
  'warm-cache': {
    owner: 'CI owner', kind: 'Practice comparison', file: 'bench.csv',
    rows: ['runner,cache,elapsed', 'old,cold,80s', 'new,warm,40s', 'old,warm,?', 'new,cold,?'],
    results: ['CONFOUNDED\nRunner and cache changed', 'No bill or repeated runs in sample', 'TRIAL PLAN\nold: cold + warm\nnew: cold + warm'],
    keep: 'Matched comparison proposed',
  },
  'arm-release': {
    owner: 'Release maintainer', kind: 'Practice release manifest', file: 'images.txt',
    rows: ['v2.4.1', 'linux/amd64  PASS  image digest recorded', 'linux/arm64  PASS  image digest recorded', 'Draft receipt: amd64 only'],
    results: ['amd64 ✓\narm64 receipt missing', 'amd64 ✓\narm64 ✓ · attach Arm run and image digest', 'v2.4.1\nNo per-target result'],
    keep: 'Arm run and image identity attached',
  },
  'lost-log': {
    owner: 'Product integrations', kind: 'Practice support log', file: 'build-events.log',
    rows: ['b-0042  started for customer-a', 'page    reloaded', 'status request timed out', 'b-0042  still running'],
    results: ['restore b-0042\ncheck log access: customer-a', 'tab title and time saved\nOriginal build ID unidentified', 'replacement build started\nb-0042 still unresolved'],
    keep: 'Original build and access check retained',
  },
  'agent-green': {
    owner: 'Patch reviewer', kind: 'Practice check summary', file: 'run-inputs.txt',
    rows: ['commit ab12  patch A  time-check  FAIL', 'commit ab12  patch B  time-check  PASS', 'commit ab12  no patch docs-check  PASS'],
    results: ['patch under review: B\nattached check: no patch', 'named check under review: time-check\nattached: docs-check', 'A  time-check FAIL\nB  time-check PASS\nSame commit, two inputs'],
    keep: 'Fail and fix tied to their exact inputs',
  },
};
