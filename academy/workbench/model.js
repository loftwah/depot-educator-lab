'use strict';

const plans = [
  'steps:\n  - run: lint\n  - run: build\n  - run: test',
  'steps:\n  - parallel:\n      - run: lint\n      - run: build\n      - run: test',
  'steps:\n  - parallel:\n      - run: lint\n      - sequential:\n          - run: build\n          - run: test',
];

function checkPlan(source) {
  const lines = source.split(/\r?\n/)
    .map(line => line.replace(/(?:^| +)#.*$/, '').trimEnd())
    .filter(line => line.trim());
  if (lines.shift() !== 'steps:') return null;
  const sequence = [];
  let parallel;
  let inParallel = false;
  let branch;
  let stepIndent;
  let parallelIndent;
  let branchIndent;
  for (const line of lines) {
    const item = /^( +)- (run: (lint|build|test)|parallel:|sequential:)$/.exec(line);
    if (!item) return null;
    const indent = item[1].length;
    const token = item[2];
    const task = item[3];
    stepIndent ??= indent;
    if (inParallel && indent >= stepIndent + 2) parallelIndent ??= indent;
    if (branch && indent >= parallelIndent + 2) branchIndent ??= indent;
    if (indent === stepIndent && token === 'parallel:') {
      if (parallel) return null;
      parallel = [];
      inParallel = true;
      sequence.push(parallel);
    } else if (indent === stepIndent && task) {
      inParallel = false;
      branch = undefined;
      sequence.push(task);
    } else if (indent === parallelIndent && inParallel && token === 'sequential:') {
      branch = [];
      branchIndent = undefined;
      parallel.push(branch);
    } else if (indent === parallelIndent && inParallel && task) {
      branch = undefined;
      parallel.push(task);
    } else if (indent === branchIndent && branch && task) {
      branch.push(task);
    } else {
      return null;
    }
  }
  const tasks = sequence.flat(Infinity);
  if (tasks.length !== 3 || new Set(tasks).size !== 3 ||
      (parallel && (!parallel.length || parallel.some(item => Array.isArray(item) && !item.length)))) return null;

  const entries = [];
  const durations = {lint: 2, build: 3, test: 1};
  function runTask(task, start) {
    const end = start + durations[task];
    entries.push([task, start, end]);
    return end;
  }
  let time = 0;
  for (const item of sequence) {
    time = typeof item === 'string'
      ? runTask(item, time)
      : Math.max(...item.map(work => {
          if (typeof work === 'string') return runTask(work, time);
          return work.reduce((cursor, task) => runTask(task, cursor), time);
        }));
  }
  const [, lintStart, lintEnd] = entries.find(([task]) => task === 'lint');
  const [, buildStart, buildEnd] = entries.find(([task]) => task === 'build');
  const [, testStart] = entries.find(([task]) => task === 'test');
  const passes = testStart >= buildEnd;
  const overlaps = Math.max(lintStart, buildStart) < Math.min(lintEnd, buildEnd);
  return {entries, passes, overlaps};
}

function runExperiment(id, value) {
  if (id === 'packages') {
    const visible = [['upstream 2.0.0', 96], ['upstream 2.1.0', 2]]
      .filter(([, age]) => age >= value)
      .map(([version]) => version);
    return ['Visible versions', 'private 1.0.0', ...visible].join('\n');
  }
  if (id === 'planetscale') {
    const start = Math.floor(299 / value) * 90;
    return 'Last start · ' + Math.floor(start / 60) + 'm ' + (start % 60) + 's';
  }
  const hosts = [['A', 30], ['B', value], ['C', 12]];
  const [host, time] = hosts.reduce((first, candidate) => candidate[1] < first[1] ? candidate : first);
  return 'Host ' + host + ' drains first · ' + time + ' minutes';
}
