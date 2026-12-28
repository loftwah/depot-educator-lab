const { test } = require('node:test');
const assert = require('node:assert/strict');
const { check } = require('./hosted.cjs');
const { analytics, deliveries } = require('../../../academy/linkarooie/checks.js');

test('the hosted exercise rejects missing and ambiguous selections', () => {
  for (const value of ['', ' ', '--help', 'global\nlogical', 'other', undefined]) {
    assert.throws(() => check(value, []));
  }
  assert.throws(() => check('logical', ['other']));
  for (const args of [[], ['transfer']]) {
    assert.equal(check('global', args), 1);
    assert.equal(check('logical', args), 0);
  }
});

function* orders(rows) {
  if (!rows.length) yield [];
  for (const [i, row] of rows.entries()) {
    for (const tail of orders(rows.filter((_, j) => j !== i))) yield [row, ...tail];
  }
}
test('both workspaces keep their clicks regardless of delivery order', () => {
  for (const size of [4, 5]) {
    const unique = new Set();
    for (const rows of orders(deliveries.slice(0, size))) {
      unique.add(JSON.stringify(rows));
      const expected = { fern: size - 2, moss: 1 };
      assert.deepEqual(analytics('logical', rows), expected);
      assert.notDeepEqual(analytics('global', rows), expected);
    }
    assert.equal(unique.size, size === 4 ? 12 : 60);
  }
});
