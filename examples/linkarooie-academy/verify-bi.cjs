const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { biCases, biSnapshot, biEvidence, biResult } = require('../../academy/linkarooie/checks.js');

const countQuery = 'SELECT tenant, COUNT(DISTINCT event_id) AS count FROM deliveries GROUP BY tenant ORDER BY tenant';
const viewerQuery = `SELECT report.tenant, report.count FROM report
  JOIN visibility ON visibility.tenant = report.tenant
  WHERE visibility.viewer = ? ORDER BY report.tenant`;

function verifyBi() {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`CREATE TABLE deliveries (tenant TEXT, event_id TEXT);
      CREATE TABLE report (tenant TEXT, count INTEGER);
      CREATE TABLE visibility (viewer TEXT, tenant TEXT);`);
    const delivery = db.prepare('INSERT INTO deliveries VALUES (?, ?)');
    const report = db.prepare('INSERT INTO report VALUES (?, ?)');
    const visibility = db.prepare('INSERT INTO visibility VALUES (?, ?)');
    const counts = db.prepare(countQuery);
    const viewerRows = db.prepare(viewerQuery);
    const cases = {};
    for (const name of Object.keys(biCases)) {
      db.exec('DELETE FROM deliveries; DELETE FROM report; DELETE FROM visibility;');
      const snapshot = biSnapshot(name);
      for (const [tenant, event] of snapshot.rows) delivery.run(tenant, event);
      for (const { tenant, count } of snapshot.report.rows) report.run(tenant, count);
      for (const [viewer, tenants] of Object.entries(snapshot.visibility)) {
        for (const tenant of tenants) visibility.run(viewer, tenant);
      }
      const evidence = biEvidence(snapshot);
      const expected = Object.fromEntries(counts.all().map(row => [row.tenant, row.count]));
      const visible = Object.fromEntries(Object.keys(snapshot.visibility).map(viewer => [viewer,
        viewerRows.all(viewer).map(row => ({ ...row }))]));
      assert.deepEqual(expected, evidence.expected, name);
      assert.deepEqual(visible, evidence.visible, name);
      cases[name] = evidence;
    }
    return { engine: 'SQLite', countQuery, viewerQuery, cases };
  } finally {
    db.close();
  }
}

// A learner can correctly hold a report. Keep the two decisions independent.
function reviewBi(record) {
  const units = require('../../academy/linkarooie/units.js');
  const choices = units.find(unit => unit.id === 'bi').options.map(([key]) => key);
  const reportNames = ['stale', 'swapped', 'repaired'];
  const { reports = {} } = record;
  assert.ok(reports && typeof reports === 'object' && !Array.isArray(reports));
  assert.ok(Object.keys(reports).every(name => reportNames.includes(name)));
  if (record.transfer !== undefined) assert.ok(record.practice?.pass);
  const expected = verifyBi().cases;
  const cases = {};
  const missing = [];
  for (const [stage, name] of [['practice', 'wrong-count'], ...reportNames.map(n => [n, n]), ['transfer', 'transfer-leak']]) {
    const report = reportNames.includes(stage);
    const row = report ? reports[stage] : record[stage];
    if (row === undefined) {
      missing.push(stage);
      continue;
    }
    assert.ok(choices.includes(row.choice) || (report && row.choice === 'refresh'));
    assert.ok(Number.isSafeInteger(row.attempts) && row.attempts > 0);
    const check = biResult(name, row.choice);
    assert.equal(row.pass, check.pass);
    assert.equal(row.output, check.out);
    assert.deepEqual(row.evidence, expected[name]);
    cases[stage] = { ...expected[name], correct: check.pass, choice: row.choice };
  }
  assert.ok(Object.keys(cases).length);
  const complete = !missing.length && Object.values(cases).every(row => row.correct);
  const handoff = { mode: 'SQLite workshop replay', complete, missing, cases };
  return { code: complete ? 0 : 1, lines: [JSON.stringify(handoff, null, 2)] };
}

module.exports = { verifyBi, reviewBi };
