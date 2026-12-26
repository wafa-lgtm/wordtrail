const app = document.getElementById("app");
const $ = (sel, root = app) => root.querySelector(sel);
const $$ = (sel, root = app) => [...root.querySelectorAll(sel)];
const ALL = SETS.flatMap(s => s.words);
const BLANK = "<u>&emsp;&emsp;&emsp;</u>";
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const pick = list => list[Math.floor(Math.random() * list.length)];

/* ---------- saved progress (stays in this browser) ---------- */
const KEY = "stack-up"; // the app's first name, kept so that progress saved then is not lost
const state = { xp: 0, goal: 80, sounds: true, days: {}, words: {}, links: {}, mine: [], stars: {}, badges: {}, done: {}, best: {}, drafts: {}, pet: { kind: "fox", colour: 0, name: "", wear: "" } };
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY))); } catch { /* unreadable save: start fresh */ }
for (const [w, v] of Object.entries(state.words)) if (typeof v === "number") { // first version saved a plain number
  if (v) state.words[w] = { step: Math.min(v, 2), due: dayKey(new Date()) }; else delete state.words[w];
}
state.mine = state.mine.filter(w => !ALL.some(x => x.word === w.word)); // a later set may teach a word the learner had added
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; } };
const todayXp = () => state.days[dayKey(new Date())] || 0;
function earn(xp) {
  state.xp += xp;
  if (xp) state.days[dayKey(new Date())] = todayXp() + xp;
  save();
}
const STEPS = ["To learn", "Just met", "Growing", "Strong", "Very strong", "Mastered"];
const box = x => x.job ? state.links : state.words; // connectors and phrases have a job
const memory = x => Object.hasOwn(box(x), x.word) ? box(x)[x.word] : undefined;
const step = x => memory(x)?.step || 0;
const everything = () => [...ALL, ...state.mine, ...LINKS];
const dueNow = () => everything().filter(x => memory(x)?.due <= dayKey(new Date()));
function mark(w, right) { // returns true when it moved up
  const before = step(w);
  box(w)[w.word] = nextStep(memory(w), right);
  save();
  return step(w) > before;
}

/* ---------- voice: recorded files, the same on every device ---------- */
const player = new Audio();
let run = 0, endClip = () => {};
function stopVoice() { run++; player.pause(); window.speechSynthesis?.cancel(); endClip(false); }
const playClip = (src, rate) => new Promise(done => {
  endClip = done;
  player.onended = () => { document.getElementById("notice").hidden = true; done(true); };
  player.onerror = () => done(null); // the file is missing, or there is no internet yet
  player.src = src;
  player.playbackRate = rate;
  player.play().catch(e => done(e.name === "NotSupportedError" ? null : false)); // false: blocked until the first tap on the page
});
// Words the learner added have no recording, so the voice of the phone or computer says them. It also steps in when a file cannot load.
const RECORDED = new Set(allAudio().map(c => c.text));
let utterance; // kept here because some browsers drop a voice that nothing points to
const deviceVoice = (text, rate) => new Promise(done => {
  endClip = done;
  if (!window.speechSynthesis) return done(null);
  utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-GB"; utterance.rate = rate * 0.9;
  utterance.voice = speechSynthesis.getVoices().find(v => v.lang.replace("_", "-") === "en-GB") || null;
  utterance.onend = () => done(true); utterance.onerror = e => done(/canceled|interrupted|not-allowed/.test(e.error) ? false : null);
  speechSynthesis.speak(utterance);
});
// Plays [speaker, text] lines in order. Resolves true if it reached the end.
async function speakLines(lines, rate = 1) {
  stopVoice();
  const mine = run;
  for (const [who, text] of lines) {
    let ok = RECORDED.has(text) ? await playClip(audioFile(who, text), rate) : null;
    if (ok === null && mine === run) ok = await deviceVoice(text, rate);
    if (ok === null) { const box = document.getElementById("notice"); box.textContent = "This sound could not be loaded. Check your internet connection, then try again."; box.hidden = false; }
    if (!ok || mine !== run) return false;
    if (lines.length > 1) await new Promise(r => setTimeout(r, 350));
    if (mine !== run) return false;
  }
  return true;
}
const SLOW = 0.68, say = (text, rate) => speakLines([["A", text]], rate);
const ICON = `<svg class="voice" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18.5 6a9 9 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const sayBtn = (text, label, aria = label) => `<button type="button" class="say" data-say="${text}" aria-label="${aria}">${ICON}<span>${label}</span></button>`;
const slowBtn = text => `<button type="button" class="say" data-say="${text}" data-slow aria-label="Hear it slowly">${icon("snail")}<span>Slow</span></button>`;
document.addEventListener("click", e => {
  const b = e.target.closest("[data-say]");
  if (!b) return;
  const heard = say(b.dataset.say, "slow" in b.dataset ? SLOW : 1); // stops the sound before it, which also clears that button
  b.classList.add("speaking");
  heard.then(() => b.classList.remove("speaking"));
});

/* ---------- short messages ---------- */
const toastBox = document.getElementById("toast");
let toastTimer;
function toast(text, ms = 2800) {
  clearTimeout(toastTimer);
  toastBox.textContent = text;
  toastTimer = setTimeout(() => { toastBox.textContent = ""; }, ms);
}
document.addEventListener("click", e => { const b = e.target.closest("[data-locked]"); if (b) { toast(`Locked. Finish “${b.dataset.locked}” first.`); chime(294); } });
// Leaving in the middle of a lesson loses its answers, so ask first.
const leaveBox = document.getElementById("leave");
function askLeave(hash) {
  leaveBox.returnValue = "";
  leaveBox.onclose = () => { if (leaveBox.returnValue === "leave") location.hash = hash; };
  leaveBox.showModal();
}

/* ---------- icons that move ---------- */
const calm = matchMedia("(prefers-reduced-motion: reduce)");
function wiggle(svg) {
  if (svg.classList.contains("go")) return;
  svg.classList.add("go");
  setTimeout(() => svg.classList.remove("go"), 1000);
}
const iconsNear = e => { const box = e.target.closest?.("a, button:not(:disabled), h2, dt, li, .chips span, .ico"); return !box ? [] : box.matches(".ico") ? [box] : [...box.querySelectorAll(".ico")].slice(0, 3); };
for (const type of ["pointerover", "pointerdown"]) document.addEventListener(type, e => iconsNear(e).forEach(wiggle));
// A tapped tile opens a moment later, so that the movement can be seen.
document.addEventListener("click", e => {
  const a = e.target.closest(".deck a, .trail a");
  if (!a || calm.matches || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  setTimeout(() => { if (a.isConnected) location.hash = a.hash; }, 320);
});

/* ---------- soft sounds for right, wrong and finished ---------- */
let audioCtx;
function chime(...notes) {
  if (!state.sounds) return;
  audioCtx ||= new AudioContext();
  if (audioCtx.state !== "running") audioCtx.resume(); // phones pause it after a call or a locked screen
  notes.forEach((hz, i) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain(), t = audioCtx.currentTime + i * 0.11;
    o.type = "sine"; o.frequency.value = hz;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(g).connect(audioCtx.destination); o.start(t); o.stop(t + 0.5);
  });
}
const soundBtn = document.getElementById("sounds");
const showSounds = () => { soundBtn.innerHTML = `${icon(state.sounds ? "chimes" : "mute")}<span class="sr">Chimes</span>`; soundBtn.title = state.sounds ? "Chimes on" : "Chimes off"; soundBtn.setAttribute("aria-pressed", state.sounds); };
soundBtn.onclick = () => { state.sounds = !state.sounds; save(); showSounds(); chime(660); };
showSounds();

/* ---------- stars and the celebration page ---------- */
const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.5 1.2 6.4L12 17.3l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>`;
const starRow = (n, cls = "") => `<span class="stars ${cls}" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => `<i class="${i < n ? "on" : ""}">${STAR}</i>`).join("")}</span>`;
const PRAISE = {
  3: ["Congratulations, that was excellent", "Outstanding work", "Congratulations, nothing got past you"],
  2: ["Congratulations, well done", "Strong work", "You are getting there fast"],
  1: ["Congratulations, you finished it", "Good effort, level complete", "You kept going, and it counts"],
  0: ["Nearly there", "Not yet, but closer"],
};

/* r: { stars, fact, xp, grew (words that moved up), level (trail level or null), again } */
function celebrate(r) {
  stopVoice();
  const wasStage = petStage(state.xp), wasStars = starCount(), wasGoal = todayXp() >= state.goal, n = r.level ? TRAIL.indexOf(r.level) : -1, next = TRAIL[n + 1];
  if (r.level) state.place = r.level.set;
  if (r.level) state.stars[r.level.id] = Math.max(r.stars, state.stars[r.level.id] || 0);
  earn(r.xp);
  const days = streak(state.days), goalNow = !wasGoal && todayXp() >= state.goal;
  const badges = BADGES.filter(([name, , test]) => !state.badges[name] && test(state, days));
  badges.forEach(([name]) => { state.badges[name] = dayKey(new Date()); });
  save();
  const stage = petStage(state.xp), name = escapeText(petName()), opened = WEAR.filter(([, need]) => need > wasStars && need <= starCount());
  const petNews = stage > wasStage ? (wasStage ? `<b>${name} grew!</b> Come and look.` : `<b>Your egg hatched!</b> Give your ${state.pet.kind} a name.`) : opened.length ? `<b>New for ${name}:</b> ${opened.map(([id]) => id).join(" and ")}.` : "";
  const left = state.goal - todayXp(), placeDone = r.level?.last && r.stars > 0;
  const onward = r.level && r.stars && next ? `<a class="btn" id="next" href="#/level/${next.id}">Next: ${next.name}${icon("next")}</a>` : r.level && r.stars ? `<a class="btn" id="next" href="#/">${icon("trail")}See the whole trail</a>` : "";
  app.innerHTML = `<section class="finish">
    <div class="cheer ${r.stars ? "hop" : ""}">${petArt(undefined, undefined, r.stars ? "happy" : "kind")}</div>${starRow(r.stars, "big")}
    <h1>${placeDone ? `Congratulations, you crossed ${r.level.place.toLowerCase()}` : pick(PRAISE[r.stars])}</h1>
    <p class="lead">${r.fact}</p>
    ${r.stars === 0 ? `<p>${r.level?.last ? "You need 70% to pass." : "You need half of the answers to pass."} What you missed is fresh now, so a second try usually goes better.</p>` : ""}
    <dl class="tally"><div><dt>${icon("sprout")}Points</dt><dd>+${r.xp}</dd></div><div><dt>${icon("flame")}Streak</dt><dd>${plural(days, "day")}</dd></div><div><dt>${icon("practice")}Today</dt><dd>${todayXp()} of ${state.goal}</dd></div></dl>
    ${petNews ? `<p class="news">${petNews} <a href="#/pet">Visit ${stage > wasStage && !wasStage ? "your pet" : name}</a></p>` : ""}
    ${goalNow ? `<p class="news"><b>Daily goal reached.</b> You can stop here and feel good about it.</p>` : left > 0 ? `<p>${left} more points and today's goal is done.</p>` : ""}
    ${badges.length ? `<h2>${badges.length > 1 ? "New badges" : "New badge"}</h2><ul class="won">${badges.map(([name, how, , ic]) => `<li><span class="badge">${icon(ic)}</span><b>${name}</b><span>${how}</span></li>`).join("")}</ul>` : ""}
    ${r.grew?.length ? `<p>These words got stronger: ${r.grew.map(w => `<mark>${w.word}</mark>`).join(" ")}</p>` : ""}
    ${r.missed?.length ? `<p>Worth another look: ${r.missed.map(w => `<b>${w.word}</b>`).join(", ")}.</p>` : ""}
    <div class="actions">${onward}<button class="btn ${onward ? "quiet" : ""}" id="again">${icon("again")}${r.stars === 0 ? "Try again" : "Play again"}</button><a class="btn quiet" href="#/${r.level ? "" : r.home || "games"}">${icon(r.level ? "trail" : "games")}${r.level ? "Trail" : "Leave"}</a></div></section>`;
  $("#again").onclick = r.again;
  ($("#next") || $("#again")).focus({ preventScroll: true });
  window.scrollTo(0, 0);
  if (r.stars) { chime(523, 659, 784, 1047); leaves(); }
}

// A short fall of leaves. Skipped for people who ask their device for less motion.
function leaves() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = document.createElement("div");
  box.className = "leaves"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.9}s;--drift:${Math.random() * 160 - 80}px;--turn:${Math.random() * 720 - 360}deg" class="c${i % 4}"></i>`).join("");
  document.body.append(box);
  const t = setTimeout(() => box.remove(), 4200);
  cleanup.push(() => { clearTimeout(t); box.remove(); });
}
