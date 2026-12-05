'use strict';

const projectStages = ['repair', 'schedule', 'shards'];
const projectArchiveFiles = JSON.parse(byId('project-files').textContent);
const projectKey = 'depot-academy.project.v1';
const projectSteps = {
  repair: {
    name: 'Fix the check',
    task: 'Follow the failed check from the job log to the test, then fix the return line.',
    lab: 'https://github.com/loftwah/depot-educator-lab/blob/main/docs/P0_PROOF.md',
    link: 'Read the local proof',
    fields: [{ label: 'app.py · return line', initial: 'return finished_at - started_at', limit: 96 }],
    hint: 'Measure from the moment the job was queued. Leave the execution-only test alone.',
    excerpt: 'def elapsed_seconds(queued_at, started_at, finished_at):',
  },
  schedule: {
    name: 'Move the work',
    task: 'Lint can start after install. The artifact test has to wait for the build. Arrange the steps.',
    lab: '#parallel',
    link: 'Open the parallel steps lab',
    fields: [{ label: 'Job steps · YAML', initial: plans[1], limit: 480, rows: 7 }],
    hint: 'Put build and test in a sequential branch. Put lint beside that branch.',
  },
  shards: {
    name: 'Balance the shards',
    task: 'Run all six files exactly once. Get both jobs through the gate in 70 seconds or less.',
    lab: '#shards',
    link: 'Open the test splitting lab',
    fields: [
      { label: 'Shard 1 · comma-separated files', initial: 'auth, billing, cache', limit: 160 },
      { label: 'Shard 2 · comma-separated files', initial: 'health, queue, users', limit: 160 },
    ],
    hint: 'auth 50s · billing 38s · cache 12s · health 10s · queue 8s · users 6s',
  },
};

function restoreProject() {
  try {
    const saved = JSON.parse(localStorage.getItem(projectKey) || '{}');
    if (!saved || typeof saved !== 'object') return {};
    const restored = {};
    for (const id of projectStages) {
      const value = saved[id];
      const {fields} = projectSteps[id];
      if (Array.isArray(value) && value.length === fields.length &&
          value.every((entry, index) => typeof entry === 'string' && entry.length <= fields[index].limit)) {
        restored[id] = value;
      }
    }
    return restored;
  } catch {
    return {};
  }
}

const projectAnswers = restoreProject();
let activeProject;

function projectRoute() {
  const hash = location.hash;
  if (hash.startsWith('#project/')) {
    const id = hash.slice('#project/'.length);
    if (projectStages.includes(id) || id === 'export') return id;
  }
  if (hash === '#project') return nextProjectStage();
  return null;
}

function nextProjectStage() {
  return projectStages.find(id => !projectPassed(id)) || 'export';
}

function namesFromLine(line) {
  return /^return[ \t]+(queued_at|started_at|finished_at)[ \t]*-[ \t]*(queued_at|started_at|finished_at)$/.exec(line.trim());
}

function checkRepair([line]) {
  const match = namesFromLine(line);
  if (!match) {
    return {pass: false, output: 'Use return followed by the difference between two timestamps.', feedback: 'Edit the return line using queued_at, started_at or finished_at.'};
  }
  const [, left, right] = match;
  const cases = [
    {name: 'Job with queue time', queued_at: 0, started_at: 8, finished_at: 20, expected: 20},
    {name: 'Immediate start', queued_at: 3, started_at: 3, finished_at: 10, expected: 7},
    {name: 'Empty job', queued_at: 3, started_at: 3, finished_at: 3, expected: 0},
    {name: 'Later queue origin', queued_at: 4, started_at: 10, finished_at: 20, expected: 16},
  ];
  const rows = cases.map(input => {
    const actual = input[left] - input[right];
    return {text: input.name + ': ' + actual + (actual === input.expected ? ' = ' : ' != ') + input.expected, pass: actual === input.expected};
  });
  const pass = rows.every(row => row.pass);
  return {
    pass,
    output: rows.map(row => row.text).join('\n'),
    feedback: pass ? '20 = 20. Subtracting the queue timestamp includes the eight seconds of waiting.'
      : 'Look at the queue-time case first. With these inputs, the answer should include both the wait and the run.',
  };
}

function checkProject(id, values) {
  if (id === 'repair') return checkRepair(values);
  if (id === 'shards') return assessShards(values);
  const plan = checkPlan(values[0]);
  if (!plan) return {
    pass: false,
    feedback: 'Check the indentation and include lint, build and test once each.',
    output: 'Supported here: steps, run, parallel and sequential.',
  };
  const rows = plan.entries.map(([name, start, end]) => `${name}: ${start}–${end}s`);
  const feedback = !plan.passes ? 'Test opened result.txt before build finished.'
    : plan.overlaps ? 'Lint overlaps build. The test waits for the file.'
      : 'The file is there. Put lint beside build to take it off the critical path.';
  return {pass: plan.passes && plan.overlaps, feedback, output: rows.join('\n'), plan};
}

function projectPassed(id) {
  return Boolean(projectAnswers[id] && checkProject(id, projectAnswers[id]).pass);
}

function saveProject() {
  try {
    localStorage.setItem(projectKey, JSON.stringify(projectAnswers));
  } catch {
    // The current visit remains usable.
  }
}

function updateProjectProgress() {
  const next = nextProjectStage();
  const complete = next === 'export';
  for (const id of [...projectStages, 'export']) {
    const done = id === 'export' ? complete : projectPassed(id);
    const label = byId('checkpoint-' + id);
    label.textContent = done ? 'Passed' : id === 'export' ? 'Unlock with 3 checks' : 'To do';
    label.toggleAttribute('data-done', done);
    const link = label.closest('a');
    if (id === activeProject) link.setAttribute('aria-current', 'step');
    else link.removeAttribute('aria-current');
  }
  const projectLink = byId('project-link');
  projectLink.href = '#project/' + next;
  projectLink.textContent = complete ? 'Your project' : 'The project';
  const start = byId('start-project');
  start.href = projectLink.getAttribute('href');
  start.textContent = complete ? 'Open your project' : next === 'repair' ? 'Start with one failed run' : 'Continue the project';
}

function showProjectResult(result) {
  const {pass, feedback, output} = result;
  byId('project-run-state').textContent = pass ? 'Passed' : 'Check failed';
  byId('project-run-state').toggleAttribute('data-passed', pass);
  byId('project-feedback').textContent = feedback;
  byId('project-console').textContent = output;
  const rows = result.plan?.entries ?? result.seconds?.map((seconds, index) => ['Shard ' + (index + 1), 0, seconds]);
  showProjectChart(rows);
  const index = projectStages.indexOf(activeProject);
  const next = projectStages[index + 1] || 'export';
  byId('project-next').href = '#project/' + next;
  byId('project-next').hidden = !pass;
  byId('project-next').textContent = next === 'export' ? 'Keep the project' : 'Next checkpoint';
}

function showProjectChart(rows) {
  const chart = byId('project-chart');
  chart.replaceChildren();
  chart.hidden = !rows?.length;
  if (chart.hidden) return;
  const duration = Math.max(...rows.map(([, , end]) => end));
  for (const [name, start, end] of rows) {
    const row = element('div', '', 'project-chart-row');
    const track = element('span', '', 'project-chart-track');
    const bar = document.createElement('i');
    const from = Math.round(100 * start / duration) + 1;
    bar.style.setProperty('--from', from);
    bar.style.setProperty('--to', Math.max(from + 1, Math.round(100 * end / duration) + 1));
    track.append(bar);
    row.append(element('span', name), track);
    chart.append(row);
  }
}

function fillProjectEditor(spec, answer) {
  const content = byId('project-fields');
  content.replaceChildren();
  spec.fields.forEach(({label, initial, rows, limit}, index) => {
    const field = rows ? document.createElement('textarea') : document.createElement('input');
    field.id = 'project-answer-' + index;
    field.name = field.id;
    field.spellcheck = false;
    field.autocomplete = 'off';
    field.autocapitalize = 'off';
    field.maxLength = limit;
    field.value = answer?.[index] ?? initial;
    field.required = true;
    if (rows) field.rows = rows;
    const wrapper = element('div', '', 'project-input');
    const caption = element('label', label);
    caption.htmlFor = field.id;
    wrapper.append(caption);
    if (spec.excerpt) wrapper.append(element('pre', spec.excerpt));
    wrapper.append(field);
    content.append(wrapper);
  });
}

function renderProject(triggeredByHash = false) {
  if (byId('course').hidden) return;
  activeProject = projectRoute();
  byId('course-overview').hidden = Boolean(activeProject);
  byId('project').hidden = !activeProject;
  byId('course-path').hidden = Boolean(activeProject);
  updateProjectProgress();
  if (!activeProject) {
    if (triggeredByHash) focusCourse(location.hash === '#course-path');
    return;
  }
  const spec = projectSteps[activeProject];
  const workspace = document.querySelector('.project-workspace');
  workspace.hidden = !spec;
  byId('project-export').hidden = Boolean(spec);
  byId('repair-guide').hidden = activeProject !== 'repair';
  byId('repair-replay').hidden = activeProject !== 'repair';
  const source = byId('checkpoint-source');
  source.hidden = !spec;
  if (spec) {
    byId('checkpoint-title').textContent = spec.name;
    byId('checkpoint-task').textContent = spec.task;
    source.href = spec.lab;
    source.textContent = spec.link;
    fillProjectEditor(spec, projectAnswers[activeProject]);
    byId('project-hint').open = false;
    byId('project-hint-text').textContent = spec.hint;
    if (projectAnswers[activeProject]) {
      showProjectResult(checkProject(activeProject, projectAnswers[activeProject]));
    } else {
      showProjectChart();
      byId('project-run-state').textContent = activeProject === 'repair' ? 'Recorded failure' : 'Ready';
      byId('project-run-state').removeAttribute('data-passed');
      byId('project-feedback').textContent = activeProject === 'repair' ? 'Run the fixture here, then see what changes.' : '';
      byId('project-console').textContent = activeProject === 'repair'
        ? 'test_elapsed_includes_queue\nAssertionError: 12 != 20' : 'Run check to see the result.';
      byId('project-next').hidden = true;
    }
  } else {
    const outstanding = projectStages.filter(id => !projectPassed(id));
    const canExport = !outstanding.length && Object.keys(projectArchiveFiles).length > 0;
    byId('checkpoint-title').textContent = 'Keep the project';
    byId('checkpoint-task').textContent = 'Run the repaired fixture and take the workflow to a scratch repo.';
    byId('download-project').disabled = !canExport;
    byId('project-export-status').textContent = outstanding.length
      ? 'Finish these checks: ' + outstanding.map(id => projectSteps[id].name).join(', ') + '.'
      : canExport ? 'Your repaired Python, workflow and shard split are ready.'
        : 'From the source checkout, run python3 scripts/export_workbench.py academy.html and open academy.html.';
  }
  if (triggeredByHash) focusCourse();
}

byId('project-form').addEventListener('submit', event => {
  event.preventDefault();
  const values = [...new FormData(event.currentTarget).values()].map(value => value.trim());
  const result = checkProject(activeProject, values);
  if (result.pass) projectAnswers[activeProject] = values;
  else delete projectAnswers[activeProject];
  saveProject();
  showProjectResult(result);
  updateProjectProgress();
});

byId('project-form').addEventListener('input', () => {
  if (projectAnswers[activeProject]) {
    delete projectAnswers[activeProject];
    saveProject();
    updateProjectProgress();
  }
  if (byId('project-run-state').textContent === 'Edited') return;
  byId('project-run-state').textContent = 'Edited';
  byId('project-run-state').removeAttribute('data-passed');
  byId('project-feedback').textContent = 'Run the check again to keep this edit.';
  showProjectChart();
  byId('project-next').hidden = true;
});

function workflowSteps(sequence, indent = 6) {
  const commands = {lint: 'lint', build: 'build', test: 'test:dist'};
  const line = (spaces, text) => ' '.repeat(spaces) + text;
  return sequence.flatMap(item => {
    if (typeof item === 'string') return line(indent, '- run: npm run --silent ' + commands[item]);
    return [line(indent, '- parallel:'), ...item.flatMap(branch => {
      if (typeof branch === 'string') return line(indent + 4, '- run: npm run --silent ' + commands[branch]);
      return [line(indent + 4, '- sequential:'), ...workflowSteps(branch, indent + 8)];
    })];
  });
}

function projectWorkflow(sequence) {
  const preamble = [
    'name: Academy workflow',
    'on:',
    '  workflow_dispatch:',
    'permissions:',
    '  contents: read',
    'jobs:',
    '  practice:',
    '    runs-on: depot-ubuntu-24.04',
    '    timeout-minutes: 2',
    '    env:',
    '      PHASE: mixed',
    '    defaults:',
    '      run:',
    '        working-directory: examples/parallel-steps',
    '    steps:',
    '      - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683',
    '        with:',
    '          persist-credentials: false',
    '      - name: Install once',
    '        run: |',
    '          printf \'PARALLEL_LAB_DIR=%s/parallel-lab\\n\' "$RUNNER_TEMP" >> "$GITHUB_ENV"',
    '          npm ci --offline --ignore-scripts --no-audit --fund=false',
  ];
  return [...preamble, ...workflowSteps(sequence), ''].join('\n');
}

function projectDownload() {
  if (!projectStages.every(projectPassed)) return;
  const elapsedPath = 'examples/working-tree-proof/app.py';
  const [, left, right] = namesFromLine(projectAnswers.repair[0]);
  const returnLine = 'return ' + left + ' - ' + right;
  const fixture = projectArchiveFiles[elapsedPath].split('return finished_at - queued_at  # total elapsed includes queue');
  if (fixture.length !== 2) {
    byId('project-export-status').textContent = 'The Python fixture changed. Open an updated workbench to export your repair.';
    return;
  }
  const schedule = checkProject('schedule', projectAnswers.schedule).plan;
  const {shards, seconds} = assessShards(projectAnswers.shards);
  const files = {
    ...projectArchiveFiles,
    [elapsedPath]: fixture.join(returnLine),
    '.depot/workflows/academy-project.yml': projectWorkflow(schedule.sequence),
    'shards.txt': shards.map((names, index) => `${seconds[index]}s  ${names.join(', ')}`).join('\n') + '\n',
    'practice.json': JSON.stringify({
      type: 'browser-practice',
      passed: projectStages,
      repair: returnLine,
      schedule: schedule.sequence,
      shards,
      shardSeconds: seconds,
    }, null, 2) + '\n',
    'README.md': [
      '# Depot Academy project',
      '',
      'From the extracted directory, run the repaired fixture with Python 3.11 or newer:',
      '',
      '    python3 -m unittest discover -s examples/working-tree-proof',
      '',
      'With Node 22 and npm, run the comparison fixture:',
      '',
      '    bash examples/parallel-steps/replay.sh',
      '',
      'The comparison runs fixed sequential, parallel and mixed examples. Your edited workflow',
      'is a separate manual Depot CI job. Commit it to an authorised Git checkout with a compute',
      'budget, then run:',
      '',
      '    depot ci run --workflow .depot/workflows/academy-project.yml --job practice --follow',
      '',
      'shards.txt shows your split using sample timings. It is a plan for two jobs.',
      'practice.json records browser checks. Keep the Depot run receipt when you try it there.',
      '',
    ].join('\n'),
  };
  const encode = new TextEncoder();
  const entries = new Map(Object.entries(files).map(([name, body]) => [name, encode.encode(body)]));
  const url = URL.createObjectURL(new Blob([zip(entries)], {type: 'application/zip'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'depot-academy-project.zip';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

byId('download-project').addEventListener('click', projectDownload);
window.addEventListener('hashchange', () => renderProject(true));
renderProject(location.hash === '#course-path');
