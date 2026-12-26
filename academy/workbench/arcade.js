'use strict';

const arcadePicker = byId('arcade-picker');
const arcadeForm = byId('arcade-form');
const reviewRevision = document.body.dataset.reviewRevision;
const reviewKey = storageKey + '.review.' + reviewRevision;
const reviewReasons = {
  up: ['The setup made sense', 'The answer taught me something', 'I’d try this at work'],
  down: ['I couldn’t tell what to do', 'The answer needs more proof', 'The game got in the way'],
};
let mode = 'nine';
let quiz;
let openedAt;
let usedHint = false;
let rotation = 0;
let drawTimer;
let play = readReview() || {attempts: [], notes: {}};

function readReview() {
  try {
    const value = JSON.parse(localStorage.getItem(reviewKey));
    if (value && Array.isArray(value.attempts) && value.notes && typeof value.notes === 'object') return value;
  } catch {
    // Feedback remains usable during the current visit.
  }
  return null;
}

function saveReview() {
  try {
    localStorage.setItem(reviewKey, JSON.stringify(play));
    return true;
  } catch {
    return false;
  }
}

function solved(id) {
  return play.attempts.some(attempt => attempt.case === id && attempt.correct);
}

function casesFor(station) {
  return arcadeCases.filter(item => item.shelf === 'The ' + station.toLowerCase());
}

function choiceButton(text, action, className) {
  const button = element('button', text, className);
  button.type = 'button';
  button.addEventListener('click', action);
  return button;
}

function drawBoard() {
  const count = arcadeCases.filter(item => solved(item.id)).length;
  byId('incident-state').replaceChildren(
    element('strong', count === arcadeCases.length ? 'Handoff ready' : 'Release held'),
    element('span', count + ' / ' + arcadeCases.length + ' checks accounted for')
  );
  byId('incident-state').dataset.ready = String(count === arcadeCases.length);
  byId('release-handoff').hidden = count !== arcadeCases.length;
  byId('station-list').replaceChildren(...stationNames.map(name => {
    const entries = casesFor(name);
    const open = entries.find(item => !solved(item.id)) || entries[0];
    const button = choiceButton('', () => openCase(open, 'doors'), 'door-button');
    button.setAttribute('aria-pressed', String(entries.includes(quiz)));
    button.append(element('strong', name),
      element('span', entries.filter(item => solved(item.id)).length + ' / ' + entries.length));
    return button;
  }));
  const list = element('div', '', 'manifest-grid');
  for (const item of arcadeCases) {
    const button = choiceButton('', () => openCase(item, 'nine'), 'manifest-entry');
    button.setAttribute('aria-pressed', String(item === quiz));
    button.append(element('strong', item.title), element('span', solved(item.id) ? 'Kept' : 'Open'));
    list.append(button);
  }
  arcadePicker.replaceChildren(list);
}

function openCase(item, format, focus = true) {
  if (drawTimer) {
    clearTimeout(drawTimer);
    drawTimer = undefined;
    drawCase.disabled = false;
    wheelDraw.hidden = true;
  }
  quiz = item;
  mode = format;
  openedAt = performance.now();
  usedHint = false;
  const record = releaseRecord[item.id];
  byId('arcade-case-title').textContent = item.title;
  byId('case-owner').textContent = record.owner;
  byId('case-file').textContent = record.file;
  byId('case-kind').textContent = record.kind;
  byId('case-lines').textContent = record.rows.join('\n');
  renderCaseTrace(item.id);
  byId('arcade-question').textContent = item.question;
  byId('arcade-choices').replaceChildren(...quizChoices(item.options.map(([text]) => text), 'arcade-answer'));
  byId('arcade-hint-text').textContent = item.hint;
  showArcadeHint(false);
  byId('arcade-feedback').textContent = '';
  byId('case-outcome').hidden = true;
  byId('next-case').hidden = true;
  const lesson = lessons.find(row => row.id === item.lesson);
  const lessonLink = byId('arcade-lesson');
  lessonLink.textContent = lesson.title;
  lessonLink.href = '#' + lesson.id;
  const source = byId('arcade-source');
  if (item.source) [source.textContent, source.href] = item.source;
  source.hidden = !item.source;
  byId('arcade-links').hidden = false;
  drawBoard();
  updateReviewForm();
  if (focus) byId('arcade-case-title').focus();
}

function renderCaseTrace(id, answer) {
  const trace = byId('case-trace');
  trace.hidden = id !== 'missing-file' && id !== 'last-slot';
  if (trace.hidden) return;
  const isQueue = id === 'last-slot';
  const plan = answer === 0 ? plans[2] : plans[1];
  const rows = isQueue
    ? [30, 60].map(slots => {
        const wait = Math.floor(299 / slots) * 90;
        return [slots + ' slots', 0, wait, wait + 90];
      })
    : checkPlan(plan).entries.map(([name, start, end]) =>
        [name, start, start, end]);
  const scale = isQueue ? 900 : 4;
  const heading = element('p', isQueue ? 'Last job · wait + work' : 'Practice timeline', 'trace-title');
  const bars = rows.map(([label, start, work, end]) => {
    const row = element('div', '', 'trace-row');
    const track = element('span', '', 'trace-track');
    track.setAttribute('aria-hidden', 'true');
    const wait = element('span', '', 'trace-wait');
    wait.style.width = ((work - start) / scale * 100) + '%';
    const bar = element('span', '', 'trace-work');
    bar.style.left = (work / scale * 100) + '%';
    bar.style.width = ((end - work) / scale * 100) + '%';
    track.append(wait, bar);
    const value = isQueue ? work + 's wait' : start + '–' + end + 's';
    row.append(element('span', label), track, element('span', value));
    return row;
  });
  trace.replaceChildren(heading, ...bars);
  if (id === 'missing-file' && answer === 2) trace.hidden = true;
}

function showArcadeHint(show) {
  byId('arcade-hint-text').hidden = !show;
  byId('arcade-hint').textContent = show ? 'Hide hint' : 'Hint';
  byId('arcade-hint').setAttribute('aria-expanded', String(show));
  if (show) usedHint = true;
}

byId('arcade-hint').addEventListener('click', () => showArcadeHint(byId('arcade-hint-text').hidden));

byId('show-manifest').addEventListener('click', event => {
  const show = arcadePicker.hidden;
  arcadePicker.hidden = !show;
  event.currentTarget.setAttribute('aria-expanded', String(show));
});

const wheelDraw = byId('wheel-draw');
const wheelFace = byId('wheel-face');
const drawCase = byId('draw-case');
const wheel = element('div', '', 'wheel');
wheel.setAttribute('aria-hidden', 'true');
const rotor = element('div', '', 'wheel-rotor');
wheel.append(rotor);
wheelFace.append(wheel);
drawCase.addEventListener('click', () => {
  const waiting = arcadeCases.filter(item => !solved(item.id));
  const pool = waiting.length ? waiting : arcadeCases;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const angle = 360 - (20 + arcadeCases.indexOf(item) * 40);
  rotation = Math.ceil(rotation / 360) * 360 + 720 + angle;
  wheelDraw.hidden = false;
  drawCase.disabled = true;
  byId('wheel-result').textContent = 'Drawing a case…';
  requestAnimationFrame(() => { rotor.style.transform = 'rotate(' + rotation + 'deg)'; });
  drawTimer = setTimeout(() => {
    drawTimer = undefined;
    drawCase.disabled = false;
    byId('wheel-result').textContent = item.title;
    openCase(item, 'wheel');
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650);
});

byId('next-case').addEventListener('click', () => {
  const local = arcadeCases.find(item => item.shelf === quiz.shelf && !solved(item.id));
  const next = local || arcadeCases.find(item => !solved(item.id));
  if (next) openCase(next, mode);
});

arcadeForm.addEventListener('submit', event => {
  event.preventDefault();
  const answer = Number(new FormData(arcadeForm).get('arcade-answer'));
  const correct = answer === quiz.answer;
  play = readReview() || play;
  const wasTried = play.attempts.some(attempt => attempt.case === quiz.id);
  if (play.attempts.length < 1000 || (correct && !solved(quiz.id))) {
    play.attempts.push({case: quiz.id, mode, answer, correct, firstAttempt: !wasTried,
      hintUsed: usedHint, elapsedMs: Math.round(performance.now() - openedAt)});
    saveReview();
  }
  const record = releaseRecord[quiz.id];
  byId('arcade-feedback').textContent = quiz.options[answer][1];
  const outcome = byId('case-outcome');
  outcome.hidden = false;
  outcome.dataset.pass = String(correct);
  byId('case-outcome-title').textContent = correct ? 'Kept for handoff' : 'Still held';
  byId('case-result').textContent = record.results[answer];
  renderCaseTrace(quiz.id, answer);
  byId('next-case').hidden = !correct || arcadeCases.every(item => solved(item.id));
  drawBoard();
});

byId('release-download').addEventListener('click', () => {
  const calls = arcadeCases.flatMap(item => {
    const [decision] = item.options[item.answer];
    const record = releaseRecord[item.id];
    return ['## ' + item.title, '', decision, '', 'Kept: ' + record.keep, '',
      '```text', record.results[item.answer], '```', ''];
  });
  downloadText('depot-academy-release-handoff.md', [
    '# Release handoff',
    '',
    'v2.4.1 · Depot Academy practice release',
    'Review revision: ' + reviewRevision,
    '',
    ...calls,
    '## For a real release',
    '',
    '- Commit and working-tree diff:',
    '- Required checks and their run IDs:',
    '- Queue, execution and end-to-end time:',
    '- Target architectures and artifact IDs:',
    '- Customer build ID and who can see its logs:',
    '- Rollback trigger and owner:',
    '',
  ].join('\n'));
});

const reviewForm = byId('review-form');
const reviewVote = byId('review-vote');
const reviewNote = byId('review-note');

function reviewTarget() {
  return quiz?.id || mode;
}

function drawReasons(checked = []) {
  byId('review-reasons').replaceChildren(...reviewReasons[reviewVote.value].map(reason => {
    const label = element('label');
    const input = element('input');
    input.type = 'checkbox';
    input.name = 'reason';
    input.value = reason;
    input.checked = checked.includes(reason);
    label.append(input, element('span', reason));
    return label;
  }));
}

function updateReviewForm() {
  const existing = play.notes[reviewTarget()];
  byId('review-target').textContent = 'Reviewing ' + (quiz?.title || ({nine: 'Top Nine', doors: 'Pick a door', wheel: 'Spin the wheel'})[mode]);
  reviewVote.value = existing?.vote || 'up';
  reviewNote.value = existing?.note || '';
  byId('review-status').textContent = '';
  byId('review-copy-status').textContent = '';
  byId('review-copy-fallback').hidden = true;
  drawReasons(existing?.reasons);
}

reviewVote.addEventListener('change', () => drawReasons());
reviewForm.addEventListener('submit', event => {
  event.preventDefault();
  play = readReview() || play;
  play.notes[reviewTarget()] = {
    mode,
    vote: reviewVote.value,
    reasons: new FormData(reviewForm).getAll('reason'),
    note: reviewNote.value.trim(),
    updatedAt: new Date().toISOString(),
  };
  byId('review-status').textContent = saveReview() ? 'Saved in this browser.' : 'Saved for this visit. Download it before closing the page.';
});

const reviewPayload = (includeAttempts) => JSON.stringify({
  schema: 'depot-academy-release-desk.v1',
  revision: reviewRevision,
  notes: play.notes,
  ...(includeAttempts ? {attempts: play.attempts} : {}),
}, null, 2);

byId('review-export').addEventListener('click', () => {
  downloadText('depot-academy-review.json', reviewPayload(true), 'application/json');
});
byId('review-copy').addEventListener('click', async () => {
  const text = reviewPayload(false);
  try {
    await navigator.clipboard.writeText(text);
    byId('review-copy-status').textContent = 'Copied.';
  } catch {
    const fallback = byId('review-copy-fallback');
    fallback.hidden = false;
    fallback.value = text;
    fallback.focus();
    fallback.select();
    byId('review-copy-status').textContent = 'Select the text to copy it.';
  }
});

window.addEventListener('storage', event => {
  if (event.key !== reviewKey) return;
  play = readReview() || play;
  drawBoard();
});

openCase(arcadeCases.find(item => !solved(item.id)) || arcadeCases[0], 'nine', false);
