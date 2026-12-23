"use strict";
const el = (id) => document.getElementById(id);
const key = "maestro:build-clinic:1";
const titles = {
  source: "App edit",
  lock: "Lockfile edit",
  worker: "Worker hosting",
  unknown: "Private runner",
};
for (const [value, label] of Object.entries(titles))
  el("case").add(new Option(label, value));
const blank = () => ({
  revision: clinic.revision,
  edition: 2,
  lesson: "source",
  answers: {},
  drafts: {},
  events: [],
});
let state = blank(),
  digest,
  selection = 0,
  saving = false;
function parse(raw) {
  const v = JSON.parse(raw);
  if (
    v.revision !== clinic.revision ||
    (v.edition !== undefined && v.edition !== 2) ||
    !Object.hasOwn(titles, v.lesson) ||
    typeof v.lesson !== "string" ||
    !Array.isArray(v.events) ||
    v.events.length > 100 ||
    !v.answers
  )
    throw Error();
  const next = blank();
  next.lesson = v.lesson;
  for (const key of ["answers", "drafts"]) {
    const notes = key === "drafts" && !Object.hasOwn(v, key) ? {} : v[key];
    if (!notes || typeof notes !== "object" || Array.isArray(notes)) throw Error();
    for (const [k, a] of Object.entries(notes)) {
      if (!Object.hasOwn(titles, k) || typeof a !== "string" || a.length > 600)
        throw Error();
      next[key][k] = a;
    }
  }
  for (const e of v.events) {
    if (
      !Object.hasOwn(titles, e.lesson) ||
      typeof e.lesson !== "string" ||
      !["hint", "explain", "pack", "proposal", "result"].includes(e.step) ||
      typeof e.note !== "string" ||
      e.note.length > 600 ||
      (e.prediction !== undefined &&
        (typeof e.prediction !== "string" || e.prediction.length > 600)) ||
      !Number.isFinite(e.ms)
    )
      throw Error();
    next.events.push({
      lesson: e.lesson,
      step: e.step,
      note: e.note,
      ...(e.step === "result" && e.prediction !== undefined
        ? { prediction: e.prediction } : {}),
      ms: e.ms,
      cost: 0,
    });
  }
  return next;
}
function persist() {
  if (!saving) return;
  try {
    localStorage.setItem(key, JSON.stringify(state));
    el("saveState").textContent =
      "Saved in this browser. Changes save as you go.";
  } catch {
    saving = false;
    el("saveState").textContent =
      "Storage unavailable. Download this session to keep it.";
  }
}
function eventLog(step, note, ms = 0) {
  closeCard();
  const prediction = step === "result" ? { prediction: el("prediction").value } : {};
  state.events.push({ lesson: state.lesson, step, note, ms, cost: 0, ...prediction });
  if (state.events.length > 100) state.events.shift();
  historyList();
  persist();
}
function historyList() {
  el("history").replaceChildren(
    ...state.events.map((e) => {
      const li = document.createElement("li");
      li.textContent =
        titles[e.lesson] +
        " · " +
        e.step +
        " · " +
        (e.prediction ? "Predicted “" + e.prediction + "” · " : "") +
        e.note +
        " (" +
        e.ms +
        " ms, $0 provider fees)";
      return li;
    }),
  );
}
const direct = el("reply").cloneNode(true);
function render() {
  closeCard();
  selection++;
  digest = undefined;
  el("file").value = "";
  el("match").textContent = "";
  el("case").value = state.lesson;
  el("question").textContent = clinic.cases[state.lesson].question;
  el("prediction").value = state.answers[state.lesson] || "";
  el("correction").value = state.drafts[state.lesson] || "";
  if (el("correction").value) el("work").open = true;
  el("notice").textContent = "";
  el("links").replaceChildren();
  el("reply").replaceWith(direct.cloneNode(true));
  el("replay").open = false;
  el("replay").hidden = state.lesson !== "source";
  el("inspect").hidden = state.lesson !== "source";
  const code = {
    source:
      "COPY . .\nRUN bundle install\nRUN bundle exec ruby app.rb > /status.json",
    lock: "COPY Gemfile Gemfile.lock ./\nRUN bundle install\nCOPY app.rb ./",
  };
  el("lines").textContent = code[state.lesson] || "Source → CI checks → Worker";
  if (!code[state.lesson])
    el("reply").textContent =
      "Trace the build and hosting steps in docs/COMPOSER_BUILD_COMPARISON.md. Mark anything the evidence cannot tell you.";
  historyList();
}
el("case").onchange = (e) => {
  state.lesson = e.target.value;
  render();
  persist();
};
el("prediction").oninput = (e) => {
  state.answers[state.lesson] = e.target.value;
  persist();
};
el("save").onclick = () => {
  saving = true;
  persist();
};
el("forget").onclick = () => {
  try {
    localStorage.removeItem(key);
  } catch {
    el("saveState").textContent =
      "Cannot clear browser storage. Check site settings.";
    return;
  }
  saving = false;
  state = blank();
  render();
  el("saveState").textContent = "Session cleared. Saving is off.";
  el("notice").textContent = "";
};
el("file").onchange = async (e) => {
  const token = ++selection,
    file = e.target.files[0];
  digest = undefined;
  el("links").replaceChildren();
  el("reply").textContent = "Check the selected file before requesting a patch.";
  el("match").textContent = "Checking…";
  try {
    if (!file || file.size > 65536) throw Error();
    const bytes = await crypto.subtle.digest(
      "SHA-256",
      await file.arrayBuffer(),
    );
    if (token !== selection) return;
    digest = Array.from(new Uint8Array(bytes), (x) =>
      x.toString(16).padStart(2, "0"),
    ).join("");
    el("match").textContent = {
      before: "Starter matched.",
      after: "Repair matched.",
      unknown: "Unknown file. No automatic changes.",
    }[clinic.review({ step: "proposal", lesson: "source", digest }).scope];
  } catch {
    if (token === selection)
      el("match").textContent =
        "Could not check the file. Choose a local Dockerfile under 64 KiB.";
  }
};
for (const b of document.querySelectorAll("[data-step]"))
  b.onclick = () => {
    const start = performance.now(),
      step = b.dataset.step;
    const r = clinic.review({ lesson: state.lesson, step, digest });
    el("reply").textContent =
      step === "pack" ? JSON.stringify(r, null, 2) : r.text;
    el("links").replaceChildren(
      ...r.sources.map((url) => {
        const a = document.createElement("a");
        a.href = url;
        a.textContent = url
          .split("/")
          .filter(Boolean)
          .at(-1)
          .replace("#L5", " · line 5");
        a.target = "_blank";
        a.rel = "noreferrer";
        const p = document.createElement("p");
        p.append(a);
        return p;
      }),
    );
    eventLog(step, r.text, Math.round(performance.now() - start));
  };
el("correction").oninput = (e) => {
  closeCard();
  state.drafts[state.lesson] = e.target.value;
  el("notice").textContent = "";
  persist();
};
el("resultLink").onclick = (event) => {
  event.preventDefault();
  el("work").open = true;
  el("correction").focus();
};
el("record").onclick = () => {
  const note = el("correction").value.trim();
  if (!note) return;
  delete state.drafts[state.lesson];
  eventLog("result", note);
  el("correction").value = "";
  el("notice").textContent = "Recorded in this session.";
};
function closeCard() {
  el("review").hidden = true;
  el("card").textContent = "";
  el("prompt").textContent = "";
}
function previewCard(help) {
  closeCard();
  const lesson = state.lesson;
  const note = el("correction").value.trim();
  if (!note) {
    el("prompt").textContent = "Write a note above before making a card.";
    el("correction").focus();
    return;
  }
  const c = clinic.cases[lesson];
  const steps = state.events.filter(e => e.lesson === lesson && e.step !== "result");
  el("card").textContent = [
    help ? "Help request" : "Self-reported result",
    c.question,
    "Fixture revision " + clinic.revision,
    "Check: " + c.check,
    "Help in recent history: " + (steps.map(e => e.step).join(", ") || "none recorded"),
    "Source: " + c.sources[0],
    "",
    note,
  ].join("\n");
  el("review").hidden = false;
  el("prompt").textContent = "Check your note before sharing the file.";
}
el("help").onclick = () => previewCard(true);
el("proof").onclick = () => previewCard(false);
el("dismiss").onclick = closeCard;
el("download").onclick = () => {
  if (el("review").hidden) return;
  download(el("card").textContent, "clinic-card.txt", "text/plain");
};
el("export").onclick = () => download(JSON.stringify(state), "maestro-clinic.json", "application/json");
function download(contents, name, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([contents], { type }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
el("open").onchange = async (e) => {
  const file = e.target.files[0];
  e.target.value = "";
  try {
    if (!file || file.size > 850000) throw Error();
    const next = parse(await file.text());
    if (
      !confirm(
        "Replace the current session with this file? Your saved browser copy will stay unchanged until you save.",
      )
    )
      return;
    state = next;
    saving = false;
    render();
    el("notice").textContent = "Opened. Saving is off.";
    el("saveState").textContent = "Imported in this tab. Save to keep it here.";
  } catch {
    el("notice").textContent =
      "Cannot open that session. Keep your current answers and check the file version.";
  }
};
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    state = parse(raw);
    saving = true;
    el("saveState").textContent =
      "Session restored. Changes save in this browser.";
  }
} catch {
  el("saveState").textContent =
    "No readable browser copy. Download to keep your work.";
}
render();
