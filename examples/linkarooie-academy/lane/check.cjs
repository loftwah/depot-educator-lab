/* Offline release rehearsal. Compare a fresh browser run with the pinned trial. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { exercise, rehearse } = require('../controls.cjs');
const pin = require('../../../evidence/linkarooie-browser-20261205/receipt.json');
const local = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: __dirname, encoding: 'utf8' }).trim();
const check = 'missing_profile_recovery_link';

assert.equal(pin.source, pin.depot.source);
assert.equal(pin.depot.status, 'finished');
assert.equal(pin.hosted.revision, pin.source);
assert.equal(pin.hosted.fixtureClean, true);
assert.equal(pin.hosted.lockSha256, pin.local.lockSha256);
assert.equal(local.revision, revision);
assert.equal(local.fixtureClean, true);
assert.equal(local.lockSha256, pin.local.lockSha256);
assert.deepEqual(
  local.builds.map((b) => b.stage),
  ['regression', 'recovery'],
);
for (const [i, build] of local.builds.entries()) {
  const old = pin.local.builds[i];
  assert.equal(build.sourceSha256, old.sourceSha256);
  assert.deepEqual(build.assets, old.assets);
  const hosted = pin.hosted.builds[i];
  assert.equal(hosted.sourceSha256, build.sourceSha256);
  assert.deepEqual(hosted.assets, build.assets);
  const contract = ({ name, outcome, events, assertion }) => ({ name, outcome, events, assertion });
  assert.deepEqual(hosted.screens.map(contract), build.screens.map(contract));
  assert.deepEqual(
    build.screens.map((s) => s.name),
    ['desktop-keyboard', 'mobile-touch'],
  );
  for (const screen of build.screens) {
    if (i === 0) {
      assert.equal(screen.outcome, 'failed');
      assert.equal(screen.assertion, check);
    } else {
      assert.equal(screen.outcome, 'passed');
      assert.deepEqual(screen.events, [
        'missing_profile_rendered',
        'missing_profile_recovered',
        'release_demo_reached',
      ]);
    }
  }
}
const issue = (build) => ({
  check,
  revision,
  accepted: build.screens.every((s) => s.outcome === 'passed'),
  digest: createHash('sha256').update(JSON.stringify(build.assets)).digest('hex'),
});
const [broken, fixed] = local.builds.map(issue);
const log = [];
for (const host of ['GitHub', 'Azure']) {
  const published = new Set();
  const review = (sender, record, approved, expected) => {
    const controls = exercise('rechecked');
    controls.change.approved = approved;
    const gate = rehearse(controls).decision === 'release';
    const publish =
      gate &&
      sender === host &&
      record.check === check &&
      record.revision === revision &&
      record.accepted &&
      record.digest === fixed.digest &&
      !published.has(record.digest);
    if (publish) published.add(record.digest);
    log.push({ host, sender, record, approved, publish });
    assert.equal(publish, expected);
  };
  review(host, broken, true, false);
  review(host, fixed, false, false);
  review(host, { ...fixed, revision: 'stale' }, true, false);
  review(host, { ...fixed, digest: broken.digest }, true, false);
  review(host, { ...fixed, check: 'optional' }, true, false);
  review('comparison', fixed, true, false);
  review(host, fixed, true, true);
  review(host, fixed, true, false);
  assert.equal(published.size, 1);
}
console.log(
  JSON.stringify({ synthetic: true, revision, prior: pin.source, hostedRun: pin.depot.runId, log }, null, 2),
);
