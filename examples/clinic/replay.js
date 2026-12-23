"use strict";
// Silent, captioned reconstruction of the local replay in README.md.
const frames = [
  ["01   One small change", "app.rb    ✎", "One line of Ruby changed. The list of gems stayed the same."],
  ["02   Before", "COPY . .\nRUN bundle install", "Docker copied the whole directory first. Bundler ran again."],
  ["03   After", "COPY Gemfile Gemfile.lock ./\nRUN bundle install\nCOPY app.rb ./", "Move the app copy below the install. This time Docker reused the gems."],
  ["04   Try to break it", "Gemfile.lock    ✎", "Now change a dependency. Which line sees the edit first? Try the lockfile case."],
];
const panel = el("replay");
const advance = el("advance");
const transcript = el("transcript");
let frame = 0;
let timer;
for (const [title, , caption] of frames) {
  const line = document.createElement("p");
  line.textContent = title + " · " + caption;
  transcript.append(line);
}
function show(index) {
  frame = index;
  const [title, code, caption] = frames[index];
  el("beat").textContent = title;
  el("copy").textContent = code;
  el("caption").textContent = caption;
  el("prior").disabled = index === 0;
  el("next").disabled = index === frames.length - 1;
}
function pause() {
  clearInterval(timer);
  timer = null;
  advance.textContent = frame === frames.length - 1 ? "Replay" : "Play";
}
advance.onclick = () => {
  if (timer) return pause();
  if (frame === frames.length - 1) show(0);
  advance.textContent = "Pause";
  timer = setInterval(() => {
    show(frame + 1);
    if (frame === frames.length - 1) pause();
  }, 5500);
};
el("prior").onclick = () => { show(frame - 1); pause(); };
el("next").onclick = () => { show(frame + 1); pause(); };
panel.ontoggle = () => { if (!panel.open) pause(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
show(0);
