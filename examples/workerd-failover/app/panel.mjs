export const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Durable Job Lab</title>
<link rel="stylesheet" href="/panel.css">
<script defer src="/panel.js"></script>
</head>
<body>
<main>
<header>
  <p class="project">Depot Educator Lab</p>
  <h1>Durable Job Lab</h1>
  <p class="lede">Save a checkpoint, stop its Worker, and resume the job through another replica.</p>
</header>
<div class="workbench">
<section aria-labelledby="job-title" class="job">
  <div class="section-head">
    <h2 id="job-title">Job checkpoints</h2>
    <output id="status" role="status">Connecting</output>
  </div>
  <form id="job-form">
    <label for="job-id">Job ID</label>
    <div class="controls">
      <input id="job-id" name="job" pattern="[a-z0-9\\-]{1,64}" maxlength="64" required value="release-check">
      <button type="submit">Open job</button>
    </div>
  </form>
  <ol id="steps" aria-label="Saved job progress">
    <li data-step="intake"><span>Receive job</span><small>Waiting</small></li>
    <li data-step="build"><span>Save build checkpoint</span><small>Waiting</small></li>
    <li data-step="inspect"><span>Inspect artifact</span><small>Waiting</small></li>
    <li data-step="complete"><span>Complete job</span><small>Waiting</small></li>
  </ol>
  <button id="advance" type="button" disabled>Save next checkpoint</button>
  <p class="result" id="result" role="status"></p>
</section>
<aside aria-labelledby="route-title">
  <h2 id="route-title">Request path</h2>
  <dl>
    <dt>Replica endpoint</dt><dd><code id="endpoint"></code></dd>
    <dt>State owner</dt><dd>One Durable Object per job ID</dd>
    <dt>Storage</dt><dd>SQLite checkpoints shared through the cluster bucket</dd>
  </dl>
  <p>Open the same job through the other replica. Stop the first Worker at the terminal and watch the connection recover here.</p>
</aside>
</div>
</main>
</body>
</html>`;

export const css = `
:root { color-scheme: light; font: 16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif; color: #142024; background: #edf2ef; }
* { box-sizing: border-box; }
body { margin: 0; }
main { width: min(66rem, calc(100% - 2rem)); margin: 0 auto; padding: clamp(1.25rem,5vw,4rem) 0; }
header { margin-bottom: 2rem; }
.project { color: #3e5149; font-size: .9rem; font-weight: 650; margin: 0 0 .25rem; }
h1,h2,p { margin: 0; }
h1 { font-size: clamp(2.75rem,7vw,5rem); line-height: 1.05; letter-spacing: -.04em; }
h2 { font-size: 1.25rem; line-height: 1.25; }
.lede { color: #42544b; margin-top: .8rem; max-width: 45rem; }
.workbench { display: grid; grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr); align-items: start; gap: 1rem; }
.job,aside { border: 1px solid #c5d4cb; border-radius: .85rem; padding: clamp(1rem,3vw,1.8rem); }
.job { background: #fff; }
aside { background: #dfe9e3; }
aside p { color: #34483d; font-size: .93rem; }
.section-head,.controls,li { display: flex; align-items: center; gap: .7rem; }
.section-head,li { justify-content: space-between; }
output { border-radius: .35rem; padding: .15rem .5rem; color: #125441; background: #d8f1e8; font-size: .82rem; font-weight: 700; text-align: right; }
output[data-error] { color: #793219; background: #fbe9db; }
form { margin-top: 1.35rem; }
label,dt { color: #42544b; font-size: .84rem; font-weight: 700; }
.controls { margin: .28rem 0 0; }
button,input { font: inherit; min-height: 2.65rem; border: 1px solid #809488; border-radius: .45rem; }
input { width: 100%; min-width: 0; padding: .35rem .65rem; color: inherit; background: #fff; }
button { cursor: pointer; color: #fff; background: #163e32; padding: .3rem .8rem; white-space: nowrap; }
button:hover { background: #245a48; }
button:disabled { cursor: default; color: #476356; background: #ebf1ed; border-color: #c5d4cb; }
button:focus-visible,input:focus-visible { outline: 3px solid #177d63; outline-offset: 2px; }
ol { list-style: none; padding: 0; margin: 1.5rem 0; border-top: 1px solid #dce6e0; }
li { min-height: 3rem; border-bottom: 1px solid #dce6e0; padding: .35rem .2rem; }
li span { font-weight: 600; }
li small { color: #4d6056; min-width: 5rem; text-align: right; }
li[data-saved] small { color: #12674d; font-weight: 700; }
dl { margin: 1rem 0; }
dd { margin: 0 0 .85rem; font-size: .93rem; }
code { overflow-wrap: anywhere; }
.result { margin-top: .65rem; color: #34483d; min-height: 1.6em; }
::selection { background: #b8e9d6; color: #0c3426; }
@media (max-width: 660px) { .workbench { grid-template-columns: 1fr; } }
`;

export const script = `
const form = document.querySelector("#job-form");
const input = document.querySelector("#job-id");
const status = document.querySelector("#status");
const advance = document.querySelector("#advance");
const result = document.querySelector("#result");
const steps = Array.from(document.querySelectorAll("#steps li"));
const jobPattern = /^[a-z0-9-]{1,64}$/;
const initialJob = new URL(location.href).searchParams.get("job");
let job = jobPattern.test(initialJob || "") ? initialJob : "release-check";
let saved = [];
let busy = false;
let connected = false;
let pendingStep;
input.value = job;
document.querySelector("#endpoint").textContent = location.host;

function render() {
  status.textContent = connected ? "Connected" : "Waiting for storage";
  status.toggleAttribute("data-error", !connected);
  for (const row of steps) {
    const checkpoint = saved.find(({ step }) => step === row.dataset.step);
    row.toggleAttribute("data-saved", Boolean(checkpoint));
    row.querySelector("small").textContent = checkpoint ? "Saved " + checkpoint.sequence : "Waiting";
  }
  advance.disabled = !connected || busy || saved.length === steps.length;
  advance.textContent = saved.length === steps.length ? "Job complete" : "Save next checkpoint";
}

async function update(step) {
  if (busy) return;
  busy = true;
  render();
  try {
    const path = "/api/jobs/" + job + (step ? "/steps/" + step : "");
    const reply = await fetch(path, { method: step ? "POST" : "GET", signal: AbortSignal.timeout(2500) });
    const data = await reply.json();
    if (!reply.ok && reply.status !== 409) throw new Error("Worker unavailable");
    saved = data.saved;
    connected = true;
    if (pendingStep) {
      const checkpoint = saved.find(({ step: id }) => id === pendingStep);
      result.textContent = checkpoint ? "Checkpoint " + checkpoint.sequence + " saved." :
        "Checkpoint was not saved. Try again.";
      pendingStep = undefined;
    }
    if (step) {
      result.textContent = reply.ok ? "Checkpoint " + data.checkpoint.sequence + " saved." :
        "The job moved forward in another window.";
    }
  } catch {
    connected = false;
    if (step) {
      pendingStep = step;
      result.textContent = "Confirmation unavailable. Reconnecting to check the saved state.";
    }
  } finally {
    busy = false;
    render();
  }
}

advance.addEventListener("click", () => update(steps[saved.length].dataset.step));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!jobPattern.test(input.value)) return;
  const url = new URL(location.href);
  url.searchParams.set("job", input.value);
  location.assign(url);
});
update();
setInterval(() => update(), 650);
`;
