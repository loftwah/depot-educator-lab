const test = require('node:test');
const { equal, deepEqual, match } = require('node:assert/strict');
const checks = require('../academy/linkarooie/checks.js');

test('the same learner check rejects the bug and false greens before accepting the repair', () => {
  for (const strategy of ['all', 'type', 'global']) equal(checks.result('ci', strategy).pass, false);
  equal(checks.result('ci', 'logical').pass, true);
  match(checks.result('ci', 'logical', true).out, /Fern: 3.*Moss: 1/);
});

test('provider assessment includes billed attempts and accepts holding the incumbent', () => {
  const pilot = checks.economics(checks.providerRows.filter(row => +row[0] <= 3));
  deepEqual(pilot, {decision: 'pilot', base: {seconds: 600, cents: 200, successes: 3},
    candidate: {seconds: 450, cents: 210, successes: 3}});
  equal(checks.result('provider', 'keep', true).pass, true);
  const unknown = structuredClone(checks.providerRows);
  unknown[0][6] = undefined;
  equal(checks.economics(unknown).decision, 'evidence-gap');
});

test('green is retained as a fact while distinct controls hold promotion', () => {
  const packet = checks.packet;
  equal(checks.review(packet), '');
  const mutations = [
    ['build', 'revision', 'release-41', /required check/],
    ['build', 'suite', 'compile', /required check/],
    ['sonar', 'revision', 'release-41', /quality gate/],
    ['snyk', 'status', 'unavailable', /mandatory dependency/],
    ['snyk', 'expires', '2026-12-05', /expired/],
    ['change', 'digest', packet.lastGood.digest, /active approval/],
    ['change', 'environment', 'production', /environment/],
    ['change', 'approver', packet.candidate.requester, /independent approval/],
    ['identity', 'role', 'viewer', /workload identity/],
    ['identity', 'expires', '2026-12-05', /workload identity/],
    ['identity', 'expires', undefined, /workload identity/],
    ['snyk', 'expires', undefined, /expired/],
    ['change', 'approver', undefined, /independent approval/],
    ['change', 'starts', undefined, /active approval/],
    ['change', 'expires', undefined, /active approval/],
  ];
  for (const [part, field, value, message] of mutations) {
    const wrong = structuredClone(packet);
    wrong[part][field] = value;
    match(checks.review(wrong), message);
    equal(wrong.build.passed, true);
  }
});

test('BI, runtime and hosting use independent acceptance boundaries', () => {
  const report = {revision: 'report-42', rows: [{tenant: 'fern', count: 2}]};
  equal(checks.reconcile(checks.deliveries.slice(0, 4), report, 'fern', 'report-42'), '');
  match(checks.reconcile(checks.deliveries.slice(0, 4), report, 'fern', 'report-43'), /Refresh/);
  equal(checks.result('bi', 'grain').pass, true);
  equal(checks.result('bi', 'ship', true).pass, false);
  equal(checks.result('bi', 'access', true).pass, true);
  const candidate = checks.packet.candidate;
  match(checks.rollout(candidate, {...candidate, ...checks.packet.lastGood}), /different release/);
  equal(checks.result('rollout', 'promote').pass, false);
  equal(checks.result('rollout', 'promote', true).pass, true);
  const expected = {revision:'1', href:'/work', kind:'worker', arch:'isolate', environment:'preview'};
  const receipt = {...expected, promoters:['owner'], planEnvironment:'preview'};
  equal(checks.hosting(expected, receipt), '');
  match(checks.hosting(expected, {...receipt, arch:'amd64'}), /runtime contract/);
  match(checks.hosting(expected, {...receipt, promoters:['owner','other']}), /promotion owner/);
  equal(checks.result('hosting', 'preview').pass, true);
  equal(checks.result('hosting', 'replan', true).pass, true);
});

test('dispatch and capacity use positive records and demand different diagnoses', () => {
  const gap = checks.dispatchEvidence(checks.dispatchCases['dispatch-gap']);
  equal(gap.diagnosis, 'dispatch');
  match(gap.lastPositive, /workflow run 8842/);
  equal(gap.firstMissing, 'job');
  const capacity = checks.dispatchEvidence(checks.dispatchCases.capacity);
  equal(capacity.diagnosis, 'capacity');
  match(capacity.lastPositive, /job 2210/);
  equal(capacity.firstMissing, 'available runner');
  equal(checks.result('dispatch', 'dispatch').pass, true);
  equal(checks.result('dispatch', 'capacity').pass, false);
  equal(checks.result('dispatch', 'capacity', true).pass, true);
  equal(checks.dispatchEvidence(checks.dispatchCases['event-gap']).diagnosis, 'dispatch');
  equal(checks.dispatchEvidence(checks.dispatchCases['deploy-fail']).diagnosis, 'deploy');
});

test('the Academy page has two matched openers and a direct dispatch anchor', () => {
  const html = require('node:fs').readFileSync(require.resolve('../academy/linkarooie/index.html'), 'utf8');
  match(html, /id="openers"/);
  match(html, /dispatch-a-v1\.webm/);
  match(html, /dispatch-b-v1\.webm/);
  match(html, /dispatch-cta-9x16-v1\.webm/);
  match(html, /#dispatch/);
  match(html, /not presented as a verified public post/);
});

test('BI evidence separates report counts, refresh revision and both viewer scopes', () => {
  const review = name => checks.biEvidence(checks.biSnapshot(name));
  const wrong = review('wrong-count');
  deepEqual(wrong.expected, { fern: 2, moss: 1 });
  equal(wrong.metricsMatch, false);
  equal(wrong.accessMatches, true);
  const stale = review('stale');
  equal(stale.metricsMatch, true);
  equal(stale.refreshMatches, false);
  const swapped = review('swapped');
  equal(swapped.report.rows.reduce((total, row) => total + row.count, 0), 3);
  deepEqual(swapped.visible.fern, [{ tenant: 'moss', count: 2 }]);
  equal(swapped.metricsMatch, false);
  equal(swapped.accessMatches, false);
  for (const name of ['wrong-count', 'stale', 'swapped', 'transfer-leak']) equal(review(name).decision, 'hold');
  equal(review('repaired').decision, 'release');
  const incomplete = checks.biSnapshot('repaired');
  incomplete.report.rows.pop();
  equal(checks.biEvidence(incomplete).metricsMatch, false);
  const transfer = review('transfer');
  deepEqual(transfer.expected, { fern: 3, moss: 1 });
  deepEqual(transfer.visible.moss, [{ tenant: 'moss', count: 1 }]);
  equal(transfer.decision, 'release');
  equal(checks.result('bi', 'access', true).evidence.decision, 'hold');
  for (const [name, choice, decision] of [
    ['stale', 'refresh', 'hold'], ['swapped', 'access', 'hold'], ['repaired', 'ship', 'release'],
  ]) {
    equal(checks.biResult(name, choice).pass, true);
    equal(checks.biResult(name, choice).evidence.decision, decision);
    equal(checks.biResult(name, 'grain').pass, false);
  }
});

test('the workbench uses a second source to teach the same dispatch boundary', () => {
  const fs = require('node:fs');
  const vm = require('node:vm');
  const cases = vm.runInNewContext(fs.readFileSync(require.resolve('../academy/workbench/arcade-cases.js'), 'utf8') + '\narcadeCases');
  const item = cases.find(row => row.id === 'runner-boundary');
  equal(item.answer, 1);
  match(item.question, /no job was created/);
  match(item.options[1][1], /first missing record is the job/);
  match(item.source[1], /runner-boundary\.md$/);
});

test('each vanished-log call shows the consequence of the selected action', () => {
  const fs = require('node:fs');
  const vm = require('node:vm');
  const read = file => fs.readFileSync(require.resolve('../academy/workbench/' + file), 'utf8');
  const { quiz, shown } = vm.runInNewContext(
    read('arcade-cases.js') + '\n' + read('incident.js') +
    '\n({ quiz: arcadeCases.find(c => c.id === "lost-log"), shown: releaseRecord["lost-log"] })'
  );
  equal(quiz.answer, 0);
  match(quiz.options[0][0], /original build ID/);
  match(quiz.options[1][0], /tab title/);
  match(quiz.options[2][0], /replacement build ID/);
  match(shown.results[0], /restore b-0042\ncheck log access/);
  match(shown.results[1], /title and time saved\nOriginal build ID unidentified/);
  match(shown.results[2], /replacement build started\nb-0042 still unresolved/);
});

test('an assigned job does not need a spare runner to report a failed deployment', () => {
  const failed = {...checks.dispatchCases['deploy-fail'], availableRunners: 0};
  deepEqual(checks.dispatchEvidence(failed), {
    diagnosis: 'deploy', lastPositive: 'job 2211 assigned to runner-7', firstMissing: 'deployment result',
  });
  equal(checks.dispatchEvidence({...failed, deployment: 'complete'}).diagnosis, 'unknown');
  const waiting = {id: '2212', status: 'queued', runner: null};
  deepEqual(checks.dispatchEvidence({...failed, jobs: [...failed.jobs, waiting]}), {
    diagnosis: 'capacity', lastPositive: 'job 2212 created', firstMissing: 'available runner',
  });
  match(checks.dispatchResult('dispatch', 'event-gap').out, /No event/);
  equal(checks.dispatchEvidence({...failed, workflowRun: null}).firstMissing, 'workflow run');
});

test('the queued job in the exercise has no assigned runner', () => {
  const unit = require('../academy/linkarooie/units.js').find(item => item.id === 'dispatch');
  const {jobs: [job]} = checks.dispatchCases.capacity;
  equal(job.runner, null);
  equal(unit.transferInput.includes('#' + job.id), true);
  equal(/assigned to|reaches a runner/.test(unit.transferInput + unit.expect), false);
});

const room = require('../examples/linkarooie-academy/controls.cjs');

test('a stale gate and the prior approval both block a green build', () => {
  const incident = room.exercise('incident');
  const receipt = room.rehearse(incident);
  equal(receipt.decision, 'hold');
  equal(receipt.suitePassed, true);
  equal(receipt.holds.length, 2);
  incident.sonar.revision = incident.build.revision;
  equal(room.rehearse(incident).decision, 'hold');
  incident.change.digest = incident.build.digest;
  const accepted = room.rehearse(incident);
  equal(accepted.decision, 'release');
  equal(accepted.simulatedPromotion, incident.candidate.digest);
  equal(accepted.simulatedRecovery, incident.lastGood.digest);
  match(accepted.advisory, /Cloud security/);
  deepEqual(accepted, room.rehearse(room.exercise('rechecked')));
});

test('a new candidate requires an entitled person as well as a valid workload', () => {
  const p = room.exercise('transfer');
  equal(room.rehearse(p).decision, 'hold');
  p.directory.entitlement = 'change-manager';
  const accepted = room.rehearse(p);
  equal(accepted.decision, 'release');
  equal(accepted.simulatedRecovery, checks.packet.candidate.digest);
  p.identity.token = p.change.comment = p.recovery.note = 'private-canary';
  equal(JSON.stringify(room.rehearse(p)).includes('private-canary'), false);
});

test('each mandatory gate can independently stop the release and name the next action', () => {
  for (const [field, value, reason] of [
    ['change.approved', 'false', /approval/],
    ['build.passed', 'false', /required check/],
    ['change.expires', '2026-13-45', /approval/],
    ['change.expires', '2026-12-06', /approval/],
    ['change.approver', 'dev', /independent/],
    ['snyk.status', 'unavailable', /dependency/],
    ['snyk.expires', '2026-12-06', /expired/],
    ['snyk.scope.package', 'other', /scope/],
    ['wiz.resource', 'other', /report reader/],
    ['wiz.status', 'block', /exposure/],
    ['identity.expires', '2026-12-06', /identity/],
    ['identity.claims.audience', 'another', /Vault/],
    ['identity.vaultRole', 'viewer', /Vault/],
    ['registry.digest', checks.packet.lastGood.digest, /registry/],
    ['change.rollback', checks.packet.build.digest, /rollback/],
    ['service.ready', 'false', /service/],
    ['recovery.digest', checks.packet.build.digest, /recovery/],
  ]) {
    const p = room.exercise('rechecked');
    const path = field.split('.');
    const key = path.pop();
    path.reduce((obj, name) => obj[name], p)[key] = value;
    const receipt = room.rehearse(p);
    equal(receipt.decision, 'hold', field);
    match(receipt.holds.join(' '), reason, field);
  }
  const p = room.exercise('rechecked');
  for (const k of ['candidate', 'identity', 'change', 'wiz']) p[k].environment = 'production';
  p.snyk.scope.environment = 'production';
  match(checks.review(p), /staging/);
});

const course = require('../academy/linkarooie/units.js');
const sheet = (id, transfer = false, report = '') =>
  course.exerciseSheet(course.find(unit => unit.id === id), transfer, checks, report);

test('every tutor handoff carries its current read-only exercise without a worked answer', () => {
  for (const unit of course) {
    const practice = sheet(unit.id);
    const fresh = sheet(unit.id, true);
    equal(practice.prompt === fresh.prompt, false, unit.id);
    for (const { input, prompt } of [practice, fresh]) {
      equal(prompt.includes(input), true);
      equal(prompt.includes(unit.task), true);
      equal(prompt.includes(unit.role), true);
      equal(prompt.includes(unit.expect), false);
      match(prompt, /read-only.*Do not request credentials.*deploy or publish/);
    }
  }
  const source = require('../academy/linkarooie/release.json').source;
  const revision = source.split('/tree/')[1].split('/')[0];
  equal(sheet('ci').prompt.includes(revision), true);
  match(sheet('ci', true).prompt, /A · A · B · C\nmoss .* A/);
  match(sheet('dispatch', true).prompt, /#8843.*#2210/);
  match(sheet('rollout').prompt, /via pod · ready=false/);
  match(sheet('rollout', true).prompt, /via service · ready=true/);
  match(sheet('hosting').prompt, /preview: profile-42 · \/old/);
  match(sheet('hosting', true).prompt, /Plan: production/);
});

test('runner prompts include only this batch, with failed and cancelled charges in USD', () => {
  const first = sheet('provider');
  const next = sheet('provider', true);
  equal(first.rows.length, 8);
  equal(next.rows.length, 6);
  match(first.prompt, /fail \| 0\.80/);
  match(first.prompt, /cancelled \| 0\.80/);
  for (const item of [first, next]) {
    match(item.prompt, /≥20%.*≤10%/);
    const other = item === first ? next : first;
    for (const row of item.rows) {
      equal(item.prompt.includes(row.join(' | ')), true);
      equal(other.prompt.includes(row.join(' | ')), false);
    }
  }
});

test('approval identifies the actual reviewer, time window and selected digest without mutating the fixture', () => {
  const packet = structuredClone(checks.packet);
  for (const transfer of [false, true]) {
    const { prompt } = sheet('controls', transfer);
    match(prompt, /Review date: 2026-12-06/);
    match(prompt, /Approval: staging · reviewer \(change-manager\)/);
    match(prompt, /requested by dev/);
    const digest = transfer ? packet.candidate.digest : packet.lastGood.digest;
    equal(prompt.includes('Starts 2026-12-05 · expires 2026-12-07\n' + digest + '\n'), true);
  }
  deepEqual(checks.packet, packet);
});

test('a selected BI report travels without another case or the provider ledger', () => {
  const report = 'Fern viewer: fern: 2\nMoss viewer: moss: 1';
  const { prompt, rows } = sheet('bi', false, report);
  equal(prompt.includes(report), true);
  equal(prompt.includes('release-42: 3'), false);
  equal(prompt.includes(checks.packet.build.digest), false);
  deepEqual(rows, []);
});
