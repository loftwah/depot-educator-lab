// Fixed, trusted fixture. No learner code or user-provided paths.
const { exercise, rehearse } = require('../linkarooie-academy/controls.cjs');
const name = process.argv[2];
console.error('Checking the Linkarooie candidate in ' + process.version);
if (name === 'noisy') console.error('synthetic diagnostic '.repeat(512));
if (name === 'slow') setTimeout(() => process.exit(3), 30000);
else {
  const report = rehearse(exercise(name === 'incident' ? name : 'rechecked'));
  console.log(JSON.stringify(report));
  if (report.decision !== 'release') process.exitCode = 1;
}
