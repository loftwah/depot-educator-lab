"use strict";
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const { createHash } = require("node:crypto");
const { join } = require("node:path");
const { review, cases } = require("./lesson.js");
function digest(file) {
  return createHash("sha256")
    .update(readFileSync(join(__dirname, "../docker-cache/Dockerfile." + file)))
    .digest("hex");
}
const before = digest("before"),
  after = digest("after");
const calls = Object.keys(cases).flatMap((lesson) =>
  ["hint", "explain", "pack", "proposal"].map((step) => ({
    lesson,
    step,
    digest: before,
  })),
);
calls.push(
  { lesson: "source", step: "proposal", digest: after },
  { lesson: "source", step: "proposal", digest: "0".repeat(64) },
);
const messages = [
  { method: "initialize", params: { protocolVersion: "2025-06-18" } },
  { method: "notifications/initialized" },
  { method: "tools/list" },
  ...calls.map((args) => ({
    method: "tools/call",
    params: { name: "review_lesson", arguments: args },
  })),
  {
    method: "tools/call",
    params: {
      name: "review_lesson",
      arguments: { lesson: "source", step: "hint", execute: "publish" },
    },
  },
  { method: "tools/call", params: { name: "deploy" } },
];
const input =
  messages
    .map((m, i) =>
      JSON.stringify({ jsonrpc: "2.0", id: i === 1 ? undefined : i, ...m }),
    )
    .join("\n") + "\n";
const start = performance.now();
const r = spawnSync(process.execPath, [join(__dirname, "mcp.cjs")], {
  input,
  encoding: "utf8",
  timeout: 5000,
});
assert.equal(r.status, 0);
const replies = r.stdout
  .trim()
  .split("\n")
  .map((x) => JSON.parse(x));
assert.equal(replies[0].result.protocolVersion, "2025-06-18");
assert.equal(replies[1].result.tools.length, 1);
calls.forEach((args, i) => {
  const result = JSON.parse(replies[i + 2].result.content[0].text);
  assert.deepEqual(result, review(args));
  assert.equal(result.executed, false);
});
for (const x of replies.slice(-2)) assert.equal(x.error.code, -32602);
assert.match(review(calls[3]).text, /\+COPY app.rb/);
assert.match(review(calls.at(-2)).text, /Already matches/);
assert.match(review(calls.at(-1)).text, /No matching starter/);
assert.match(review({ lesson: "unknown", step: "explain" }).text, /^Unknown/);
console.log(
  "18 identical reads, two refusals, no execution.",
  Math.round(performance.now() - start),
  "ms including stdio startup",
);
