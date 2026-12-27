// One decision per poll. The caller commits the returned state only on delivery.
function decide(previous, job, excerpt, now) {
  const state = {...previous};
  const quiet = result => ({state, result});
  if (state.retryAt > now) return quiet('backoff');
  const unknown = () => {
    state.retryAt = now + 300000;
    return quiet('unknown');
  };
  if (!job || !['pass','fail','pending'].includes(job.status) ||
      !/^[0-9a-f]{40}$/.test(job.head) || job.name !== 'tenant-counts' ||
      job.ref !== 'counter' || job.repository !== 'lab/linkarooie' ||
      !Number.isSafeInteger(job.run) || !Number.isSafeInteger(job.attempt)) return unknown();
  if (job.head !== job.sha) return quiet('stale');
  if (job.status === 'pending') return quiet('pending');
  if (job.status === 'pass') {
    const recovered = Boolean(state.hold);
    state.lastGood = job.sha;
    state.lastRead = now;
    state.hold = false;
    return quiet(recovered ? 'recovered' : 'healthy');
  }
  state.hold = true;
  const key = job.sha + '/' + job.run + '/' + job.attempt;
  if (state.delivered === key) return quiet('repeat');
  if (excerpt === undefined) return quiet('inspect');
  // Retain only a known assertion. No free-form log text enters a prompt.
  if (excerpt !== 'FAIL Fern: 2 (expected 2) · Moss: 0 (expected 1)') return unknown();
  state.delivered = key;
  state.lastRead = now;
  const prompt = [
    'lab/linkarooie · counter · tenant-counts · base assertion',
    'Revision ' + job.sha, 'Run ' + job.run + ' attempt ' + job.attempt,
    'Last good ' + (state.lastGood || 'unknown'), excerpt,
    ...(job.run === 102 && job.attempt === 1 && job.sha === '528decf424623d0dd4ba0139064fcd6b0f0bc74f'
      ? ['Recorded assertion https://github.com/loftwah/depot-educator-lab/blob/779d2496d6784d1858686b2a8a8b994263aba272/examples/linkarooie-academy/on-call/builds.js#L18-L23']
      : []),
    'Explain who lost a click. Suggest a small repair and a check that could prove you wrong. Leave the release decision to the engineer.'
  ].join('\n');
  return {state, result:'investigate', send:{prompt}};
}

function workshop(builds) {
  // [candidate, observed build, outcome, delivery]. The clock is simulated.
  const events = [[0,0,'pass'],[1,1,'pending'],[1,1,'fail','reject'],
    [1,1,'fail'],[1,1,'fail'],[1,0,'pass'],[1,1,'429'],
    [1,1,'denied'],[2,2,'pending'],[2,2,'pass'],[2,2,'pass']];
  let state = {}, paused = false;
  const ledger = [];
  function step() {
    if (paused || ledger.length === events.length) return;
    const n = ledger.length, now = n*300000;
    const [candidate, observed, status, delivery] = events[n];
    const build = builds[observed];
    const job = {repository:'lab/linkarooie', ref:'counter', name:'tenant-counts',
      head:builds[candidate].sha, sha:build.sha, run:101+observed, attempt:1, status};
    let outcome = decide(state,job,undefined,now);
    const logReads = Number(outcome.result==='inspect');
    if (logReads) outcome=decide(state,job,build.checks[0].line,now);
    const rejected=Boolean(outcome.send && delivery==='reject');
    if (!rejected) state=outcome.state;
    const handoffs=Number(Boolean(outcome.send) && !rejected);
    const row = {minute:n*5, job, result:rejected?'rejected':outcome.result,
      reads:1+logReads, logReads, handoffs, simulatedRequests:handoffs,
      alwaysPromptRequests:1, actualModelRequests:0, tokens:0,
      prompt:handoffs?outcome.send.prompt:null, lastGood:state.lastGood??null,
      decision:['healthy','recovered'].includes(outcome.result)?'review for release':'hold'};
    ledger.push(row);
    return row;
  }
  return {ledger,step,pause:()=>{paused=true},resume:()=>{paused=false},length:events.length};
}
if (typeof module !== 'undefined') module.exports={decide,workshop};
