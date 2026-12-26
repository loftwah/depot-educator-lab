const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { source } = require('../academy/linkarooie/release.json');
const { result } = require('../academy/linkarooie/checks.js');

function attempt(choice, transfer) {
  const { pass, out } = result('ci', choice, transfer);
  return { choice, pass, output: out, attempts: 1, note: 'PRIVATE-NOTE' };
}
function receipt() {
  const ci = { practice: attempt('logical', false), transfer: attempt('logical', true) };
  return { academy: 'linkarooie-v1', mode: 'browser practice', source, checkpoints: { ci } };
}
function run(data, code) {
  const input = typeof data === 'string' ? data : JSON.stringify(data);
  const cli = require.resolve('../examples/linkarooie-academy/replay.cjs');
  const { status, stdout, stderr } = spawnSync(process.execPath, [cli, 'ci', '--review'], { input, encoding: 'utf8' });
  assert.equal(status, code, stderr + stdout);
  assert.doesNotMatch(stdout + stderr, /PRIVATE-NOTE/);
  return stdout;
}
test('review derives both totals and asks for the next missing batch', () => {
  const data = receipt();
  assert.match(run(data, 0), /Fern: 2.*Moss: 1[\s\S]*Fern: 3.*Moss: 1/);
  delete data.checkpoints.ci.transfer;
  assert.match(run(data, 1), /changed batch/);
  data.checkpoints.ci.practice = attempt('global', false);
  assert.match(run(data, 1), /Moss: 0/);
});
test('rejects inconsistent or unrelated exports without repeating the input', () => {
  for (const change of [{ attempts: 0 }, { choice: 'global' }, { output: 'PRIVATE-NOTE' }, { pass: false }]) {
    const data = receipt();
    Object.assign(data.checkpoints.ci.transfer, change);
    run(data, 2);
  }
  run({ ...receipt(), source: 'PRIVATE-NOTE' }, 2);
  run('PRIVATE-NOTE', 2);
  run(JSON.stringify(receipt()) + ' '.repeat(131072), 2);
});
