const traces = [
  { title: 'Personal repository', times: [10, 20, 420, 30], answers: [2, 3, 2, 2] },
  { title: 'Organisation repository', times: [10, 20, 30, 420], answers: [1, 1, 2, 1] },
];
const intervals = ['Queue', 'Profile check', 'Image build', 'Approval'];
const $ = (id) => document.getElementById(id);
const form = document.querySelector('form');
const fields = Array.from(form.querySelectorAll('select'));
let step = 0,
  historyRows = [],
  url;
function show() {
  form.hidden = false;
  form.reset();
  $('case').textContent = traces[step].title;
  $('trace').replaceChildren();
  $('step').textContent = step + 1;
  $('feedback').textContent = '';
  $('next').hidden = true;
  $('save').hidden = true;
  traces[step].times.forEach((seconds, i) => {
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    const meter = document.createElement('meter');
    dt.textContent = intervals[i];
    meter.max = 480;
    meter.value = seconds;
    meter.setAttribute('aria-label', intervals[i] + ' seconds');
    dd.append(meter, seconds + 's');
    row.append(dt, dd);
    $('trace').append(row);
  });
}
form.onsubmit = (e) => {
  e.preventDefault();
  const trace = traces[step];
  const error = fields.findIndex((field, i) => field.selectedIndex !== trace.answers[i]);
  const hints = [
    'Compare the longest interval with what that change can actually speed up.',
    'Find the 420 seconds. The other three steps add up to a minute.',
    'A comparison job cannot become a second publisher.',
    'The GitHub runner offer needs an organisation. Depot CI is a different option.',
  ];
  historyRows.push({
    name: trace.title,
    trace: Object.fromEntries(intervals.map((k, i) => [k, trace.times[i]])),
    decisions: fields.map((field) => field.value),
    accepted: error === -1,
  });
  if (error !== -1) {
    $('feedback').textContent = fields
      .flatMap((field, i) => (field.selectedIndex === trace.answers[i] ? [] : [hints[i]]))
      .join(' ');
    fields[error].focus();
    return;
  }
  form.hidden = true;
  if (step === 0) {
    $('feedback').textContent =
      'The image takes seven minutes. Compare the builder on one pinned input before changing anything else.';
    $('next').hidden = false;
    $('next').focus();
    return;
  }
  $('feedback').textContent =
    'Same eight minutes. Now the approval takes seven. Keep the compute and ask the reviewer where the handover stalled.';
  const memo = {
    synthetic: true,
    historyRows,
    developer:
      'Both the keyboard and touch checks must recover the missing profile. A fast build alone cannot establish that.',
    release:
      'Keep the existing approval and publisher. Compare image builds only on the first trace. Stop if the output, required check or recovery changes.',
    rollback: 'Drop the comparison job. Reuse the approved incumbent artefact after verifying its revision.',
  };
  url = URL.createObjectURL(new Blob([JSON.stringify(memo, null, 2)], { type: 'application/json' }));
  $('save').href = url;
  $('save').hidden = false;
  $('save').focus();
};
$('next').onclick = () => {
  step = 1;
  show();
  document.querySelector('h1').focus();
};
$('reset').onclick = () => {
  step = 0;
  historyRows = [];
  if (url) URL.revokeObjectURL(url);
  show();
  document.querySelector('h1').focus();
};
show();
