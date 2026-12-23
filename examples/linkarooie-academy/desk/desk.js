(() => {
  const byId = (id) => document.getElementById(id);
  const runs = ['8842', '8843'];
  const options = [
    ['event', 'Did the event arrive?', 'The event was accepted. Follow it into the workflow.'],
    ['dispatch', 'Did the workflow create a job?', 'Job 2210 exists. Who can pick it up?'],
    ['capacity', 'Is a runner free?', 'Two runners are free. Look for a job they could take.'],
    [
      'deploy',
      'Did deployment fail?',
      'No deployment failure is recorded. Check the earlier steps.',
    ],
  ];
  const key = 'maestro.linkarooie.dispatch.1';
  let record = {};
  let download;
  let run;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    for (const id of runs) {
      if (!Array.isArray(saved?.[id])) break;
      for (const pick of saved[id]) {
        if (!options.some(([code]) => code === pick) || solved(id)) break;
        (record[id] ??= []).push(pick);
      }
      if (!solved(id)) break;
    }
  } catch {
    /* A private browser can keep the current attempt in memory. */
  }

  function verdict(id) {
    const last = record[id]?.at(-1);
    return last && academyChecks.result('dispatch', last, id === runs[1]);
  }

  function solved(id) {
    return verdict(id)?.pass === true;
  }

  function persist() {
    try {
      sessionStorage.setItem(key, JSON.stringify(record));
    } catch {
      /* memory only */
    }
  }

  function respond() {
    const check = verdict(run);
    const last = record[run]?.at(-1);
    for (const button of byId('options').children) {
      button.disabled = solved(run);
      button.setAttribute('aria-pressed', String(button.value === last));
    }
    byId('feedback').textContent = !check
      ? ''
      : check.pass
        ? run === runs[0]
          ? 'Run 8842 has no job. Two idle runners have nothing to pick up. Inspect the workflow conditions.'
          : 'Job 2210 is waiting. Check which runners can take it before adding capacity.'
        : options.find(([code]) => code === last)[2] + ' Try again.';
    byId('next').hidden = run !== runs[0] || !solved(run);
    byId('end').hidden = run !== runs[1] || !solved(run);
    if (download) URL.revokeObjectURL(download);
    if (!byId('end').hidden) {
      const receipt = {
        exercise: 'linkarooie-dispatch-v1',
        synthetic: true,
        cases: runs.map((id) => ({ run: id, attempts: record[id], ...verdict(id) })),
      };
      download = URL.createObjectURL(
        new Blob([JSON.stringify(receipt, null, 2)], { type: 'application/json' }),
      );
      byId('save').href = download;
    }
  }

  function show() {
    document.querySelector('video').pause();
    document.querySelectorAll('details').forEach((el) => (el.open = false));
    const transfer = location.hash === '#8843' && solved(runs[0]);
    run = runs[Number(transfer)];
    if (location.hash !== '#' + run) history.replaceState(null, '', '#' + run);
    const data = academyChecks.dispatchCases[transfer ? 'capacity' : 'dispatch-gap'];
    byId('step').textContent = transfer ? '2 of 2' : '1 of 2';
    byId('run').textContent = '#' + data.workflowRun;
    byId('trace').replaceChildren();
    for (const [label, value] of [
      ['Event', data.eventAccepted ? 'Accepted' : 'Missing'],
      ['Workflow', 'Created'],
      ['Job', data.jobs[0] ? '#' + data.jobs[0].id + ' queued' : 'None created'],
      ['Runners', data.availableRunners + ' idle'],
      ['Deployment', data.deployment || 'Not requested'],
    ]) {
      const row = document.createElement('div');
      row.append(document.createElement('dt'), document.createElement('dd'));
      row.firstChild.textContent = label;
      row.lastChild.textContent = value;
      byId('trace').append(row);
    }
    respond();
    document.querySelector('article').hidden = false;
  }

  for (const [code, label] of options) {
    const button = document.createElement('button');
    button.value = code;
    button.textContent = label;
    button.onclick = () => {
      if (solved(run)) return;
      (record[run] ??= []).push(code);
      persist();
      respond();
      if (solved(run)) byId(run === runs[0] ? 'next' : 'save').focus();
      else byId('feedback').scrollIntoView({ block: 'nearest' });
    };
    byId('options').append(button);
  }
  function navigate() {
    show();
    document.querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  byId('reset').onclick = () => {
    record = {};
    persist();
    navigate();
  };
  window.addEventListener('hashchange', navigate);
  show();
})();
