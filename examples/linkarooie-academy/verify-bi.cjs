const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { biCases, biSnapshot, biEvidence } = require('../../academy/linkarooie/checks.js');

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

module.exports = { verifyBi };
