'use strict';
const get = (id) => document.getElementById(id);
const listen = document.querySelector('audio');
const rate = 44100,
  limit = rate * 120;
const pool = new Map(),
  past = [],
  future = [];
let cut = [],
  project = null,
  mix = null,
  busy = false;
const tell = (s) => (get('news').textContent = s);
const button = (word, title, run) => {
  const el = document.createElement('button');
  el.textContent = word;
  el.setAttribute('aria-label', title);
  el.onclick = run;
  return el;
};
function validate(parts, files) {
  if (!Array.isArray(parts) || !parts.length || parts.length > 64) throw Error('Choose 1 to 64 pieces.');
  let length = 0;
  return parts.map(({ key, start, end, label }) => {
    if (
      typeof key !== 'string' ||
      !/^[a-f0-9]{64}$/.test(key) ||
      ![start, end].every(Number.isSafeInteger) ||
      start < 0 ||
      end <= start ||
      end > limit ||
      typeof label !== 'string' ||
      label.length > 80 ||
      /[\x00-\x1f]/.test(label)
    )
      throw Error('Invalid edit file.');
    length += end - start;
    if (length > limit) throw Error('Keep the cut under two minutes.');
    if (files && (!files.has(key) || files.get(key).length < end))
      throw Error('Select all matching originals together. The current cut is intact.');
    return { key, start, end, label };
  });
}
function commit(parts, at) {
  const next = validate(parts, pool);
  if (cut.length) past.push(cut);
  if (past.length > 60) past.shift();
  future.length = 0;
  cut = next;
  show(at);
}
function show(at = 0) {
  const keys = [...new Set(cut.map((p) => p.key))];
  mix = assemble(
    cut.map(({ key, start, end, label }, i) => ({
      s: keys.indexOf(key),
      i,
      who: 'Clip ' + (i + 1),
      line: label,
      samples: pool.get(key).subarray(start, end),
    })),
  );
  listen.pause();
  if (listen.src) URL.revokeObjectURL(listen.src);
  listen.src = URL.createObjectURL(mix.blob);
  get('desk').hidden = false;
  get('length').textContent = (mix.samples.length / rate).toFixed(2) + ' s · ' + cut.length + ' pieces';
  get('undo').disabled = !past.length;
  get('redo').disabled = !future.length;
  const list = document.querySelector('ol');
  list.replaceChildren();
  for (const [i, item] of cut.entries()) {
    const n = i + 1;
    const move = (by) => {
      const copy = cut.slice();
      copy.splice(i, 1);
      copy.splice(i + by, 0, cut[i]);
      commit(copy, i + by);
    };
    const li = document.createElement('li');
    const field = document.createElement('input');
    field.value = item.label;
    field.maxLength = 80;
    field.setAttribute('aria-label', 'Caption ' + n);
    field.onchange = () => {
      const label = field.value.replace(/[\x00-\x1f]/g, ' ').trim() || 'Clip ' + n;
      if (cut[i].label !== label) {
        past.push(cut);
        if (past.length > 60) past.shift();
        future.length = 0;
        cut = cut.map((p, j) => (j === i ? { ...p, label } : p));
        get('undo').disabled = false;
        get('redo').disabled = true;
        update();
      }
      field.value = label;
    };
    const play = button('▶ ' + n, 'Play from clip ' + n, () => {
      listen.currentTime = mix.cues[i].at;
      listen.play().catch(() => tell('Try Play in the audio controls.'));
    });
    const up = button('↑', 'Move clip ' + n + ' up', () => move(-1));
    const down = button('↓', 'Move clip ' + n + ' down', () => move(1));
    const remove = button('×', 'Remove clip ' + n, () =>
      commit(
        cut.filter((_, j) => i !== j),
        Math.min(i, cut.length - 2),
      ),
    );
    up.disabled = !i;
    down.disabled = n === cut.length;
    remove.disabled = cut.length === 1;
    li.append(play, field, up, down, remove);
    list.append(li);
  }
  update();
  list.children[at]?.querySelector('button')?.focus({ preventScroll: true });
  tell('Cut ready. Keep an edit file to reopen it.');
}
function update() {
  if (!mix) return;
  const now = listen.currentTime || 0;
  const cue = mix.cues.findLastIndex((c) => c.at <= now);
  get('cue').textContent = cut[cue]?.label || '';
  const g = document.querySelector('canvas').getContext('2d');
  g.clearRect(0, 0, 1200, 128);
  const step = mix.samples.length / 300;
  for (let i = 0; i < 300; i++) {
    let peak = 0;
    for (let j = Math.floor(i * step); j < (i + 1) * step; j += Math.max(1, Math.floor(step / 90)))
      peak = Math.max(peak, Math.abs(mix.samples[j] || 0));
    g.fillStyle = i * step <= now * rate ? '#cafd63' : '#8592c7';
    const h = Math.max(3, peak / 275);
    g.fillRect(i * 4, 64 - h / 2, 3, h);
  }
  g.fillStyle = '#ff9781';
  for (const c of mix.cues) g.fillRect((1200 * c.at * rate) / mix.samples.length, 0, 2, 128);
}
listen.ontimeupdate = update;
get('split').onclick = () => {
  listen.pause();
  const t = Math.round(listen.currentTime * rate);
  const i = mix.cues.findLastIndex((c) => Math.round(c.at * rate) <= t);
  const p = cut[i],
    mid = p.start + t - Math.round(mix.cues[i].at * rate);
  if (mid <= p.start || mid >= p.end || cut.length === 64)
    return tell('Choose a point inside a clip. Maximum 64 pieces.');
  commit([...cut.slice(0, i), { ...p, end: mid }, { ...p, start: mid }, ...cut.slice(i + 1)], i + 1);
};
get('undo').onclick = () => {
  future.push(cut);
  cut = past.pop();
  show();
};
get('redo').onclick = () => {
  past.push(cut);
  cut = future.pop();
  show();
};
function keep(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
get('save').onclick = () => {
  const files = Object.fromEntries(cut.map(({ key }) => [key, pool.get(key).length]));
  keep(
    'cut.json',
    new Blob([JSON.stringify({ format: 'maestro-cut/1', rate, files, cut }, null, 2)], {
      type: 'application/json',
    }),
  );
};
get('mix').onclick = () => keep('cut.wav', mix.blob);
get('text').onclick = () => {
  const clock = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
  const cues = mix.cues.map(
    ({ at }, i) =>
      clock(at) +
      ' --> ' +
      clock(mix.cues[i + 1]?.at ?? mix.samples.length / rate) +
      '\n' +
      cut[i].label.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
  );
  keep('cut.vtt', new Blob(['WEBVTT\n\n' + cues.join('\n\n') + '\n'], { type: 'text/vtt' }));
};
function read(id, handle) {
  const input = get(id);
  input.onchange = async () => {
    if (busy || !input.files.length) return;
    const files = Array.from(input.files);
    input.value = '';
    busy = true;
    get('desk').inert = true;
    for (const key of ['add', 'open', 'cancel']) get(key).disabled = true;
    try {
      await handle(files);
    } catch (e) {
      tell(e.message || 'Could not read this file. Your cut is intact.');
    } finally {
      busy = false;
      get('desk').inert = false;
      for (const key of ['add', 'open', 'cancel']) get(key).disabled = false;
    }
  };
}
get('cancel').onclick = () => {
  project = null;
  get('cancel').hidden = true;
  tell('Open cancelled. Add audio to your current cut.');
};
read('open', async ([f]) => {
  if (f.size > 48000) throw Error('Choose a small edit file.');
  const saved = JSON.parse(await f.text());
  if (saved.format !== 'maestro-cut/1' || saved.rate !== rate || !saved.files)
    throw Error('Choose a Maestro cut.');
  const parts = validate(saved.cut);
  const keys = new Set(parts.map((p) => p.key));
  for (const key of keys) if (!Number.isInteger(saved.files[key])) throw Error('Check the source lengths.');
  project = { parts, files: saved.files, keys };
  get('cancel').hidden = false;
  tell(
    'Choose Add audio and select all ' +
      keys.size +
      ' matching source file(s) together. Undo restores your previous cut.',
  );
});
read('add', async (files) => {
  if (files.length > 64 || files.some((f) => !f.size || f.size > 12000000))
    throw Error('Choose up to 64 audio files, each under 12 MB.');
  if (!globalThis.crypto?.subtle) throw Error('This browser needs localhost to check source files.');
  const staged = new Map(pool);
  const additions = [];
  const audio = new OfflineAudioContext(1, 1, rate);
  let total = Array.from(pool.values()).reduce((n, data) => n + data.length, 0);
  tell('Checking source files…');
  for (const file of files) {
    const bytes = await file.arrayBuffer();
    const key = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join('');
    if (project && !project.keys.has(key))
      throw Error('This file does not match the saved edit. Your current cut is intact.');
    if (!staged.has(key)) {
      let pcm = readMaster(bytes, rate);
      if (!pcm) {
        const raw = await audio.decodeAudioData(bytes).catch(() => {
          throw Error('Could not decode this audio. Try a shorter WAV.');
        });

        if (raw.sampleRate !== rate || raw.length > limit)
          throw Error('Use clips up to two minutes and eight minutes of sources per tab.');
        pcm = new Int16Array(raw.length);
        const channels = Array.from({ length: raw.numberOfChannels }, (_, i) => raw.getChannelData(i));
        for (let j = 0; j < pcm.length; j++) {
          let value = 0;
          for (const channel of channels) value += channel[j];
          pcm[j] = Math.min(32767, Math.max(-32768, Math.round((value * 32768) / channels.length)));
        }
      }
      total += pcm.length;
      if (pcm.length > limit || total > rate * 480)
        throw Error('Use clips up to two minutes and eight minutes of sources per tab.');
      staged.set(key, pcm);
    }
    additions.push({
      key,
      start: 0,
      end: staged.get(key).length,
      label: 'Clip ' + (cut.length + additions.length + 1),
    });
  }
  if (project) {
    for (const key of project.keys)
      if (!additions.some((p) => p.key === key) || staged.get(key)?.length !== project.files[key])
        throw Error('Check the originals and reopen in the same browser.');
  }
  const parts = validate(project ? project.parts : [...cut, ...additions], staged);
  for (const [key, pcm] of staged) pool.set(key, pcm);
  project = null;
  get('cancel').hidden = true;
  commit(parts);
});
