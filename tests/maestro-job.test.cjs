// Explicit local Docker integration check. No pulls, accounts or remote calls.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const task = path.resolve(__dirname, '../examples/maestro-job/job.cjs');

test('recover the same task, export its evidence and prove disposal', t => {
  const cwd = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'maestro-job-'));
  const jobDir = n => path.join(cwd, '.lab-runs', 'job-' + n);
  function invoke(args, expected = 0) {
    const {status, stdout, stderr} = spawnSync(process.execPath, [task, ...args.split(' ')],
      {cwd, encoding: 'utf8', timeout: 20000});
    assert.equal(status, expected, stderr);
    return stdout && JSON.parse(stdout);
  }
  function gone(row) {
    assert.equal(row.state, 'removed');
    const lookup = spawnSync('docker', ['inspect', '--type=container', row.container], {encoding: 'utf8'});
    assert.equal(lookup.status, 1);
    assert.match(lookup.stderr, /no such/i);
    console.log(row.fixture, row.outcome, row.uuid, row.container, row.elapsedMs, 'ms, removed');
  }
  t.after(() => {
    for (let i = 1; i <= 7; i++) {
      if (!fs.existsSync(path.join(jobDir(i), 'job.json'))) continue;
      const row = invoke('inspect ' + i);
      if (row.current) invoke('cancel ' + i, 1);
    }
    fs.rmSync(cwd, {recursive: true, force: true});
  });
  const failed = invoke('run 1 incident', 1);
  gone(failed);
  assert.equal(failed.result.code, 1);
  assert.equal(failed.suitePassed, true);
  assert.equal(failed.decision, 'hold');
  const success = invoke('run 2 rechecked');
  gone(success);
  assert.equal(success.decision, 'release');
  assert.deepEqual(invoke('run 2 rechecked'), success);
  invoke('run 2 incident', 2);
  const started = invoke('start 3 slow');
  assert.equal(started.current.state, 'running');
  const cancelled = invoke('cancel 3', 1);
  assert.equal(cancelled.outcome, 'cancelled');
  gone(cancelled);
  // The submitting client exits before the job ends. A new process discovers and drains it.
  const pending = invoke('start 4 slow');
  assert.equal(invoke('inspect 4').current.id, pending.current.id);
  const timeout = invoke('finish 4', 1);
  assert.equal(timeout.outcome, 'timeout');
  assert.equal(timeout.container, pending.current.id);
  assert.ok(timeout.elapsedMs >= 4900 && timeout.elapsedMs < 10000);
  gone(timeout);
  const noisy = invoke('run 5 noisy');
  assert.equal(noisy.logs.truncated, true);
  assert.equal(Buffer.byteLength(noisy.logs.stderr), 2048);
  gone(noisy);
  invoke('start 6 rechecked');
  const dest = path.join(jobDir(6), 'decision.json');
  fs.writeFileSync(dest, 'earlier evidence');
  invoke('finish 6', 2);
  const blocked = invoke('inspect 6');
  gone(blocked.job);
  assert.equal(fs.readFileSync(dest, 'utf8'), 'earlier evidence');
  fs.renameSync(dest, dest + '.previous');
  assert.equal(invoke('finish 6').artifactSHA256, success.artifactSHA256);
  invoke('run 7 arbitrary', 2);
  assert.equal(fs.existsSync(jobDir(7)), false);
});
