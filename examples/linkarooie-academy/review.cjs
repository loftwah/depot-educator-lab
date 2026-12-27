const { result } = require('../../academy/linkarooie/checks.js');
const { source } = require('../../academy/linkarooie/release.json');
const ci = require('../../academy/linkarooie/units.js').find(unit => unit.id === 'ci');

function review(record) {
  if (!record.practice) throw new Error('Invalid workshop');
  const lines = [];
  for (const stage of ['practice', 'transfer']) {
    const row = record[stage];
    if (row === undefined && stage === 'transfer') {
      return { code: 1, lines: [...lines, 'Try the changed batch and export again.'] };
    }
    const option = ci.options.find(([key]) => key === row?.choice);
    if (!option || !Number.isSafeInteger(row.attempts) || row.attempts < 1) throw new Error('Invalid attempt');
    const run = result('ci', option[0], stage === 'transfer');
    if (row.pass !== run.pass || row.output !== run.out) throw new Error('Replay mismatch');
    lines.push(stage + ' · ' + option[1] + '\n' + run.out);
    if (!run.pass) return { code: 1, lines: [...lines, 'Compare the repeated IDs within each tenant. Try again.'] };
  }
  return { code: 0, lines: [...lines, 'Both batches match. Ask your partner why Moss keeps one click when Fern gets another.'] };
}

async function readReceipt(input, id = 'ci') {
  const chunks = [];
  let size = 0;
  for await (const chunk of input) {
    size += chunk.length;
    if (size > 128 * 1024) throw new Error('Oversize receipt');
    chunks.push(chunk);
  }
  const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  const record = data?.checkpoints?.[id];
  if (data?.academy !== 'linkarooie-v1' || data.mode !== 'browser practice' ||
      data.source !== source || !record) throw new Error('Invalid workshop');
  return id === 'bi' ? require('./verify-bi.cjs').reviewBi(record) : review(record);
}

module.exports = { readReceipt };
