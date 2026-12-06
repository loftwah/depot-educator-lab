'use strict';

const byId = id => document.getElementById(id);
const navigation = byId('lesson-list');
const form = byId('form');
const timeline = byId('timeline');
const recorded = JSON.parse(byId('recorded-run').dataset.steps);
const storageKey = 'depot-academy.practice.v1';
const appearanceKey = 'depot-academy:solid-controls';
const solidControl = byId('workbench-solid');

function setSolidControls(solid) {
  document.documentElement.toggleAttribute('data-course-solid', solid);
  solidControl.setAttribute('aria-pressed', String(solid));
}

try { setSolidControls(localStorage.getItem(appearanceKey) === 'true'); }
catch { setSolidControls(false); }
solidControl.hidden = false;
solidControl.addEventListener('click', () => {
  const solid = solidControl.getAttribute('aria-pressed') !== 'true';
  setSolidControls(solid);
  try { localStorage.setItem(appearanceKey, String(solid)); }
  catch { /* Keep the selected appearance for this visit. */ }
});

let passed = new Set();
let current;
let editedYaml = false;
let trialDetails;
const projectDrills = {parallel: 'schedule', shards: 'shards'};
const missionForm = byId('mission-form');
let mission = missions[0];
let handsOn = savedSet('.hands-on');
let cleared = savedSet('.missions');

function savedSet(suffix) {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey + suffix));
    return new Set(Array.isArray(stored) ? stored.filter(id => typeof id === 'string') : []);
  } catch {
    return new Set();
  }
}

function remember(set, suffix, id) {
  for (const item of savedSet(suffix)) set.add(item);
  set.add(id);
  try {
    localStorage.setItem(storageKey + suffix, JSON.stringify([...set]));
  } catch {
    // The receipt can still be downloaded during this visit.
  }
}

function quizChoices(options, name) {
  return options.map((text, index) => {
    const label = element('label', '', 'choice');
    const radio = element('input');
    radio.type = 'radio';
    radio.name = name;
    radio.required = true;
    radio.value = String(index);
    label.append(radio, element('span', text));
    return label;
  });
}

function downloadText(filename, data, type = 'text/markdown') {
  const url = URL.createObjectURL(new Blob([data], {type: type + ';charset=utf-8'}));
  const link = element('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function missionHash(item) {
  return '#mission-' + item.id;
}

function completedDrill(id) {
  const checkpoint = projectDrills[id];
  if (!checkpoint) return passed.has(id);
  return handsOn.has(id) || projectPassed(checkpoint);
}

function renderMission() {
  const selected = missions.find(item => missionHash(item) === location.hash);
  if (selected) {
    mission = selected;
    try {
      localStorage.setItem(storageKey + '.mission', mission.id);
    } catch {
      // Keep the selection for this visit.
    }
  }
  byId('mission-count').textContent = missions.filter(item => cleared.has(item.id)).length + ' / ' + missions.length + ' cleared';
  byId('mission-list').replaceChildren(...missions.map(item => {
    const link = element('a', '', 'mission-link');
    link.href = missionHash(item);
    if (item === mission) link.setAttribute('aria-current', 'true');
    link.append(element('span', item.role), element('strong', item.title));
    if (cleared.has(item.id)) link.append(element('span', 'Cleared', 'mission-cleared'));
    return link;
  }));
  byId('mission-title').textContent = mission.title;
  byId('mission-goal').textContent = mission.goal;
  byId('mission-drills').replaceChildren(...mission.drills.map(id => {
    const lesson = lessons.find(item => item.id === id);
    const li = element('li');
    const link = element('a', lesson.title);
    link.href = '#' + id;
    const complete = completedDrill(id);
    li.append(link, element('span', complete ? 'Done' : projectDrills[id] ? 'Run the hands-on check' : 'Answer the exercise'));
    return li;
  }));
  const ready = mission.drills.every(completedDrill);
  const done = cleared.has(mission.id);
  missionForm.hidden = !ready;
  byId('mission-scenario').textContent = mission.scenario;
  byId('mission-choices').replaceChildren(...quizChoices(mission.choices.map(([text]) => text), 'mission-answer'));
  byId('mission-feedback').textContent = done ? 'Mission cleared. Keep the receipt.' : ready ? '' : 'Finish the checks to open the final scenario.';
  byId('mission-download').hidden = !done;
  byId('mission-handoff').hidden = !done;
  byId('mission-handoff').textContent = mission.handoff;
  const source = byId('mission-source');
  source.textContent = mission.evidence[0];
  source.href = mission.evidence[1];
}

missionForm.addEventListener('submit', event => {
  event.preventDefault();
  const answer = Number(new FormData(missionForm).get('mission-answer'));
  const correct = answer === mission.answer;
  if (correct) {
    remember(cleared, '.missions', mission.id);
    renderMission();
    byId('mission-download').focus();
  }
  byId('mission-feedback').textContent = (correct ? 'Mission cleared. ' : 'Have another go. ') + mission.choices[answer][1];
});

byId('mission-download').addEventListener('click', () => {
  downloadText('depot-academy-' + mission.id + '-receipt.md', [
    '# ' + mission.title,
    '',
    'Depot Academy · local practice',
    'Review revision: ' + document.body.dataset.reviewRevision,
    '',
    '- Checks: ' + mission.drills.map(id => lessons.find(item => item.id === id).title).join(', '),
    '- Final scenario: ' + mission.scenario,
    '- Decision: ' + mission.choices[mission.answer][0],
    '- Why: ' + mission.choices[mission.answer][1],
    '- Source: ' + mission.evidence[1],
    '',
    '## Take it back to your repo',
    '',
    mission.handoff,
    '',
    'This receipt records browser practice. For a real trial, keep the commit, workflow, run ID and result.',
    '',
  ].join('\n'));
});

function getSavedPasses(value) {
  try {
    const saved = JSON.parse(value || '[]');
    return Array.isArray(saved) ? saved.filter(id => lessons.some(lesson => lesson.id === id)) : [];
  } catch {
    return [];
  }
}

try {
  const lastMission = localStorage.getItem(storageKey + '.mission');
  mission = missions.find(item => item.id === lastMission) || mission;
  passed = new Set(getSavedPasses(localStorage.getItem(storageKey)));
} catch {
  // Storage can be disabled. The current visit remains usable.
}

function savePass() {
  passed.add(current.id);
  try {
    for (const id of getSavedPasses(localStorage.getItem(storageKey))) passed.add(id);
    localStorage.setItem(storageKey, JSON.stringify([...passed]));
  } catch {
    // Keep the in-memory completion when storage is unavailable.
  }
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function drawNavigation() {
  byId('count').textContent = passed.size + ' / ' + lessons.length;
  byId('progress').max = lessons.length;
  byId('progress').value = passed.size;
  const list = element('ul');
  for (const [index, lesson] of courseOrder.entries()) {
    const item = element('li');
    const link = element('a');
    link.href = '#' + lesson.id;
    if (lesson === current) link.setAttribute('aria-current', 'page');
    const number = element('span', String(index + 1).padStart(2, '0'), 'n');
    number.setAttribute('aria-hidden', 'true');
    link.append(number, element('span', lesson.title));
    if (passed.has(lesson.id)) link.append(element('span', 'Done', 'done'));
    item.append(link);
    list.append(item);
  }
  navigation.replaceChildren(list);
}

function focusExercise() {
  if (matchMedia('(max-width: 800px)').matches) byId('contents').open = false;
  byId('exercise').focus({preventScroll: true});
  byId('exercise').scrollIntoView({block: 'start'});
}

function selectCourse({ focus = false } = {}) {
  byId('course').hidden = false;
  byId('lesson-layout').hidden = true;
  const target = location.hash.startsWith('#mission-') ? 'mission-detail' : location.hash.slice(1);
  const linkedCase = arcadeCases.find(item => location.hash === '#case/' + item.id);
  const desk = Boolean(linkedCase) || ['release-desk', 'missions', 'mission-detail', 'arcade'].includes(target);
  byId('release-desk').hidden = !desk;
  if (desk) {
    byId('course-overview').hidden = true;
    byId('project').hidden = true;
    byId('course-path').hidden = true;
    renderMission();
  }
  byId('mission-return').href = '#release-desk';
  byId('modules').replaceChildren(...modules.map(module => {
    const section = element('section', '', 'module');
    const count = module.ids.filter(id => passed.has(id)).length;
    section.append(element('h3', module.title), element('p', count + ' / ' + module.ids.length + ' passed', 'module-count'));
    const list = element('ul');
    for (const id of module.ids) {
      const lesson = lessons.find(row => row.id === id);
      const item = element('li');
      const link = element('a', lesson.title);
      link.href = '#' + id;
      item.append(link);
      if (passed.has(id)) item.append(element('span', 'Done', 'course-done'));
      list.append(item);
    }
    section.append(list);
    return section;
  }));
  if (focus && linkedCase) {
    openCase(linkedCase, 'nine', false);
    focusCourse('arcade-case-title');
  } else if (focus && desk) {
    focusCourse(target);
  }
}

function focusCourse(id) {
  id ||= byId('release-desk').hidden
    ? (byId('project').hidden ? 'course' : 'project-checkpoint')
    : 'release-desk';
  const target = byId(id);
  target.focus({preventScroll: true});
  if (id === 'course' || id === 'release-desk') window.scrollTo(0, 0);
  else target.scrollIntoView({block: 'start'});
}

function selectLesson({ focus = false } = {}) {
  current = lessons.find(lesson => '#' + lesson.id === location.hash);
  if (!current) {
    selectCourse({ focus });
    return;
  }
  byId('course').hidden = true;
  byId('lesson-layout').hidden = false;
  byId('mission-return').href = mission.drills.includes(current.id) ? missionHash(mission) : '#release-desk';
  drawNavigation();
  byId('position').textContent = 'CI practice / ' + (courseOrder.indexOf(current) + 1) + ' of ' + lessons.length;
  byId('title').textContent = current.title;
  byId('question').textContent = current.question;
  byId('choices').replaceChildren(...quizChoices(current.options, 'answer'));
  byId('hint-line').textContent = current.hint;
  byId('hint-line').hidden = true;
  byId('hint').textContent = 'Show hint';
  byId('hint').setAttribute('aria-expanded', 'false');
  byId('hint').setAttribute('aria-controls', 'hint-line');
  showSavedState();
  byId('feedback').textContent = '';
  byId('output').textContent = '';
  timeline.hidden = true;
  byId('proof-kind').textContent = current.kind;
  byId('proof').textContent = current.proof;
  byId('sources').replaceChildren(...current.sources.map(([text, href]) => {
    const link = element('a', text);
    link.href = href;
    return link;
  }));
  byId('lesson-note').textContent = current.note;
  byId('next-step').textContent = current.nextStep;
  byId('next-step-title').textContent = current.id === 'packages' ? 'Supported formats and age policy' : 'Try it on a real job';
  byId('apply').open = false;
  const replay = byId('replay');
  replay.open = false;
  replay.hidden = !current.command;
  byId('command').textContent = current.command || '';
  byId('tools').textContent = current.command?.startsWith('bash') ? 'Bash, Node 22 and npm' : 'Python 3.11 or newer';
  byId('copy-status').textContent = '';
  const run = byId('recorded-run');
  run.hidden = !current.chart || !Object.keys(recorded).length;
  run.open = false;
  if (!run.hidden) drawRecorded();
  byId('context').hidden = !current.chart;
  byId('context').open = false;
  byId('editor').hidden = !current.chart;
  byId('editor').open = false;
  byId('yaml').value = current.chart ? plans[1] : '';
  editedYaml = false;
  byId('attempt').hidden = false;
  byId('save-plan').hidden = current.id !== 'capstone' || !passed.has('capstone');
  const lab = byId('practice-lab');
  lab.hidden = !current.practice;
  if (current.practice) drawPractice(current.practice);
  const experiment = byId('experiment');
  experiment.hidden = !current.experiment;
  if (current.experiment) {
    byId('experiment-label').textContent = current.experiment.label;
    byId('experiment-choice').replaceChildren(...current.experiment.options.map(([value, label]) => new Option(label, value)));
    byId('experiment-choice').value = current.experiment.initial;
    showExperiment();
  }
  byId('evidence').hidden = false;
  if (focus) focusExercise();
}

function drawTimeline(steps, target = timeline, plottedSeconds = 6) {
  const measured = target !== timeline;
  const title = element('div', measured ? 'Depot CI · recorded seconds' : 'Practice timeline · modelled seconds', 'timeline-title');
  const rows = steps.map(([name, start, end]) => {
    const row = element('div', '', 'track-row');

    const track = element('span', '', 'track');
    track.setAttribute('aria-hidden', 'true');
    const bar = element('span', '', 'bar');
    bar.style.left = (start / plottedSeconds * 100) + '%';
    bar.style.width = ((end - start) / plottedSeconds * 100) + '%';
    track.append(bar);
    const elapsed = measured ? (end - start).toFixed(3) + 's' : `${start}–${end}s`;
    row.append(element('span', name), track, element('span', elapsed, 'timing-text'));
    return row;
  });
  const scale = element('div', '', 'scale');
  const ticks = measured ? ['0 s', '2 s', '4 s', '6 s', '8 s'] : ['0 s', '2 s', '4 s', '6 s'];
  for (const time of ticks) scale.append(element('span', time));
  target.replaceChildren(title, ...rows, scale);
  target.hidden = false;
}

function drawRecorded() {
  drawTimeline(recorded[byId('recorded-phase').value], byId('recorded-timeline'), 8);
}
byId('recorded-phase').addEventListener('change', drawRecorded);

function showSavedState() {
  const completed = passed.has(current.id);
  byId('badge').textContent = completed ? 'Passed' : 'Ready';
  byId('badge').className = completed ? 'pass' : '';
  byId('next').hidden = !completed;
  byId('next').textContent = current.id === 'capstone' ? 'Back to course path' : 'Next exercise';
}

function showResult(correct, feedback, output, chart, practical = false) {
  if (correct) {
    savePass();
    if (practical && projectDrills[current.id]) remember(handsOn, '.hands-on', current.id);
    drawNavigation();
  }
  byId('badge').textContent = correct ? 'Passed' : 'Try again';
  byId('badge').className = correct ? 'pass' : 'fail';
  byId('feedback').textContent = feedback;
  byId('output').textContent = output;
  const index = courseOrder.indexOf(current);
  byId('next').hidden = !correct;
  byId('next').textContent = index === lessons.length - 1 ? 'Back to course path' : 'Next exercise';
  if (correct && current.id === 'capstone') byId('save-plan').hidden = false;
  timeline.hidden = !chart;
  if (chart) drawTimeline(chart);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const choice = Number(new FormData(form).get('answer'));
  const correct = choice === current.correct;
  if (current.chart && !editedYaml) byId('yaml').value = plans[choice];
  showResult(correct, current.status?.[choice] || (correct ? 'Passed.' : 'Try another answer.'),
    current.outcomes[choice], current.chart?.[choice]);
});
byId('yaml').addEventListener('input', () => { editedYaml = true; });
byId('run-yaml').addEventListener('click', () => {
  const plan = checkPlan(byId('yaml').value);
  if (!plan) {
    showResult(false, 'Use each fixture command once: lint, build and test.',
      'Supported here: steps, run, parallel and sequential. Use the indentation in the starter.');
    return;
  }
  const feedback = !plan.passes ? 'Check when result.txt first exists.'
    : plan.overlaps ? 'Lint and build overlap.' : 'Try overlapping lint and build.';
  const output = (plan.passes ? 'PASS · result.txt matched' : 'FAIL · ENOENT: result.txt')
    + '\n' + plan.entries.map(([task, start, end]) => task + ' ' + start + '–' + end + 's').join('\n');
  showResult(plan.passes && plan.overlaps, feedback, output, plan.entries, true);
});
byId('hint').addEventListener('click', () => {
  const hint = byId('hint-line');
  hint.hidden = !hint.hidden;
  byId('hint').textContent = hint.hidden ? 'Show hint' : 'Hide hint';
  byId('hint').setAttribute('aria-expanded', String(!hint.hidden));
});
byId('next').addEventListener('click', () => {
  const next = courseOrder[courseOrder.indexOf(current) + 1];
  location.hash = next ? next.id : 'course';
});
function drawPractice(spec) {
  byId('practice-title').textContent = spec.title;
  byId('practice-brief').textContent = spec.brief;
  byId('practice-check').textContent = spec.action;
  byId('worked-example').open = false;
  byId('worked-example').hidden = true;
  byId('practice-example').textContent = spec.example || '';
  byId('practice-fields').replaceChildren(...spec.fields.map(({label, value, placeholder, min, max, step}, index) => {
    const group = element('div', '', 'practice-field');
    const field = element('input');
    field.id = 'practice-value-' + index;
    field.name = field.id;
    field.required = true;
    field.type = min === undefined ? 'text' : 'number';
    field.value = value;
    if (placeholder) field.placeholder = placeholder;
    if (min === undefined) field.maxLength = 200;
    else {
      field.min = min;
      field.max = max;
      if (step) field.step = step;
    }
    const name = element('label', label);
    name.htmlFor = field.id;
    group.append(name, field);
    return group;
  }));
  if (current.id === 'capstone' && trialDetails) {
    byId('practice-value-0').value = trialDetails.workflow;
    byId('practice-value-1').value = trialDetails.seconds;
  }
}

byId('practice-form').addEventListener('submit', event => {
  event.preventDefault();
  const values = [...new FormData(event.currentTarget).values()].map(value => value.trim());
  let result;
  if (current.id === 'shards') result = assessShards(values);
  else if (current.id === 'sizing') result = assessRunnerSize(values);
  else if (!values[0]) {
    byId('practice-value-0').focus();
    return;
  } else {
    trialDetails = { workflow: values[0], seconds: values[1] };
    byId('feedback').textContent = passed.has('capstone') ? 'Trial plan ready to download.' : 'Plan saved. Check your scheduling decision to unlock the download.';
    byId('output').textContent = values[0] + ' · save at least ' + values[1] + 's';
    return;
  }
  byId('worked-example').hidden = !current.practice.example;
  showResult(result.pass, result.feedback, result.output, undefined, true);
  if (current.id === 'sizing' && !result.pass) byId('badge').textContent = 'No match';
});

function showExperiment() {
  byId('experiment-output').textContent = runExperiment(current.id, Number(byId('experiment-choice').value));
}
byId('experiment-choice').addEventListener('change', showExperiment);
byId('save-plan').addEventListener('click', () => {
  const workflow = byId('practice-value-0').value.trim();
  const seconds = byId('practice-value-1');
  if (workflow && !seconds.reportValidity()) return;
  const plan = [
    '# CI trial plan',
    '',
    '- Repository and commit:',
    '- Workflow or required check: ' + workflow,
    '- Minimum seconds saved: ' + (workflow ? seconds.value : ''),
    '- Who waits for this check:',
    '- Baseline: install → lint → build → test',
    '- Candidate: keep one install; run lint beside build → test',
    '- Hold fixed: runner size, source, required checks and cache state',
    '- Record: queue time, elapsed time, retries, cost and artifact SHA-256',
    '- Revert if a required check or output changes unexpectedly',
    '- Provider fixture: ' + parallelRun,
    '',
  ].join('\n');
  downloadText('ci-trial-plan.md', plan);
});
byId('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(current.command);
    byId('copy-status').textContent = 'Copied';
  } catch {
    byId('command').focus();
    byId('copy-status').textContent = 'Select the command to copy it.';
  }
});
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  if (current) focusExercise();
  else focusCourse();
});
byId('entry-check').addEventListener('submit', event => {
  event.preventDefault();
  const answer = new FormData(event.currentTarget).get('first-look');
  const feedback = {
    queue: 'Start with the queue. The check ran for 90 seconds both times. Check how many runners were free and when the next job started.',
    cpu: 'The check ran for 90 seconds both times. The extra minutes came before it started. Look at the queue first.',
    tests: 'The check ran for 90 seconds both times. Compare when the runner picked it up.',
  };
  byId('entry-result').textContent = feedback[answer];
  byId('entry-next').hidden = answer !== 'queue';
});
navigation.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a');
  if (link?.getAttribute('href') !== '#' + current.id) return;
  event.preventDefault();
  focusExercise();
});
if (matchMedia('(max-width: 800px)').matches) byId('contents').open = false;
window.addEventListener('storage', event => {
  if (event.key !== storageKey) return;
  passed = new Set(getSavedPasses(event.newValue));
  if (current) {
    drawNavigation();
    if (!byId('output').textContent) showSavedState();
    byId('save-plan').hidden = current.id !== 'capstone' || !passed.has('capstone');
  } else {
    selectCourse();
  }
});
window.addEventListener('hashchange', () => selectLesson({focus: true}));
