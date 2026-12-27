const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { source } = require('../academy/linkarooie/release.json');
const { biResult } = require('../academy/linkarooie/checks.js');

function attempt(name, choice) {
  const { pass, out, evidence } = biResult(name, choice);
  return { pass, output: out, evidence, choice, attempts: 1, note: 'PRIVATE-NOTE' };
}

function receipt() {
  const bi = {
    practice: attempt('wrong-count', 'grain'),
    reports: {
      stale: attempt('stale', 'refresh'),
      swapped: attempt('swapped', 'access'),
      repaired: attempt('repaired', 'ship'),
    },
    transfer: attempt('transfer-leak', 'access'),
  };
  return { academy: 'linkarooie-v1', mode: 'browser practice', source, checkpoints: { bi } };
}

function run(data, expected) {
  const cli = require.resolve('../examples/linkarooie-academy/replay.cjs');
  const input = typeof data === 'string' ? data : JSON.stringify(data);
  const { status, stdout, stderr } = spawnSync(process.execPath, [cli, 'bi', '--review'], { input, encoding: 'utf8' });
  assert.equal(status, expected, stderr + stdout);
  assert.doesNotMatch(stdout + stderr, /PRIVATE-NOTE/);
  if (expected === 2) assert.equal(stdout, '');
  else return JSON.parse(stdout);
}

test('a correct hold passes the exercise without releasing the changed report', () => {
  const result = run(receipt(), 0);
  assert.equal(result.complete, true);
  assert.equal(result.cases.stale.report.revision, 'release-41');
  assert.equal(result.cases.swapped.metricsMatch, false);
  assert.equal(result.cases.swapped.accessMatches, false);
  assert.equal(result.cases.repaired.decision, 'release');
  assert.equal(result.cases.transfer.decision, 'hold');
  assert.deepEqual(result.cases.transfer.expected, { fern: 3, moss: 1 });
  assert.equal(result.cases.transfer.accessMatches, false);
});

test('wrong or missing answers invite another attempt without disclosing missing rows', () => {
  const data = receipt();
  delete data.checkpoints.bi.transfer;
  data.checkpoints.bi.reports.stale = attempt('stale', 'ship');
  const result = run(data, 1);
  assert.deepEqual(result.missing, ['transfer']);
  assert.equal(result.cases.transfer, undefined);
  assert.equal(result.cases.stale.correct, false);
  assert.equal(result.complete, false);
});

test('reject inconsistent snapshots, stray reports, impossible attempts and bad input', () => {
  for (const change of [
    b => b.reports.stale.evidence.report.revision = 'release-42',
    b => b.reports.swapped.evidence.visible.moss = [],
    b => b.transfer.evidence.decision = 'release',
    b => b.transfer.choice = 'refresh',
    b => b.reports.unknown = b.reports.repaired,
    b => b.practice.attempts = 0,
    b => b.practice.output = 'PRIVATE-NOTE',
    b => b.transfer.pass = false,
    b => delete b.practice,
    b => b.reports = [],
  ]) {
    const data = receipt();
    change(data.checkpoints.bi);
    run(data, 2);
  }
  run({ ...receipt(), source: 'PRIVATE-NOTE' }, 2);
  run('PRIVATE-NOTE', 2);
  run(JSON.stringify(receipt()) + ' '.repeat(131072), 2);
});
