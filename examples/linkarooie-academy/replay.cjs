const { result } = require('../../academy/linkarooie/checks.js');
const units = require('../../academy/linkarooie/units.js');
const [, , id = 'ci', choice, mode] = process.argv;
const unit = units.find(item => item.id === id);
if (!unit || (choice && !unit.options.some(([key]) => key === choice)) ||
    (mode && mode !== 'transfer')) {
  console.error('Usage: node examples/linkarooie-academy/replay.cjs <ci|provider|controls|bi|rollout|hosting> [choice] [transfer]');
  process.exitCode = 2;
} else if (!choice) {
  console.log(unit.input, '\n' + unit.task);
  for (const [key, title] of unit.options) console.log(key + ' — ' + title);
} else {
  const check = result(id, choice, mode === 'transfer');
  console.log((check.pass ? 'PASS ' : 'FAIL ') + check.out);
  process.exitCode = check.pass ? 0 : 1;
}
