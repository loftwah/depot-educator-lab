const { providerRows, result } = require('../../academy/linkarooie/checks.js');
const units = require('../../academy/linkarooie/units.js');
const [, , id = 'ci', argument, mode] = process.argv;
const previewTransfer = argument === '--transfer' && !mode;
const choice = previewTransfer ? undefined : argument;
const unit = units.find(item => item.id === id);
if (['ci', 'bi'].includes(id) && argument === '--review' && process.argv.length === 4) {
  require('./review.cjs').readReceipt(process.stdin, id).then(({ lines, code }) => {
    console.log(lines.join('\n'));
    process.exitCode = code;
  }).catch(() => {
    console.error('Could not reproduce this receipt. Export a fresh Linkarooie workshop JSON file.');
    process.exitCode = 2;
  });
} else if (id === 'bi' && argument === '--verify' && !mode) {
  const { verifyBi } = require('./verify-bi.cjs');
  console.log(JSON.stringify(verifyBi(), null, 2));
} else if (!unit || (choice && !unit.options.some(([key]) => key === choice)) ||
    (mode && mode !== 'transfer')) {
  console.error('Review: node examples/linkarooie-academy/replay.cjs <ci|bi> --review < receipt.json\nUsage: node examples/linkarooie-academy/replay.cjs <ci|provider|dispatch|controls|bi|rollout|hosting> [--transfer | choice [transfer]]');
  process.exitCode = 2;
} else if (!choice) {
  console.log(previewTransfer ? unit.transferInput : unit.input, '\n' + unit.task);
  if (id === 'provider') {
    console.log('change,cache,lane,queue_s,run_s,outcome,cost_usd');
    for (const row of providerRows.filter(row => previewTransfer ? +row[0] > 3 : +row[0] <= 3)) {
      console.log([...row.slice(0, -1), (row[6] / 100).toFixed(2)].join(','));
    }
  }
  for (const [key, title] of unit.options) console.log(key + ' — ' + title);
} else {
  const check = result(id, choice, mode === 'transfer');
  console.log((check.pass ? 'PASS ' : 'FAIL ') + check.out);
  process.exitCode = check.pass ? 0 : 1;
}
