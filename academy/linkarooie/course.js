(() => {
  const get = id => document.getElementById(id);
  const data = JSON.parse(get('release-data').textContent);
  const store = 'depot-academy-linkarooie-v1';
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem(store)) || {}; } catch { /* private or file origin */ }
  let unit;
  let transfer = false;
  const biCase = get('bi-case');
  let copyRevision = 0;
  const requestedUnit = () => units.find(item => '#' + item.id === location.hash);
  const directExercise = Boolean(requestedUnit());
  const overview = get('course-overview');
  const courseTitle = get('course-title');
  if (directExercise) {
    document.documentElement.dataset.directExercise = '';
    overview.hidden = false;
    overview.append(
      document.querySelector('.stations'),
      document.querySelector('.hero'),
      document.querySelector('.masthead nav'),
    );
    get('local-summary').after(get('role-notes'));
    document.querySelector('.paper').append(get('diagram'));
  }

  document.querySelector('.wordmark').addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (directExercise) overview.open = true;
    courseTitle.focus();
  });

  const appearanceKey = 'depot-academy:solid-controls';
  const solidControl = get('course-solid');
  function setSolid(solid) {
    document.documentElement.toggleAttribute('data-course-solid', solid);
    solidControl.setAttribute('aria-pressed', String(solid));
  }
  try { setSolid(localStorage.getItem(appearanceKey) === 'true'); }
  catch { setSolid(false); }
  solidControl.hidden = false;
  solidControl.addEventListener('click', () => {
    const solid = solidControl.getAttribute('aria-pressed') !== 'true';
    setSolid(solid);
    try { localStorage.setItem(appearanceKey, String(solid)); }
    catch { /* the active page still uses the selected appearance */ }
  });

  function persist() {
    try { localStorage.setItem(store, JSON.stringify(progress)); } catch { /* keep this session usable */ }
  }

  function saveText(name, value, type = 'application/json') {
    const href = URL.createObjectURL(new Blob([value], { type }));
    const link = document.createElement('a');
    link.href = href;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  function drawNavigation() {
    get('unit-list').replaceChildren(...units.map(item => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '#' + item.id;
      a.textContent = item.title;
      if (item === unit) a.setAttribute('aria-current', 'step');
      if (progress[item.id]?.transfer?.pass) {
        const check = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        check.setAttribute('class', 'icon nav-check');
        check.setAttribute('viewBox', '0 0 24 24');
        check.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', 'm5 12 4.5 4.5L19 7');
        check.append(path);
        a.append(check);
        a.setAttribute('aria-label', item.title + ', completed');
      }
      li.append(a);
      return li;
    }));
    const complete = units.filter(item => progress[item.id]?.transfer?.pass).length;
    get('progress').textContent = `${complete} of ${units.length} checkpoints complete`;
    get('reset').hidden = Object.keys(progress).length === 0;
  }

  function biInput(name) {
    const snapshot = academyChecks.biSnapshot(name);
    const evidence = academyChecks.biEvidence(snapshot);
    const count = rows => rows.map(row => `${row.tenant}: ${row.count}`).join(' · ');
    const events = tenant => [...new Set(snapshot.rows.filter(row => row[0] === tenant).map(row => row[1]))].join(', ');
    return [
      `Worker rows for Fern: ${events('fern')}`, `Worker rows for Moss: ${events('moss')}`,
      `Accepted revision: ${snapshot.acceptedRevision}`,
      `Report, ${snapshot.report.revision}: ${count(snapshot.report.rows)}`,
      `Fern viewer: ${count(evidence.visible.fern)}`,
      `Moss viewer: ${count(evidence.visible.moss)}`,
    ].join('\n');
  }

  function drawActions(record) {
    get('transfer').hidden = transfer || Boolean(biCase.value) || !record.practice?.pass;
    get('advance').hidden = !record.transfer?.pass || unit === units.at(-1);
    get('handoff').hidden = transfer ? !record.transfer?.pass : !record.practice?.pass && !record.reports;
  }

  function draw() {
    const record = progress[unit.id] || {};
    const report = biCase.value;
    const previous = report ? record.reports?.[report] : transfer ? record.transfer : record.practice;
    const sheet = exerciseSheet(unit, transfer, academyChecks, report ? biInput(report) : '');
    get('stakes').textContent = transfer && unit.transferStakes ? unit.transferStakes : unit.stakes;
    get('task').textContent = unit.task;
    get('bi-report').hidden = unit.id !== 'bi' || transfer;
    get('input').textContent = sheet.input;
    copyRevision += 1;
    const prompt = get('prompt');
    prompt.value = sheet.prompt;
    prompt.setSelectionRange(0, 0);
    get('copy-status').textContent = '';
    if (directExercise) {
      const diagram = get('diagram');
      diagram.hidden = unit.id !== 'ci' || transfer;
      if (!diagram.hidden) get('input').before(diagram);
    }
    get('hint-text').textContent = unit.hint;
    get('hint').open = false;
    const options = report ? [...unit.options, ['refresh', 'Refresh the accepted model']] : unit.options;
    get('choices').replaceChildren(...options.map(([id, title], index) => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'decision';
      input.value = id;
      input.required = index === 0;
      input.checked = previous?.choice === id;
      label.append(input, title);
      return label;
    }));
    get('openers').hidden = unit.id !== 'dispatch';
    get('provider-ledger').hidden = unit.id !== 'provider';
    get('ledger').replaceChildren(...sheet.rows.map(row => {
      const tr = document.createElement('tr');
      row.forEach(value => {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      });
      return tr;
    }));
    get('feedback').textContent = previous?.note || '';
    get('feedback').dataset.pass = String(Boolean(previous?.pass));
    drawActions(record);
    drawNavigation();
  }

  function show(next, focus = false) {
    unit = next;
    document.title = `${unit.title} · Depot Academy`;
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', `${unit.title} · Depot Academy`);
    const evidence = data.units?.[unit.id] || {};
    transfer = false;
    biCase.value = '';
    for (const id of ['role', 'trigger', 'stakes', 'practitioner', 'reviewer', 'next']) {
      get(id).textContent = unit[id];
    }
    get('case-title').textContent = unit.title;
    get('diagram').hidden = unit.id !== 'ci';
    get('proof').hidden = unit.id !== 'ci' || !data.source;
    get('transcript').textContent = data.transcript || '';
    if (data.source) get('proof-link').href = data.source;
    get('manual').textContent = evidence.manual || 'Run the same exercise offline from the Academy checkout. Node 22 or later.';
    get('command').textContent = evidence.command || `node examples/linkarooie-academy/replay.cjs ${unit.id}`;
    get('expected').textContent = unit.expect;
    get('recovery').textContent = unit.recover;
    get('source').href = evidence.source || 'https://github.com/loftwah/depot-educator-lab/tree/main/examples/linkarooie-academy';
    draw();
    if (focus) get('case-title').focus();
  }

  function route(focus) {
    const next = requestedUnit();
    if (directExercise && next) overview.open = false;
    if (next || !unit) show(next || units[0], focus);
  }

  get('attempt').addEventListener('submit', event => {
    event.preventDefault();
    const choice = new FormData(event.currentTarget).get('decision');
    const report = biCase.value;
    const result = report ? academyChecks.biResult(report, choice) : academyChecks.result(unit.id, choice, transfer);
    const key = report || (transfer ? 'transfer' : 'practice');
    const record = progress[unit.id] ||= {};
    const attempts = report ? (record.reports ||= {}) : record;
    const note = result.pass ? `Check passed. ${result.out}` : `Try again. ${result.out} ${unit.recover}`;
    const failed = result.pass ? attempts[key]?.failed : { choice, output: result.out };
    attempts[key] = {
      ...(failed ? { failed } : {}),
      choice, pass: result.pass, output: result.out, note, attempts: (attempts[key]?.attempts || 0) + 1,
      ...(result.evidence ? { evidence: result.evidence } : {}),
    };
    if (key === 'practice' && !result.pass) delete record.transfer;
    persist();
    get('feedback').dataset.pass = String(result.pass);
    get('feedback').textContent = note;
    drawActions(record);
    drawNavigation();
  });

  biCase.addEventListener('change', draw);
  get('transfer').addEventListener('click', () => {
    transfer = true;
    draw();
    get('choices').querySelector('input').focus();
  });
  get('advance').addEventListener('click', () => { location.hash = units[units.indexOf(unit) + 1].id; });
  get('reset').addEventListener('click', () => {
    if (!confirm('Clear your attempts and receipts for this course on this device?')) return;
    progress = {};
    persist();
    show(unit, true);
  });
  get('copy').addEventListener('click', async () => {
    const revision = ++copyRevision;
    const prompt = get('prompt');
    const status = get('copy-status');
    try {
      await navigator.clipboard.writeText(prompt.value);
      if (revision === copyRevision) status.textContent = 'Prompt copied.';
    } catch {
      if (revision !== copyRevision) return;
      prompt.focus();
      prompt.select();
      status.textContent = 'Prompt selected. Use Command+C or Ctrl+C to copy.';
    }
  });
  get('download-prompt').addEventListener('click', () => {
    const name = biCase.value || (transfer ? 'fresh' : 'practice');
    saveText(`linkarooie-${unit.id}-${name}.txt`, get('prompt').value, 'text/plain;charset=utf-8');
  });
  get('export').addEventListener('click', () => saveText('linkarooie-handoff.json', JSON.stringify({
    academy: 'linkarooie-v1', mode: 'browser practice', source: data.source,
    savedAt: new Date().toISOString(), checkpoints: progress,
  }, null, 2) + '\n'));
  window.addEventListener('hashchange', () => route(true));
  route(false);
  if (directExercise) get('case-title').focus({ preventScroll: true });
})();
