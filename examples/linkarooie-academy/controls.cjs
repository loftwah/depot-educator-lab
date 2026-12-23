// Read-only extension of the Linkarooie release exercise. Never connects to a tenant.
const { createHash } = require('node:crypto');
const { packet, review, rollout } = require('../../academy/linkarooie/checks.js');
const today = '2026-12-06';
const hash = value => createHash('sha256').update(value).digest('hex');

function evidence(transfer) {
  const p = structuredClone(packet);
  if (transfer) {
    p.lastGood = { revision: packet.build.revision, digest: packet.build.digest };
    p.candidate.revision = 'release-43';
    p.candidate.digest = 'sha256:' + 'c'.repeat(64);
    p.build.revision = p.candidate.revision;
    p.build.digest = p.candidate.digest;
    p.change.digest = p.snyk.digest = p.build.digest;
    p.sonar.revision = p.build.revision;
  }
  const { digest, revision, environment } = p.candidate;
  p.registry = { digest, revision, attestedBy: 'build-runner' };
  p.snyk.package = 'sample-parser@2';
  p.snyk.finding = 'F-7';
  p.snyk.scope = { digest, environment, package: p.snyk.package, finding: p.snyk.finding };
  p.wiz.resource = 'linkarooie/report-reader';
  p.wiz.revision = revision;
  p.wiz.observation = 'Internal report endpoint has a wider subnet than requested';
  p.directory = { account: 'reviewer', group: 'staging-reviewers', entitlement: 'change-manager' };
  p.identity.claims = { issuer: 'lab-ci', subject: 'linkarooie/main', audience: 'vault-staging' };
  p.identity.vaultRole = 'publish-staging';
  p.change.revision = revision;
  p.change.rollback = p.lastGood.digest;
  p.service = { revision, digest, ready: true, status: 200, via: 'service' };
  p.recovery = { ...p.lastGood, ready: true, status: 200, via: 'service' };
  return p;
}

function exercise(name) {
  if (!['incident', 'rechecked', 'transfer'].includes(name)) throw Error('Unknown case');
  const p = evidence(name === 'transfer');
  if (name === 'incident') {
    p.sonar.revision = p.lastGood.revision;
    p.change.digest = p.lastGood.digest;
  }
  if (name === 'transfer') p.directory.entitlement = 'viewer';
  return p;
}

function assess(p) {
  const {candidate: c, build, change, registry, identity, directory, snyk, wiz, lastGood} = p;
  const holds = [];
  const base = review(p, today);
  if (base) holds.push(base);
  const digest = value => typeof value === 'string' && /^sha256:[0-9a-f]{64}$/.test(value);
  if (!digest(c.digest) || typeof c.revision !== 'string' || !/^release-\d+$/.test(c.revision) ||
      c.platform !== 'linux/arm64' || registry.revision !== c.revision ||
      registry.digest !== c.digest || registry.attestedBy !== 'build-runner') {
    holds.push('Build owner: match registry.digest and registry.revision to the attested Arm image.');
  }
  if (snyk.package !== 'sample-parser@2' || (snyk.status === 'exception' &&
      (snyk.finding !== 'F-7' || snyk.scope?.finding !== snyk.finding ||
       snyk.scope.package !== snyk.package || snyk.scope.digest !== c.digest ||
       snyk.scope.environment !== c.environment))) {
    holds.push('Security: verify snyk.package and scope the exception to this finding, image and environment.');
  }
  if (wiz.resource !== 'linkarooie/report-reader' || wiz.revision !== c.revision) {
    holds.push('Cloud security: get wiz.resource and wiz.revision for the report reader.');
  }
  if (identity.claims?.issuer !== 'lab-ci' || identity.claims.subject !== 'linkarooie/main' ||
      identity.claims.audience !== 'vault-staging' || identity.vaultRole !== 'publish-staging') {
    holds.push('Platform: reconcile identity.claims with the staging Vault role.');
  }
  if (directory.group !== 'staging-reviewers' || directory.account !== 'reviewer' ||
      directory.account !== change.approver || directory.entitlement !== 'change-manager' ||
      c.requester !== 'dev' || change.revision !== c.revision || change.digest !== c.digest) {
    holds.push('Change manager: reconcile directory.entitlement, change.approver, change.revision and change.digest.');
  }
  if (!digest(lastGood.digest) || lastGood.digest === c.digest || lastGood.digest !== change.rollback ||
      typeof lastGood.revision !== 'string' || !/^release-\d+$/.test(lastGood.revision) ||
      lastGood.revision === c.revision) {
    holds.push('On-call: check lastGood against change.rollback before promoting.');
  }
  return {
    synthetic: true, date: today, packetSHA256: hash(JSON.stringify(p)),
    suitePassed: build.passed === true, decision: holds.length ? 'hold' : 'release',
    advisory: wiz.status === 'advisory' ? 'Cloud security to narrow the subnet.' : null,
    holds, rollback: digest(lastGood.digest) ? lastGood.digest : null,
  };
}

function rehearse(p) {
  const report = assess(p);
  if (report.holds.length) return report;
  const served = rollout(p.candidate, p.service);
  const restored = rollout(p.lastGood, p.recovery);
  const holds = [];
  if (served) holds.push('On-call: inspect service. ' + served);
  if (restored) holds.push('On-call: inspect recovery. ' + restored);
  return {...report, holds, decision: holds.length ? 'hold' : 'release',
    simulatedPromotion: served ? null : p.candidate.digest,
    simulatedRecovery: restored ? null : p.lastGood.digest};
}

module.exports = {exercise, assess, rehearse};
if (require.main === module) {
  const [mode, name] = process.argv.slice(2);
  try {
    if (mode === 'packet' && name) console.log(JSON.stringify(exercise(name), null, 2));
    else if (mode === 'review' && !name) {
      const result = rehearse(JSON.parse(require('node:fs').readFileSync(0, 'utf8')));
      console.log(JSON.stringify(result, null, 2));
      if (result.decision === 'hold') process.exitCode = 1;
    } else throw Error('Invalid mode');
  } catch {
    console.error('Use packet incident|rechecked|transfer, or pipe a complete synthetic packet to review.');
    process.exitCode = 2;
  }
}
