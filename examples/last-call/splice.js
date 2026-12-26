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

// Match only our canonical 44-byte header. Browser decoders can change a
// sample by one unit on the way through floating point. Other formats use
// the normal decoder for downmixing and resampling.
function readMaster(data, rate = 44100) {
  if (data.byteLength <= 44 || data.byteLength % 2) return null;
  const view = new DataView(data);
  const tag = offset => view.getUint32(offset);
  const size = offset => view.getUint32(offset, true);
  const word = offset => view.getUint16(offset, true);
  if (
    tag(0) !== 0x52494646 || size(4) !== data.byteLength - 8 || // RIFF
    tag(8) !== 0x57415645 || tag(12) !== 0x666d7420 || // WAVE, fmt
    size(16) !== 16 || word(20) !== 1 || word(22) !== 1 ||
    size(24) !== rate || size(28) !== rate * 2 || word(32) !== 2 || word(34) !== 16 ||
    tag(36) !== 0x64617461 || size(40) !== data.byteLength - 44 // data
  ) return null;
  const samples = new Int16Array(size(40) / 2);
  for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(44 + i * 2, true);
  return samples;
}

if (typeof module !== "undefined") module.exports = { assemble, readMaster };
