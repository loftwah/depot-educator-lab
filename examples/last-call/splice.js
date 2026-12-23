// A local edit list for mono 16-bit PCM, cut on sample boundaries.
function assemble(list, rate = 44100) {
  if (!Array.isArray(list) || !list.length || !Number.isInteger(rate) || rate < 8000 || rate > 192000) {
    throw new RangeError("Check the clip list and sample rate.");
  }
  let count = 0;
  const cues = [];
  for (const clip of list) {
    if (!(clip.samples instanceof Int16Array) || !clip.samples.length ||
        !Number.isSafeInteger(clip.s) || !Number.isSafeInteger(clip.i) ||
        clip.s < 0 || clip.i < 0 ||
        typeof clip.who !== "string" || typeof clip.line !== "string") {
      throw new TypeError("Invalid cue.");
    }
    cues.push({ at: count / rate, source: clip.s, cue: clip.i, caption: clip.who + "  /  " + clip.line });
    count += clip.samples.length;
  }
  if (count > 120 * rate) throw new RangeError("Maximum edit length is two minutes.");
  const bytes = count * 2;
  const data = new ArrayBuffer(44 + bytes);
  const view = new DataView(data);
  const number = (offset, n) => view.setUint32(offset, n, true);
  const word = (offset, n) => view.setUint16(offset, n, true);
  for (const [offset, tag] of [[0, "RIFF"], [8, "WAVEfmt "], [36, "data"]]) {
    for (let i = 0; i < tag.length; i++) view.setUint8(offset + i, tag.charCodeAt(i));
  }
  number(4, bytes + 36);
  number(16, 16);
  word(20, 1);
  word(22, 1);
  number(24, rate);
  number(28, rate * 2);
  word(32, 2);
  word(34, 16);
  number(40, bytes);
  const samples = new Int16Array(count);
  let cursor = 0;
  for (const clip of list) {
    samples.set(clip.samples, cursor);
    cursor += clip.samples.length;
  }
  for (let i = 0; i < count; i++) view.setInt16(44 + i * 2, samples[i], true);
  return { samples, blob: new Blob([data], { type: "audio/wav" }), cues };
}

if (typeof module !== "undefined") module.exports = { assemble };
