const { readFileSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const { join } = require('node:path');

function check(choice, args) {
  // The interactive CLI prints help when no strategy is supplied.
  if (!['global', 'logical'].includes(choice) ||
      (args.length && (args.length !== 1 || args[0] !== 'transfer'))) {
    throw Error('Choose global or logical for this exercise. Only transfer is optional.');
  }
  const result = spawnSync(process.execPath,
    [join(__dirname, '../replay.cjs'), 'ci', choice, ...args], { stdio: 'inherit' });
  return result.status ?? 1;
}

if (require.main === module) {
  const strategy = readFileSync(join(__dirname, 'strategy'), 'utf8').trim();
  process.exitCode = check(strategy, process.argv.slice(2));
}
module.exports = { check };
