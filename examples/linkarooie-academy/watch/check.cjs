// Validate exercise outcomes, or cross-check against two read-only source packets.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { node, previous, java, incidents, decisions, plan, inspect, review, receipt } = require("./deck.js");
function read(path) { return JSON.parse(fs.readFileSync(path, "utf8")); }

function crossCheck(upstream, release) {
  for (const k of ["source","repository","digest"]) assert.equal(java[k], upstream.candidate[k]);
  assert.equal(java.job, upstream.checks.good.required);
  assert.equal(upstream.checks.good.result, "success");
  assert.equal(upstream.checks.good.source, java.source);
  assert.equal(upstream.resolution["moved-tag"].digest, previous.digest);
  for (const [key, workload] of [["candidate",node],["lastGood",previous]]) {
    assert.equal(workload.digest, release[key].digest);
    assert.equal(workload.revision, release[key].revision);
  }
  assert.equal(release.failedAt,20);
  for (const [key, target, name] of [
    ["direct","ecs","direct"], ["stale","ecs","stale"], ["rollback","ecs","rollback"],
    ["wrong","eks","wrong-image"], ["ready","eks","ready"]]) {
    for (const field of ["revision","digest","ready","status","via","observedAt"])
      assert.equal(incidents[key][field], release[target][name][field], key+" "+field);
  }
  console.log("Matched both synthetic packet identities and all five probe readings.");
}
function test() {
  assert.equal(inspect(node, incidents.ready), "ready");
  assert.equal(inspect(node, incidents.direct), "hold route");
  assert.equal(inspect(node, incidents.stale), "hold revision");
  assert.equal(inspect(previous, incidents.stale), "hold time");
  assert.equal(inspect(previous, incidents.rollback), "recovered");
  assert.equal(inspect(node, incidents.wrong), "hold digest");
  for (const changes of [java,{source:java.source},{repository:java.repository},{build:java.build},
    {ready:"true"},{via:"workload"},{status:503},{observedAt:NaN}])
    assert.match(inspect(node,{...incidents.ready,...changes}),/^hold /);
  for (const changes of [{region:plan.backend},{owner:"editor"},{apply:plan.reviewer},{apply:"admin"},{grant:true}])
    assert.equal(review({...plan,...changes}),"hold");
  const history=decisions.map((row,i)=>[i,row.correct]);
  const good=receipt(history);
  assert.throws(()=>receipt(history.slice(1)));
  assert.throws(()=>receipt(history.slice(0,-1)));
  console.log(good.results);
}

function verify(packet) {
  const {usedHints,...record}=packet;
  assert.ok(Array.isArray(usedHints) && usedHints.every(k=>Number.isInteger(k) && decisions[k]));
  assert.deepEqual(record,receipt(record.history));
  console.log("Consistent offline handover.",record.history.length,"attempts.",usedHints.length,"hints.");
}

try {
  const args=process.argv.slice(2);
  if(!args.length) test();
  else if(args.length===1) verify(read(args[0]));
  else if(args.length===2) crossCheck(read(args[0]),read(args[1]));
  else throw Error("Supply one handover or two source packets.");
} catch {
  console.error("HOLD. Check input order, packet fields and the two source revisions. Keep the original receipt.");
  process.exitCode=1;
}
