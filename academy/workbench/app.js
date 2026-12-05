'use strict';

const byId = id => document.getElementById(id);
const navigation = byId('lesson-list');
const form = byId('form');
const timeline = byId('timeline');
const storageKey = 'depot-academy.practice.v1';
let passed = new Set();
let current;
let editedYaml = false;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) passed = new Set(saved.filter(id => lessons.some(lesson => lesson.id === id)));
} catch {
  // Storage can be disabled. The current visit remains usable.
}

function savePass() {
  passed.add(current.id);
  try {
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
  for (const [index, lesson] of lessons.entries()) {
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

function selectLesson({ focus = false } = {}) {
  current = lessons.find(lesson => '#' + lesson.id === location.hash) || lessons[0];
  drawNavigation();
  byId('position').textContent = 'CI practice / ' + (lessons.indexOf(current) + 1) + ' of ' + lessons.length;
  byId('title').textContent = current.title;
  byId('question').textContent = current.question;
  const inputs = current.options.map((text, index) => {
    const label = element('label', '', 'choice');
    const radio = element('input');
    radio.type = 'radio';
    radio.name = 'answer';
    radio.required = true;
    radio.value = String(index);
    label.append(radio, element('span', text));
    return label;
  });
  byId('choices').replaceChildren(...inputs);
  byId('hint-line').textContent = current.hint;
  byId('hint-line').hidden = true;
  byId('hint').textContent = 'Show hint';
  byId('hint').setAttribute('aria-expanded', 'false');
  byId('hint').setAttribute('aria-controls', 'hint-line');
  byId('badge').className = '';
  byId('badge').textContent = 'Ready';
  byId('feedback').textContent = '';
  byId('output').textContent = '';
  byId('next').hidden = true;
  timeline.hidden = true;
  byId('proof-kind').textContent = current.kind;
  byId('proof').textContent = current.proof;
  byId('sources').replaceChildren(...current.sources.map(([text, href]) => {
    const link = element('a', text);
    link.href = href;
    return link;
  }));
  const replay = byId('evidence').querySelector('details');
  replay.open = false;
  replay.hidden = !current.command;
  byId('command').textContent = current.command || '';
  byId('copy-status').textContent = '';
  byId('context').hidden = !current.chart;
  byId('context').open = false;
  byId('editor').hidden = !current.chart;
  byId('editor').open = false;
  byId('yaml').value = current.chart ? plans[1] : '';
  editedYaml = false;
  byId('attempt').hidden = false;
  byId('evidence').hidden = false;
  if (focus) focusExercise();
}

function drawTimeline(steps) {
  const title = element('div', 'Practice timeline · modelled seconds', 'timeline-title');
  const rows = steps.map(([name, start, end]) => {
    const row = element('div', '', 'track-row');

    const track = element('span', '', 'track');
    track.setAttribute('aria-hidden', 'true');
    const bar = element('span', '', 'bar');
    bar.style.left = (start / 6 * 100) + '%';
    bar.style.width = ((end - start) / 6 * 100) + '%';
    track.append(bar);
    row.append(element('span', name), track, element('span', `${start}–${end}s`, 'timing-text'));
    return row;
  });
  const scale = element('div', '', 'scale');
  for (const time of ['0 s', '2 s', '4 s', '6 s']) scale.append(element('span', time));
  timeline.replaceChildren(title, ...rows, scale);
  timeline.hidden = false;
}

function showResult(correct, feedback, output, chart) {
  if (correct) {
    savePass();
    drawNavigation();
  }
  byId('badge').textContent = correct ? 'Passed' : 'Try again';
  byId('badge').className = correct ? 'pass' : 'fail';
  byId('feedback').textContent = feedback;
  byId('output').textContent = output;
  const index = lessons.indexOf(current);
  byId('next').hidden = !correct || (index === lessons.length - 1 && passed.size === lessons.length);
  byId('next').textContent = index === lessons.length - 1 ? 'Next unfinished exercise' : 'Next exercise';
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
  showResult(plan.passes && plan.overlaps, feedback, output, plan.entries);
});
byId('hint').addEventListener('click', () => {
  const hint = byId('hint-line');
  hint.hidden = !hint.hidden;
  byId('hint').textContent = hint.hidden ? 'Show hint' : 'Hide hint';
  byId('hint').setAttribute('aria-expanded', String(!hint.hidden));
});
byId('next').addEventListener('click', () => {
  const next = lessons[lessons.indexOf(current) + 1] || lessons.find(lesson => !passed.has(lesson.id));
  if (next) location.hash = next.id;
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
  focusExercise();
});
navigation.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target.closest('a');
  if (link?.getAttribute('href') !== '#' + current.id) return;
  event.preventDefault();
  focusExercise();
});
if (matchMedia('(max-width: 800px)').matches) byId('contents').open = false;
window.addEventListener('hashchange', () => selectLesson({focus: true}));
selectLesson();
