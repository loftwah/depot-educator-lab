/* The browser and the command line use the same deterministic exercise checks. */
const academyChecks = (() => {
  const deliveries = [
    ['fern', 'A', 'view'], ['fern', 'A', 'view'], ['fern', 'B', 'view'],
    ['moss', 'A', 'view'], ['fern', 'C', 'view'],
  ];

  function analytics(strategy, rows) {
    const seen = new Set();
    const totals = { fern: 0, moss: 0 };
    for (const [tenant, id, type] of rows) {
      const key = JSON.stringify(strategy === 'type' ? [tenant, type] :
        strategy === 'global' ? [id] : [tenant, id]);
      if (strategy !== 'all' && seen.has(key)) continue;
      seen.add(key);
      totals[tenant]++;
    }
    return totals;
  }

  const digest = letter => 'sha256:' + letter.repeat(64);
  const build = { revision: 'release-42', digest: digest('a'), suite: 'analytics-replay', passed: true };
  const packet = {
    candidate: { ...build, environment: 'staging', requester: 'dev', platform: 'linux/arm64' },
    build, sonar: { revision: build.revision, status: 'pass' },
    snyk: { digest: build.digest, status: 'exception', owner: 'security', expires: '2026-12-07' },
    wiz: { environment: 'staging', status: 'advisory' },
    identity: { role: 'staging-deployer', environment: 'staging', expires: '2026-12-07' },
    change: { digest: build.digest, environment: 'staging', approved: true, approver: 'reviewer',
      role: 'change-manager', starts: '2026-12-05', expires: '2026-12-07' },
    lastGood: { revision: 'release-41', digest: digest('b') },
  };

  function validDate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + 'T00:00:00Z');
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function review(p, today = '2026-12-06') {
    const { candidate, build, sonar, snyk, wiz, identity, change } = p;
    if (!validDate(today) || candidate.environment !== 'staging') return 'Platform: verify the staging environment and review date.';
    if (build.passed !== true || build.suite !== 'analytics-replay' ||
        build.revision !== candidate.revision || build.digest !== candidate.digest) return 'Rerun the required check for this revision and digest.';
    if (sonar.revision !== candidate.revision || sonar.status !== 'pass') return 'Developer: rerun the mandatory quality gate on this revision.';
    if (snyk.digest !== candidate.digest || !['pass', 'exception'].includes(snyk.status)) return 'Security: obtain the mandatory dependency result for this image.';
    if (snyk.status === 'exception' && (snyk.owner !== 'security' || !validDate(snyk.expires) || snyk.expires <= today)) return 'Security: remediate or replace the expired or unowned exception.';
    if (wiz.environment !== candidate.environment || !['pass', 'advisory'].includes(wiz.status)) return 'Cloud security: reconcile the exposure result with this environment.';
    if (identity.role !== 'staging-deployer' || identity.environment !== candidate.environment ||
        !validDate(identity.expires) || identity.expires <= today) return 'Platform: obtain a current workload identity scoped to this environment.';
    if (change.approved !== true || change.digest !== candidate.digest || change.environment !== candidate.environment ||
        !validDate(change.starts) || !validDate(change.expires) || change.starts > today || change.expires <= today) return 'Change manager: obtain an active approval for this digest and environment.';
    if (change.role !== 'change-manager' || !change.approver || !candidate.requester || change.approver === candidate.requester) return 'Change manager: obtain independent approval from an entitled reviewer.';
    return '';
  }

  const providerRows = [
    // change, cache, lane, queue seconds, execution seconds, outcome, USD cents
    ['1', 'cold', 'incumbent', 150, 450, 'pass', 160],
    ['1', 'cold', 'trial', 60, 390, 'pass', 170],
    ['2', 'warm', 'incumbent', 120, 480, 'pass', 200],
    ['2', 'warm', 'trial', 60, 390, 'pass', 210],
    ['3', 'dependency-change', 'incumbent', 60, 300, 'fail', 80],
    ['3', 'dependency-change', 'trial', 30, 90, 'cancelled', 80],
    ['3', 'dependency-change', 'incumbent', 30, 210, 'pass', 160],
    ['3', 'dependency-change', 'trial', 30, 300, 'pass', 170],
    ['4', 'cold', 'incumbent', 60, 300, 'pass', 200],
    ['4', 'cold', 'trial', 42, 300, 'pass', 240],
    ['5', 'warm', 'incumbent', 60, 300, 'pass', 200],
    ['5', 'warm', 'trial', 42, 300, 'pass', 240],
    ['6', 'dependency-change', 'incumbent', 60, 300, 'pass', 200],
    ['6', 'dependency-change', 'trial', 42, 300, 'pass', 240],
  ];

  function economics(rows) {
    if (rows.some(row => !Number.isFinite(row[6]))) return { decision: 'evidence-gap' };
    const lanes = ['incumbent', 'trial'].map(lane => rows.filter(row => row[2] === lane));
    const pairedInputs = rows => new Set(rows.map(row => JSON.stringify(row.slice(0, 2))));
    const left = pairedInputs(lanes[0]);
    const right = pairedInputs(lanes[1]);
    if (!left.size || left.size !== right.size || [...left].some(key => !right.has(key))) return { decision: 'evidence-gap' };
    const summaries = lanes.map(lane => {
      const seconds = new Map();
      const successful = new Set();
      let cents = 0;
      for (const [id, , , queue, execution, outcome, cost] of lane) {
        seconds.set(id, (seconds.get(id) ?? 0) + queue + execution);
        cents += cost;
        if (outcome === 'pass') successful.add(id);
      }
      const values = [...successful].map(id => seconds.get(id)).sort((a, b) => a - b);
      const median = (values[Math.floor((values.length - 1) / 2)] + values[Math.floor(values.length / 2)]) / 2;
      return { seconds: median, cents: cents / successful.size, successes: successful.size };
    });
    if (summaries.some(s => s.successes !== left.size)) return { decision: 'evidence-gap' };
    const [base, candidate] = summaries;
    const decision = candidate.seconds <= base.seconds * 0.8 && candidate.cents <= base.cents * 1.1 ? 'pilot' : 'keep';
    return { decision, base, candidate };
  }

  function reconcile(rows, report, viewer, revision) {
    if (report.revision !== revision) return 'Refresh the model from the accepted revision.';
    if (report.rows.some(row => row.tenant !== viewer)) return 'Hold the report. The viewer can see another tenant.';
    const expected = analytics('logical', rows)[viewer];
    if (report.rows.length !== 1 || report.rows[0].count !== expected) return 'Reconcile at tenant and event ID grain.';
    return '';
  }

  const biCases = {
    'wrong-count': { counts: [3, 1] },
    stale: { counts: [2, 1], revision: 'release-41' },
    swapped: { counts: [1, 2], visibility: { fern: ['moss'], moss: ['fern'] } },
    repaired: { counts: [2, 1] },
    'transfer-leak': { counts: [3, 1], transfer: true, visibility: { fern: ['fern', 'moss'], moss: ['moss'] } },
    transfer: { counts: [3, 1], transfer: true },
  };
  const tenants = ['fern', 'moss'];

  function biSnapshot(name) {
    const fixture = biCases[name];
    return {
      rows: deliveries.slice(0, fixture.transfer ? 5 : 4),
      acceptedRevision: 'release-42',
      report: {
        revision: fixture.revision ?? 'release-42',
        rows: tenants.map((tenant, index) => ({ tenant, count: fixture.counts[index] })),
      },
      visibility: fixture.visibility ?? { fern: ['fern'], moss: ['moss'] },
    };
  }

  function biEvidence(snapshot) {
    const expected = analytics('logical', snapshot.rows);
    const visible = Object.fromEntries(tenants.map(tenant => [tenant,
      snapshot.report.rows.filter(row => snapshot.visibility[tenant].includes(row.tenant))]));
    const metricsMatch = snapshot.report.rows.length === tenants.length &&
      tenants.every(tenant => snapshot.report.rows.some(row => row.tenant === tenant && row.count === expected[tenant]));
    const refreshMatches = snapshot.report.revision === snapshot.acceptedRevision;
    const accessMatches = tenants.every(tenant => visible[tenant].length === 1 && visible[tenant][0].tenant === tenant);
    return {
      expected, report: snapshot.report, acceptedRevision: snapshot.acceptedRevision, visible,
      metricsMatch, refreshMatches, accessMatches,
      decision: metricsMatch && refreshMatches && accessMatches ? 'release' : 'hold',
    };
  }

  function biResult(name, choice) {
    const snapshot = biSnapshot(name);
    const evidence = biEvidence(snapshot);
    const report = { revision: evidence.report.revision, rows: evidence.visible.fern };
    const reason = reconcile(snapshot.rows, report, 'fern', evidence.acceptedRevision);
    let answer = 'grain';
    if (!evidence.refreshMatches) answer = 'refresh';
    else if (!evidence.accessMatches) answer = 'access';
    else if (evidence.decision === 'release') answer = 'ship';
    return {
      pass: choice === answer,
      out: reason || `Fern: ${evidence.expected.fern} · Moss: ${evidence.expected.moss} · ${report.revision}.`,
      evidence,
    };
  }

  function rollout(candidate, served) {
    if (candidate.revision !== served.revision || candidate.digest !== served.digest) return 'Hold: service answered with a different release.';
    if (served.ready !== true || served.status !== 200 || served.via !== 'service') return 'Hold: verify readiness and traffic through the service.';
    return '';
  }

  function hosting(expected, receipt) {
    if (receipt.revision !== expected.revision || receipt.href !== expected.href) return 'Hold: preview does not serve the checked link.';
    if (receipt.kind !== expected.kind || receipt.arch !== expected.arch) return 'Hold: the artefact does not match the runtime contract.';
    if (new Set(receipt.promoters).size !== 1) return 'Hold: name one promotion owner.';
    if (receipt.planEnvironment !== expected.environment) return 'Hold: re-plan against the intended environment.';
    return '';
  }

  const dispatchCases = {
    'dispatch-gap': {
      eventAccepted: true, workflowRun: '8842', jobs: [], availableRunners: 2, deployment: null,
      note: 'The event and workflow run exist. No job was created, so no runner could have received it.',
    },
    capacity: {
      eventAccepted: true, workflowRun: '8843', jobs: [{ id: '2210', status: 'queued', runner: null }],
      availableRunners: 0, deployment: 'queued',
      note: 'The job exists and is waiting. Dispatch succeeded; runner capacity did not.',
    },
    'event-gap': {
      eventAccepted: false, workflowRun: null, jobs: [], availableRunners: 2, deployment: null,
      note: 'The accepted event is missing, so later workflow and runner records cannot exist.',
    },
    'deploy-fail': {
      eventAccepted: true, workflowRun: '8844', jobs: [{ id: '2211', status: 'completed', runner: 'runner-7' }],
      availableRunners: 1, deployment: 'failed',
      note: 'The job reached a runner and completed. The failure is after the runner boundary.',
    },
  };

  function dispatchEvidence(item) {
    const gap = (lastPositive, firstMissing) => ({lastPositive, firstMissing, diagnosis: 'dispatch'});
    if (!item.eventAccepted) return gap(null, 'accepted event');
    if (!item.workflowRun) return gap('event accepted', 'workflow run');
    if (!item.jobs.length) return gap(`workflow run ${item.workflowRun} created`, 'job');

    const waiting = item.jobs.find(job => !job.runner);
    if (waiting && item.availableRunners === 0) {
      return {lastPositive: `job ${waiting.id} created`, firstMissing: 'available runner', diagnosis: 'capacity'};
    }
    const [job] = item.jobs;
    const lastPositive = waiting ? `job ${waiting.id} created` : `job ${job.id} assigned to ${job.runner}`;
    if (item.deployment === 'failed') return {lastPositive, firstMissing: 'deployment result', diagnosis: 'deploy'};
    return {lastPositive, firstMissing: null, diagnosis: 'unknown'};
  }

  const conclusion = {
    dispatch: 'The job never reached a runner.',
    capacity: 'Dispatch succeeded; capacity did not.',
    deploy: 'The runner boundary passed.',
    unknown: 'Choose a named boundary.',
  };

  function dispatchResult(choice, name = 'dispatch-gap') {
    const evidence = dispatchEvidence(dispatchCases[name]);
    const {diagnosis, lastPositive, firstMissing} = evidence;
    const out = `Last positive: ${lastPositive ?? 'No event'}. First missing: ${firstMissing ?? 'unknown'}. ${conclusion[diagnosis]}`;
    return {pass: choice === diagnosis, out, evidence};
  }

  function result(unit, choice, transfer = false) {
    switch (unit) {
      case 'dispatch':
        return dispatchResult(choice, transfer ? 'capacity' : 'dispatch-gap');
      case 'ci': {
        const rows = deliveries.slice(0, transfer ? 5 : 4);
        const counts = analytics(choice, rows);
        const expected = transfer ? 3 : 2;
        return { pass: counts.fern === expected && counts.moss === 1,
          out: `Fern: ${counts.fern} (expected ${expected}) · Moss: ${counts.moss} (expected 1)` };
      }
      case 'provider': {
        const summary = economics(providerRows.filter(row => transfer ? Number(row[0]) > 3 : Number(row[0]) <= 3));
        const { base, candidate, decision } = summary;
        const format = item => `${item.seconds / 60} min / US$${(item.cents / 100).toFixed(2)}`;
        return { pass: choice === decision, out: `${format(base)} → ${format(candidate)}. Decision: ${decision}.` };
      }
      case 'controls': {
        const candidate = structuredClone(packet);
        if (!transfer) candidate.change.digest = packet.lastGood.digest;
        const reason = review(candidate);
        return { pass: choice === (reason ? 'hold' : 'release'), out: reason || 'Promote release-42 to staging. Record release-41 as the rollback.' };
      }
      case 'bi':
        return biResult(transfer ? 'transfer-leak' : 'wrong-count', choice);
      case 'rollout': {
        const served = { ...build, ready: transfer, status: 200, via: transfer ? 'service' : 'pod' };
        const reason = rollout(build, served);
        return { pass: choice === (reason ? 'hold' : 'promote'),
          out: reason || 'Ready through the service on release-42 and its accepted digest.' };
      }
      case 'hosting': {
        const expected = { revision: 'profile-42', href: '/work', kind: 'worker', arch: 'isolate', environment: 'preview' };
        const receipt = { ...expected, href: transfer ? '/work' : '/old', promoters: ['current-host'],
          planEnvironment: transfer ? 'production' : 'preview' };
        const reason = hosting(expected, receipt);
        return { pass: choice === (transfer ? 'replan' : 'preview'), out: reason };
      }
      default:
        throw new Error('Unknown exercise: ' + unit);
    }
  }
  return { analytics, deliveries, economics, providerRows, review, packet, reconcile, biCases, biSnapshot, biEvidence, biResult, rollout, hosting, dispatchCases, dispatchEvidence, dispatchResult, result };
})();
if (typeof module !== 'undefined') module.exports = academyChecks;
