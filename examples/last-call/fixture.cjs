
const assert = require("node:assert/strict");
const { assemble, readMaster } = require("./splice.js");

const a = { s: 0, i: 5, who: "Host", line: "Line one", samples: Int16Array.of(-32768, 0, 32767) };
const b = { s: 1, i: 3, who: "Guest", line: "Line two", samples: Int16Array.of(10, -2) };
const checks = {
  order() { assert.deepEqual([...assemble([b, a, b]).samples], [10,-2,-32768,0,32767,10,-2]); },
  async header() {
    const { blob } = assemble([a,b]);
    const data = await blob.arrayBuffer();
    assert.equal(readMaster(data,48000), null);
    assert.equal(readMaster(data.slice(0,-2)), null);
    const bytes = Buffer.from(data);
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.readUInt32LE(4), bytes.length - 8);
    assert.equal(bytes.readUInt32LE(40), 10);
    assert.deepEqual([...readMaster(data)], [-32768,0,32767,10,-2]);
    assert.equal(bytes.readInt16LE(44), -32768);
    assert.equal(bytes.readInt16LE(52), -2);
  },
  clock() {
    const { cues } = assemble([a,b], 48000);
    assert.equal(cues[1].at, 3 / 48000);
    assert.equal(cues[1].caption, "Guest  /  Line two");
  },
  duration() { assert.throws(() => assemble([{...a,samples:new Int16Array(960001)}],8000), RangeError); },
  bounds() { for (const rate of [0,7999,192001,48000.2]) assert.throws(() => assemble([a],rate)); },
  empty() { assert.throws(() => assemble([])); assert.throws(() => assemble([{...a,samples:new Int16Array()}])); },
  original() { const result=assemble([a,b]); result.samples.fill(1); assert.equal(a.samples[0], -32768); },
  source() { const { cues } = assemble([b,a]); assert.deepEqual(cues.map(c=>[c.source,c.cue]),[[1,3],[0,5]]); },
};
if (require.main !== module) {
  module.exports = checks;
} else if (process.argv.includes("--list")) {
  console.log(JSON.stringify(Object.keys(checks)));
} else {
  const test = require("node:test");
  const times = [320,260,220,180,130,110,80,60];
  const pause = require("node:timers/promises").setTimeout;
  const originalName = name => name === "sample_clock" ? "clock" : name;
  for (const name of process.argv.slice(2)) {
    const key = originalName(name);
    test(name, async () => {
      // Labelled synthetic load. No waiting service or provider involved.
      await pause(times[Object.keys(checks).indexOf(key)]);
      await checks[key]();
    });
  }
}
