let cleanup = []; // timers and recorders to stop when leaving a page
const SKILLS = [
  ["listening", "Listening", LISTENING, "Hear a recording, then answer"],
  ["reading", "Reading", READING, "Read a passage, then answer"],
  ["writing", "Writing", WRITING, "Timed tasks with a word count"],
  ["speaking", "Speaking", SPEAKING, "Record yourself and listen back"],
];
const PAGES = { "": home, connectors: connectorsPage, pet: petPage, level: levelPage, review, words: wordsPage, word: wordPage, set: setPage, games, play, practice, listening, reading, writing, speaking, progress: progressPage, apply };
const TAB = { level: "", review: "words", word: "words", set: "words", connectors: "words", play: "games", listening: "practice", reading: "practice", writing: "practice", speaking: "practice" };
function route() {
  cleanup.forEach(f => f());
  cleanup = [];
  stopVoice();
  if (leaveBox.open) leaveBox.close(""); // the back button can leave the page behind it
  if (getBox.open) getBox.close();
  document.getElementById("notice").hidden = true;
  toast("");
  let [page = "", ...args] = location.hash.replace(/^#\/?/, "").split("/");
  if (!Object.hasOwn(PAGES, page)) page = "";
  document.querySelectorAll("nav a").forEach(a => {
    if (a.getAttribute("href") === `#/${TAB[page] ?? page}`) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  paintSky(page === "pet" ? "" : TAB[page] ?? page);
  PAGES[page](...args);
  $$(".deck .ico, .trail a .ico").slice(0, 8).forEach((i, n) => setTimeout(() => wiggle(i), 250 + n * 90)); // a small wave across the page when it opens
  window.scrollTo(0, 0);
  if (!app.contains(document.activeElement)) app.focus({ preventScroll: true });
}

/* ---------- the view behind every page ----------
   One landscape, fixed to the window. Each section changes its colours and what floats in its sky. */
const FLOATS = {
  "": `<path d="M8 34Q20 18 30 32Q40 18 52 34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  words: ["A", "b", "C", "d", "E"].map(l => label(30, 46, l, 50, "#fff")),
  games: `<path d="M30 46L24 54H36ZM30 46Q10 34 10 22a20 18 0 0 1 40 0Q50 34 30 46Z" fill="#fff"/>`,
  practice: `<path d="M8 40H52L44 52H16ZM30 40V8L50 34H30" fill="#fff"/>`,
  progress: `<path d="M30 6l7 16 17 2-13 12 4 17-15-9-15 9 4-17L6 24l17-2z" fill="#fff"/>`,
  apply: `<path d="M4 30L56 8L42 52L28 38ZM28 38L56 8" fill="#fff" stroke="#b9b4e6" stroke-width="2" stroke-linejoin="round"/>`,
};
const backdrop = document.getElementById("backdrop");
{
  const hill = (base, height, rate, n) => `<path class="h${n}" d="M0 300${Array.from({ length: 51 }, (_, i) => `L${i * 24} ${(base - height * Math.sin(i * rate + n * 2)).toFixed(1)}`).join("")}V300Z"/>`;
  const cloud = `<svg viewBox="0 0 120 50"><path d="M22 46a16 16 0 0 1 2-32a24 24 0 0 1 45-4a18 18 0 0 1 29 12a12.500 12.500 0 0 1 0 24z" fill="#fff"/></svg>`;
  backdrop.innerHTML = `<i class="sun"></i>${[0, 1, 2].map(n => `<i class="cloud k${n}">${cloud}</i>`).join("")}<div class="floats"></div><svg class="hills" viewBox="0 0 1200 300" preserveAspectRatio="none">${hill(90, 46, 0.2, 1)}${hill(165, 34, 0.28, 2)}${hill(235, 22, 0.16, 3)}</svg>`;
}
function paintSky(theme) {
  const hour = new Date().getHours();
  document.body.dataset.time = hour < 5 || hour >= 20 ? "night" : hour >= 17 ? "evening" : "day"; // the same hours as the pet's sky
  if (document.body.dataset.theme === theme) return;
  document.body.dataset.theme = theme;
  const art = FLOATS[theme];
  backdrop.querySelector(".floats").innerHTML = [0, 1, 2, 3, 4].map(n => `<svg class="f${n}" viewBox="0 0 60 60">${Array.isArray(art) ? art[n] : art}</svg>`).join("");
  document.querySelector("meta[name=theme-color]").content = getComputedStyle(document.body).getPropertyValue("--sky1").trim(); // the phone's status bar
}

/* ---------- scenery: one quiet landscape for each place ---------- */
// sky, far hills, middle hills, near hills, sun, trees
const SCENES = [
  ["#CDE9F8", "#D9D2F3", "#B7B5E8", "#8E92D6", "#FFC857", "#5A60B0"],
  ["#FFEBCB", "#FBCB9A", "#F2A06E", "#D9714F", "#FFFAEB", "#A63F28"],
  ["#DDF3FA", "#B5DDF0", "#7FC1E3", "#4A9CCB", "#FFD98A", "#256D96"],
  ["#FCE4EF", "#EDBBD6", "#CF8DB9", "#A3608F", "#FFD98A", "#74406A"],
  ["#E3E6FA", "#C8CDF0", "#A2A9DC", "#737CBD", "#FFFFFF", "#4A5194"],
  ["#DCEBFA", "#D5DDF3", "#B9C6E8", "#8FA1D3", "#FFE08A", "#5A6BB0"],
  ["#D3F0F0", "#FFDDB8", "#8FD0D6", "#4FA3B5", "#FFC857", "#2F7F92"],
  ["#FFDCC9", "#FFB8A0", "#E88A8A", "#A8648F", "#FFE9A8", "#74406A"],
  ["#D6ECFB", "#C3D3F7", "#9DB4EA", "#6F8AD0", "#FFD98A", "#4A5FA6"],
  ["#FFE0D1", "#F9BFA8", "#D98F9B", "#8E5C8C", "#FFF3C9", "#5F3B68"],
];
function scene(i, place, colours = SCENES[i % SCENES.length]) {
  const [sky, far, mid, near, sun, leaf] = colours, shift = i * 1.9;
  const hill = (base, height, rate, colour) => {
    const points = Array.from({ length: 46 }, (_, n) => `L${n * 20} ${(base - height * (0.5 + 0.5 * Math.sin(n * rate + shift + base))).toFixed(1)}`).join("");
    return `<path fill="${colour}" d="M0 200${points}V200Z"/>`;
  };
  const tree = n => {
    const x = 560 + ((n * 71 + i * 40) % 300), y = 190 - (n % 3) * 6, h = 34 + (n * 13 + i * 7) % 18;
    return `<path d="M${x} ${y}v-${h}" stroke="${INK}" stroke-width="3"/><ellipse cx="${x}" cy="${y - h}" rx="${h / 3}" ry="${h / 1.8}" fill="${leaf}"/>`;
  };
  return `<svg class="scene" viewBox="0 0 900 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="${sky}" d="M0 0h900v200H0z"/><circle cx="${660 + (i * 60) % 180}" cy="46" r="22" fill="${sun}"/>${hill(120, 70, 0.19, far)}${hill(150, 50, 0.27, mid)}${hill(184, 26, 0.13, near)}${Array.from({ length: i === 1 ? 7 : 3 }, (_, n) => tree(n)).join("")}${place === "p" ? `<g transform="translate(-130 0)"><path d="M585 190l50 -13M585 177l50 13" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path class="fire" d="M610 180q-30 -14 -11 -42l11 10l8 -24q29 28 8 56z" fill="${SUN}"/></g>` : ""}${place === "c" || place === "d" ? `<path d="M330 200Q600 60 870 200" fill="none" stroke="#FFFFFF" stroke-width="13"/><path d="M330 168H870M420 168v-5M480 168v-27M540 168v-37M600 168v-40M660 168v-37M720 168v-27M780 168v-5" fill="none" stroke="#FFFFFF" stroke-width="6"/>` : ""}</svg>`;
}

/* ---------- the trail ---------- */
// Carry on in the place you played last, then anywhere that still has an open level.
const nextLevel = () => {
  const open = TRAIL.filter((l, n) => isOpen(state.stars, n) && !state.stars[l.id]);
  return open.find(l => l.set === state.place) || open[0];
};
function ring(value, max) {
  const part = Math.min(1, value / max);
  return `<svg class="ring" viewBox="0 0 80 80" role="img" aria-label="${value} of ${max} points today"><circle cx="40" cy="40" r="33"/>${part ? `<circle cx="40" cy="40" r="33" class="part" pathLength="100" stroke-dasharray="${part * 100} 100"/>` : ""}<text x="40" y="47" text-anchor="middle">${part === 1 ? "Done" : value}</text></svg>`;
}

// What grows or floats beside the path in each place, on a 40 by 40 grid.
const SIDE = {
  0: `<path d="M20 38V18M20 30q-9 0 -9 -8q9 0 9 8M20 26q9 0 9 -8q-9 0 -9 8" fill="#7FD0B0"/><circle cx="20" cy="13" r="7" fill="${RED}"/><circle cx="20" cy="13" r="2.500" fill="${SUN}"/>`,
  1: `<path d="M20 38V20"/><path d="M20 3L33 28H7Z" fill="#C2522F"/>`,
  2: `<path d="M6 27H34L29 35H11ZM20 27V6L32 22H20" fill="#fff"/><path d="M2 38q4.500 -4 9 0t9 0t9 0t9 0"/>`,
  3: `<path d="M4 36L12 20L20 26L27 12L37 36Z" fill="#CF8DB9"/>`,
  4: `<path d="M3 36L18 8L37 36Z" fill="#A2A9DC"/><path d="M12 19L18 8L25 18L20 16L16 20Z" fill="#fff"/>`,
  5: `<path d="M4 37L20 10L36 37Z" fill="#B9C6E8"/><path d="M20 10V2l9 3l-9 3" fill="${RED}"/>`,
  6: `<path d="M14 37L17 12H25L28 37ZM15.500 24H26.500M13 12H29" fill="#fff"/><path d="M16 12V5H26V12Z" fill="${SUN}"/>`,
  c: `<path d="M6 27H34L29 35H11ZM20 27V6L32 22H20" fill="${SUN}"/><path d="M2 38q4.500 -4 9 0t9 0t9 0t9 0"/>`,
  d: `<path d="M10 30a7 7 0 0 1 1 -14a10 10 0 0 1 19 1a6.500 6.500 0 0 1 0 13Z" fill="#fff"/>`,
  p: `<path d="M3 35L20 7L37 35ZM20 7V35M20 18L13 35" fill="${SUN}"/>`,
};

let shown = null; // the place picked by hand; otherwise the one with your next level
function trailMap(place) {
  const s = PLACE_LIST.indexOf(place), next = TRAIL.find((l, n) => l.set === place.key && isOpen(state.stars, n) && !state.stars[l.id]);
  const levels = TRAIL.filter(l => l.set === place.key), got = levels.reduce((n, l) => n + (state.stars[l.id] || 0), 0);
  const x = k => 50 + Math.sin(k * 1.05 + s) * 26, y = k => 56 + k * 104, height = y(levels.length - 1) + 64;
  const road = levels.map((_, k) => k ? `C${x(k - 1)} ${y(k) - 52} ${x(k)} ${y(k) - 52} ${x(k)} ${y(k)}` : `M${x(0)} ${y(0)}`).join("");
  const stop = (l, k) => {
    const n = state.stars[l.id] || 0, open = isOpen(state.stars, TRAIL.indexOf(l));
    const inner = `<span class="stone">${icon(LOOK[l.kind][0])}${open ? "" : `<i class="shut">${icon("lock")}</i>`}</span><span class="label"><b>${l.name}</b><span>${l.about}</span>${n ? starRow(n) : open ? "" : `<span class="sr">Locked</span>`}</span>`;
    return `<li class="${LOOK[l.kind][1]} ${l === next ? "here" : n ? "done" : open ? "" : "locked"} ${x(k) > 50 ? "flip" : ""}" style="left:${x(k)}%;top:${y(k)}px">${open ? `<a href="#/level/${l.id}">${inner}</a>` : `<button type="button" data-locked="${place.levels[k - 1].name}">${inner}</button>`}</li>`;
  };
  return `<section class="place" id="place-${place.key}" tabindex="-1" style="--land:${SCENES[s % SCENES.length][1]}"><header>${scene(s, place.key)}<div><h2>${place.name}</h2><p>${place.about}. ${got} of ${levels.length * 3} stars.</p></div></header>
    <ol class="trail" style="height:${height}px"><svg viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true"><path d="${road}"/></svg>${levels.slice(1).map((_, k) => `<li class="side" aria-hidden="true" style="${k % 2 ? "left" : "right"}:${4 + k * 7 % 5}%;top:${y(k) + 34}px"><svg viewBox="0 0 40 40">${SIDE[place.key] || SIDE[place.key % 5]}</svg></li>`).join("")}${levels.map(stop).join("")}</ol></section>`;
}

function home() {
  const next = nextLevel(), days = streak(state.days), due = dueNow().length, left = state.goal - todayXp();
  const place = PLACE_LIST.find(p => p.key === (shown ?? next?.set)) || PLACE_LIST[0];
  const line = !state.xp ? "I am still in my egg. Finish one level and I will hatch!" : !days ? "Welcome back. Everything is where you left it." : left <= 0 ? "Today's goal is done. Anything more is a bonus." : `${left} points to today's goal.`;
  app.innerHTML = `${hero(line)}
    <a class="petbar" href="#/pet"><b>${escapeText(petName())}</b>${growth()}<em>${icon("brush")}${state.pet.name ? "Dress up" : "Name and dress"}</em></a>
    <section class="today">${ring(todayXp(), state.goal)}
      <div><h1>${!state.xp ? "Your trail from B2 to C1" : next ? `Next: ${next.name}` : "You finished the trail"}</h1><p class="chips"><span>${icon("flame")}${plural(days, "day")} in a row</span><span>${icon("star")}${plural(starCount(), "star")}</span><span>${icon("words")}${plural(Object.keys(state.words).length + Object.keys(state.links).length, "word")} met</span></p></div>
      <div class="actions">${next ? `<a class="btn" href="#/level/${next.id}">${icon("play")}${state.xp ? "Continue" : "Take the first step"}</a>` : ""}${due ? `<a class="btn quiet" href="#/review" aria-label="Review ${plural(due, "word")}, connectors and phrases included">${icon("again")}Review ${due}</a>` : ""}</div></section>
    <h2 class="sr">Places</h2><div class="strip" role="group" aria-label="Choose a place">${PLACE_LIST.map((p, s) => {
      const got = p.levels.reduce((n, _, k) => n + (state.stars[`${p.key}.${k}`] || 0), 0);
      return `<button type="button" data-place="${p.key}" aria-pressed="${p === place}">${scene(s, p.key)}<b>${p.name}</b><span>${p.about.split(",")[0]}</span><progress max="${p.levels.length * 3}" value="${got}" aria-label="${got} of ${p.levels.length * 3} stars"></progress></button>`;
    }).join("")}</div>
    <div id="map">${trailMap(place)}</div>
    <p class="more"><a class="btn quiet" href="#/words/my">${icon("plus")}Add a word you met today</a></p>
    ${ONLINE && !INSTALLED.matches ? `<section class="install"><h2>${icon("phone")}Use it without internet</h2><p>Put Wordtrail on your phone or computer. It then opens like any other app, even on a plane.</p><button type="button" class="btn" data-get>${icon("down")}Download</button></section>` : ""}`;
  const strip = $(".strip"), centre = b => strip.scrollTo({ left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: calm.matches ? "auto" : "smooth" });
  $$("[data-place]").forEach(b => { b.onclick = () => {
    const to = PLACE_LIST.find(p => String(p.key) === b.dataset.place);
    shown = to.key;
    $$("[data-place]").forEach(x => x.setAttribute("aria-pressed", x === b));
    $("#map").innerHTML = trailMap(to);
    centre(b);
  }; });
  centre($("[data-place][aria-pressed=true]"));
  wakePet();
}

function levelPage(id) {
  const n = TRAIL.findIndex(l => l.id === id), level = TRAIL[n];
  if (!level || !isOpen(state.stars, n)) { location.replace("#/"); return; }
  shown = null;
  const words = SETS[level.set]?.words;
  const go = queue => lesson({ title: level.name, queue, level, again: route, exam: level.last });
  ({
    meet: () => go(meeting(level.k === 0 ? words.slice(0, 5) : words.slice(5), ALL)),
    match: () => matchGame(words, level, route),
    listening: () => listening(level.set % LISTENING.length, level),
    letters: () => go(mixed(words, ["letters"], ALL)),
    order: () => go(mixed(shuffle(words).slice(0, 6), ["order"], ALL)),
    reading: () => reading(level.set % READING.length, level),
    choice: () => go(mixed(words, ["use", "like", "sound"], ALL)),
    exam: () => go(mixed(words, ["use", "hear", "meaning", "picture", "gap"], ALL)),
    links: () => go(linkLesson(level.words)),
    gaps: () => go(gapRound(level.set)),
    fix: () => go(shuffle(fixItems(level.set))),
    halves: () => halvesGame(level, route),
    rewrite: () => go(shuffle(rewriteItems(level.set))),
    linkTest: () => go(shuffle(linkTest(level.set))),
    talk: () => go(talkLesson(level.words)),
    missing: () => go(shuffle(phraseItems("missing"))),
    situation: () => go(shuffle(phraseItems("situation"))),
    talkBuild: () => go(take(phraseItems("build"), 7)),
    talkListen: () => go(take(phraseItems("phrase"), 8)),
    talkTest: () => go(shuffle(talkTest())),
  })[level.kind]();
}
function review() {
  const due = shuffle(dueNow()).slice(0, 10);
  if (!due.length) { location.replace("#/words"); return; }
  lesson({ title: "Review", queue: due.map(x => x.job ? reviewLink(x, step(x)) : question(pick(reviewKinds(step(x))), x, ALL)), home: "words", again: route });
}

/* ---------- words ---------- */
const dots = w => `<span class="dots" role="img" aria-label="${STEPS[step(w)]}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= step(w) ? "on" : ""}"></i>`).join("")}</span>`;
const GUIDES = [
  ["c", "Connectors 1", "What each one does, what must come after it, and the mistake to avoid."],
  ["d", "Connectors 2", "What each one does, what must come after it, and the mistake to avoid."],
  ["p", "Things to say", "Phrases for the speaking test and for essays, and the moment to use each one."],
];
const wordRow = w => `<li><button type="button" class="say round" data-say="${w.word}" aria-label="Hear ${w.word}">${ICON}</button><a href="${wordLink(w)}"><b>${w.word}</b></a><span>${w.meaning}</span>${dots(w)}</li>`;
const linkRow = c => `<li><button type="button" class="say round" data-say="${c.word}" aria-label="Hear ${c.word}">${ICON}</button><b>${c.word}</b><span>${c.job}</span>${dots(c)}</li>`;
function wordsPage(chosen) {
  const due = dueNow().length, lists = [["my", "My words"], ...SETS.map((s, i) => [String(i), s.name]), ...GUIDES];
  const [key, name] = lists.find(l => l[0] === chosen) || lists.find(l => l[0] === String(state.place)) || lists[1], set = SETS[key];
  const list = key === "my" ? myWords() : set ? `<ul class="rows words">${set.words.map(wordRow).join("")}</ul>` : `<ul class="rows words ${key === "p" ? "phrases" : ""}">${LINKS.filter(c => courseOf(c) === key).map(linkRow).join("")}</ul>`;
  app.innerHTML = `<h1>Your words</h1>
    <div class="due">${due ? `<p><b>${due} ready to review.</b> Each one comes back after 1 day, then 3, 7, 14 and 30, and the questions get harder as you get stronger.</p><a class="btn" href="#/review">${icon("again")}Review now</a>` : `<p><b>Nothing to review right now.</b> Words come back here after 1 day, then 3, 7 and 14, because longer gaps make memory last.</p>`}</div>
    <label class="find">${icon("find")}<span class="sr">Find a word</span><input id="find" placeholder="Find a word or a meaning" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
    <p class="pick slide">${lists.map(([k, t]) => `<a href="#/words/${k}" ${k === key ? 'aria-current="true"' : ""}>${t}</a>`).join("")}</p>
    <div id="list">${list}${key === "my" ? "" : `<a class="btn quiet" href="#/${set ? `set/${key}` : `connectors/${key}`}">${icon(set ? "cards" : "book")}${set ? "Open the cards" : "Open the guide"}</a>`}</div>`;
  const openPart = $(".pick [aria-current]"); // on a phone the chosen one can be out of sight
  $(".pick").scrollLeft = openPart.offsetLeft - ($(".pick").clientWidth - openPart.offsetWidth) / 2;
  if (key === "my") wakeMyWords();
  $("#find").oninput = e => {
    const q = norm(e.target.value), has = (...texts) => texts.some(t => norm(t).includes(q));
    const found = [...[...ALL, ...state.mine].filter(w => has(w.word, w.meaning, w.like || "", ...(FAMILY[w.word] || []).map(f => f[0]))).map(wordRow), ...LINKS.filter(c => has(c.word, c.job)).map(linkRow)];
    $(".pick").hidden = !!q;
    if (!q) { wordsPage(key); $("#find").focus(); return; }
    $("#list").innerHTML = found.length ? `<ul class="rows words">${found.join("")}</ul>` : `<p class="due">No word here matches that. Try a shorter piece of it.</p>`;
  };
}

/* Words the learner adds: they join the reviews like all the others. */
const myWords = () => `${state.mine.length ? `<ul class="rows words">${state.mine.map(wordRow).join("")}</ul><button type="button" class="btn quiet" id="drill">${icon("play")}Practise my words</button>` : `<p class="due"><span><b>Your own list starts here.</b> Add words from films, books or your teacher. They come back for review like the others.</span></p>`}
  <form class="own" autocomplete="off"><h2>${icon("plus")}Add a word</h2>
    <label>Word<input name="word" maxlength="40" autocapitalize="off" spellcheck="false" placeholder="thorough"></label>
    <p class="fine"><a id="lookup" target="_blank" rel="noopener" href="https://dictionary.cambridge.org/dictionary/english/">${icon("outside")}Look it up in the Cambridge Dictionary</a></p>
    <label>Meaning<input name="meaning" maxlength="160" placeholder="complete, with every detail checked"></label>
    <label>Your sentence with the word<input name="example" maxlength="200" placeholder="The doctor gave me a thorough check."></label>
    <button class="btn">${icon("plus")}Add it</button><p role="status"></p><p class="fine">The voice of your phone or computer says these words, so it can sound different from the recorded ones.</p></form>`;
function wakeMyWords() {
  const form = $(".own"), at = name => form.elements[name];
  if ($("#drill")) $("#drill").onclick = () => lesson({ title: "My words", queue: mixed(shuffle(state.mine).sort((a, b) => step(a) - step(b)).slice(0, 8), ["meaning", "hear", "gap", "recall", "sound"], ALL), home: "words/my", again: () => { route(); $("#drill")?.click(); } });
  at("word").oninput = () => { $("#lookup").href = `https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(at("word").value.trim().toLowerCase().replace(/\s+/g, "-"))}`; };
  form.onsubmit = e => {
    e.preventDefault();
    const own = ownWord(at("word").value, at("meaning").value, at("example").value, everything().map(x => x.word.toLowerCase()));
    if (typeof own === "string") { $("[role=status]", form).textContent = own; return; }
    state.mine.push(own);
    state.words[own.word] = { step: 0, due: dayKey(new Date()) };
    if (!save()) { $("[role=status]", form).textContent = "This browser could not save the word."; return; }
    wordsPage("my"); toast(`“${own.word}” is in your words.`); say(own.word);
    $(".own [name=word]").focus({ preventScroll: true });
  };
}
function wordPage(name) {
  let word = "";
  try { word = decodeURIComponent(name); } catch { /* a broken link */ }
  const w = [...ALL, ...state.mine].find(x => x.word === word);
  if (!w) { location.replace("#/words"); return; }
  const kept = memory(w), today = dayKey(new Date()), home = w.mine ? "words/my" : `words/${SETS.findIndex(s => s.words.includes(w))}`;
  const when = !kept ? "You have not practised it yet." : kept.due <= today ? "Ready to review now." : `Next review: ${new Date(`${kept.due}T12:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}.`;
  app.innerHTML = `<a class="back" href="#/${home}">${icon("back")}Back to your words</a><h1 class="sr">${w.word}</h1><div class="one">${card(w, true)}
    <div><section class="ask"><h2>${icon("mic")}Say it yourself</h2><div class="aloud-panel"></div></section>
    <section class="ask"><h2>${icon("brain")}${STEPS[step(w)]}</h2><p>${dots(w)}</p><p class="plain">${when}</p>${w.mine ? `<button type="button" class="btn quiet" id="remove">${icon("close")}Remove this word</button>` : ""}</section></div></div>`;
  sayPanel($(".aloud-panel"), w);
  if (w.mine) $("#remove").onclick = () => {
    if (!confirm(`Remove “${w.word}” from your words?`)) return;
    state.mine = state.mine.filter(x => x !== w); delete state.words[w.word]; save(); location.hash = "#/words/my";
  };
}
function connectorsPage(chosen) {
  const [key, name, about] = GUIDES.find(g => g[0] === chosen) || GUIDES[0];
  app.innerHTML = `<a class="back" href="#/words">${icon("back")}Back to your words</a><h1>${name}</h1><p>${about}</p><div class="cards">${LINKS.filter(c => courseOf(c) === key).map(guideCard).join("")}</div>`;
}
function setPage(i) {
  const s = SETS[i] || SETS[0];
  app.innerHTML = `<a class="back" href="#/words">${icon("back")}Back to your words</a><h1>${s.name}</h1><div class="cards">${s.words.map(w => card(w, true)).join("")}</div>`;
}

/* ---------- games ---------- */
// Big picture tiles: [link, look, name, about, note]
const deck = list => `<ul class="deck">${list.map(([href, [ic, tint], name, about, note]) => `<li><a class="${tint}" href="${href}"><span class="badge">${icon(ic)}</span><b>${name}</b><span>${about}</span>${note ? `<em>${note}</em>` : ""}</a></li>`).join("")}</ul>`;
const GAMES = {
  match: ["Pairs", "Join words and meanings against the clock", () => state.best.match && `Best ${clock(state.best.match)}`],
  memory: ["Memory", "Find each picture and its word", () => state.best.memory && `Best ${state.best.memory} turns`],
  quick: ["Quick answers", "As many choices as you can in one minute", () => state.best.quick && `Best ${state.best.quick}`],
  quiz: ["Mixed quiz", "Multiple choice, gaps, pictures and spelling"],
  spell: ["Spelling", "Write words you hear or remember"],
  family: ["Word family", "Noun, verb, adjective or adverb?"],
  say: ["Say it", "Hear a word, record it, compare"],
  letters: ["Letters", "Build the word from its letters"],
  order: ["Sentences", "Put a sentence in order"],
  dictation: ["Dictation", "Write exactly what you hear"],
};
const LINK_GAMES = {
  gaps: ["Fill the gaps", "Choose, write, or listen and write", gapRound],
  fix: ["Spot the mistake", "Find the one correct sentence", () => take(fixItems(), 8)],
  rewrite: ["Say it another way", "Change the connector, keep the meaning", () => shuffle(rewriteItems())],
  build: ["Build the sentence", "Put the words in order", () => take(gapItems("build"), 6)],
  halves: ["Two halves", "Join the sentence halves against the clock"],
  linkTest: ["Connectors test", "15 mixed questions, different each time", () => shuffle(linkTest())],
};
const TALK_GAMES = {
  situation: ["What would you say?", "Choose the phrase for the moment", () => take(phraseItems("situation"), 8)],
  missing: ["The lost word", "Write the word that is missing", () => take(phraseItems("missing"), 8)],
  talkListen: ["Listen closely", "Write the phrase you hear", () => take(phraseItems("phrase"), 6)],
};
function games(chosen = "all") {
  const group = chosen === "c" || chosen === "p" ? chosen : "";
  const tiles = (list, best = () => "") => deck(Object.entries(list).map(([id, [name, about]]) => [`#/play/${id}`, LOOK[id], name, about, best(id)]));
  app.innerHTML = `<h1>Games</h1>
    <p class="tabs">${[["", "words", "Words"], ["c", "link", "Connectors"], ["p", "talk", "Phrases"]].map(([k, ic, t]) => `<a href="#/games${k && `/${k}`}" ${k === group ? 'aria-current="true"' : ""}>${icon(ic)}${t}</a>`).join("")}</p>
    ${group === "c" ? `<p>Short rounds with both connector courses.</p>${tiles(LINK_GAMES, id => id === "halves" && state.best.halves && `Best ${clock(state.best.halves)}`)}`
      : group === "p" ? `<p>Things to say in the speaking test and in essays.</p>${tiles(TALK_GAMES)}`
      : `<p class="pick slide">${[["all", "All words"], ...SETS.map((s, i) => [String(i), s.name])].map(([v, t]) => `<a href="#/games/${v}" ${v === chosen ? 'aria-current="true"' : ""}>${t}</a>`).join("")}</p>${deck(Object.entries(GAMES).map(([id, [name, about, best]]) => [`#/play/${id}/${chosen}`, LOOK[id], name, about, best?.()]))}`}`;
}
function play(game, chosen = "all") {
  const extra = { ...LINK_GAMES, ...TALK_GAMES };
  if (Object.hasOwn(extra, game)) {
    const [title, , make] = extra[game];
    if (make) lesson({ title, queue: make(), exam: game === "linkTest", home: Object.hasOwn(LINK_GAMES, game) ? "games/c" : "games/p", again: route }); else halvesGame(null, route);
    return;
  }
  if (!Object.hasOwn(GAMES, game)) { location.replace("#/games"); return; }
  const words = SETS[chosen]?.words || ALL;
  const quiz = (kinds, n, from = words) => lesson({ title: GAMES[game][0], queue: mixed(shuffle(from).sort((a, b) => step(a) - step(b)).slice(0, n), kinds, ALL), again: route }); // weakest words first
  ({
    match: () => matchGame(words, null, route),
    memory: () => memoryGame(words, route),
    quick: () => quickGame(words, route),
    quiz: () => quiz(["use", "like", "hear", "picture", "gap", "sound", "meaning"], 10),
    spell: () => quiz(["hear", "recall"], 10),
    family: () => quiz(["family"], 8, words.filter(w => FAMILY[w.word])),
    say: () => sayGame(words, route),
    letters: () => quiz(["letters"], 10),
    order: () => quiz(["order"], 6),
    dictation: () => quiz(["dictation"], 6),
  })[game]();
}

/* ---------- practice and progress ---------- */
const doneIn = (id, list) => list.filter((_, i) => state.done[`${id}-${i}`] !== undefined).length;
function practice() {
  app.innerHTML = `<h1>Test practice</h1><p>The four parts of IELTS. Listening and reading are also on your trail.</p>
    ${deck(SKILLS.map(([id, name, list, about]) => [`#/${id}`, LOOK[id], name, about, `<progress max="${list.length}" value="${doneIn(id, list)}" aria-hidden="true"></progress>${doneIn(id, list)} of ${list.length} done`]))}`;
}
const GROUPS = [
  ["Not met yet", w => !memory(w)],
  ["Learning", w => memory(w) && step(w) < 3],
  ["Strong", w => step(w) === 3 || step(w) === 4],
  ["Mastered", w => step(w) === 5],
];
function progressPage() {
  const today = new Date(), stars = starCount();
  const monday = addDays(today, -28 - (today.getDay() + 6) % 7); // four weeks back, starting on a Monday
  const dates = Array.from({ length: 35 }, (_, i) => addDays(monday, i)).filter(d => d <= today);
  const score = (id, list) => {
    const tried = list.map((x, i) => [state.done[`${id}-${i}`], x.questions.length]).filter(([n]) => n !== undefined);
    return tried.length ? `Best scores: ${tried.map(t => t.join(" of ")).join(", ")}` : "Not tried yet";
  };
  app.innerHTML = `<h1>Your progress</h1>
    <a class="petbar" href="#/pet"><b>${escapeText(petName())}</b>${growth()}<em>${icon("paw")}Visit</em></a>
    <section class="today">${ring(todayXp(), state.goal)}<div><h2>${todayXp()} of ${state.goal} points today</h2><p class="chips"><span>${icon("flame")}${plural(streak(state.days), "day")} in a row</span><span>${icon("star")}${stars} of ${TRAIL.length * 3} stars</span><span>${icon("sprout")}${plural(state.xp, "point")}</span></p></div>
      <p class="tabs goals" role="group" aria-label="Daily goal">${[[40, "Light"], [80, "Steady"], [150, "Strong"]].map(([g, t]) => `<button type="button" data-goal="${g}" aria-pressed="${state.goal === g}">${t}<span>${g} a day</span></button>`).join("")}</p></section>
    <section><h2>${icon("words")}Words, connectors and phrases</h2><ul class="groups">${GROUPS.map(([name, test], i) => { const list = everything().filter(test); return `<li><strong>${list.length}</strong><b>${name}</b>${i && list.length ? `<span>${list.map(w => w.word).join(", ")}</span>` : ""}</li>`; }).join("")}</ul></section>
    <section><h2>${icon("calendar")}Days you practised</h2><div class="calendar">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => `<span>${d}</span>`).join("")}${dates.map(d => {
      const xp = state.days[dayKey(d)] || 0;
      return `<i class="${xp >= state.goal ? "full" : xp ? "some" : ""} ${dayKey(d) === dayKey(today) ? "now" : ""}" role="img" aria-label="${d.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}: ${xp} points">${d.getDate()}</i>`;
    }).join("")}</div>
      <p>A light day means you practised. A dark day means you reached your goal. You can miss one day a week and keep your streak.</p></section>
    <section><h2>${icon("practice")}Test practice</h2><ul class="rows">${SKILLS.map(([id, name, list]) => `<li><a href="#/${id}"><b>${icon(LOOK[id][0])}${name}</b><span>${list[0].questions ? score(id, list) : `${doneIn(id, list)} of ${list.length} finished`}</span></a></li>`).join("")}</ul></section>
    <section><h2>${icon("medal")}Badges</h2><ul class="badges">${BADGES.map(([name, how, , ic]) => `<li class="${state.badges[name] ? "got" : ""}"><span class="badge">${icon(ic)}</span><div><b>${name}</b><span>${how}${state.badges[name] ? ". Earned" : ""}</span></div></li>`).join("")}</ul></section>
    <section><h2>${icon("heart")}Keep your progress safe</h2><p>Everything you do is saved only on this device. Save a copy sometimes, or use it to move to another phone or computer.</p>
      <div class="actions"><button type="button" class="btn" id="copy">${icon("down")}Save a copy</button><button type="button" class="btn quiet" id="bring">${icon("up")}Open a copy</button><input type="file" id="file" accept=".json,application/json" hidden></div><p role="status" id="copied"></p></section>`;
  $("#copy").onclick = saveCopy;
  $("#bring").onclick = () => $("#file").click();
  $("#file").onchange = async e => {
    const file = e.target.files[0], copy = file && file.size < 5e6 ? readCopy(await file.text()) : null;
    e.target.value = "";
    if (!copy) { $("#copied").textContent = "This file is not a Wordtrail copy. Nothing changed."; return; }
    if (!confirm(`This copy has ${plural(copy.xp, "point")} and ${plural(Object.keys(copy.words).length, "word")}. It replaces the progress on this device (${plural(state.xp, "point")}). Continue?`)) return;
    Object.assign(state, copy);
    const kept = save();
    progressPage(); showSounds();
    toast(kept ? "Your progress is back." : "This browser could not save it.");
  };
  $$("[data-goal]").forEach(b => { b.onclick = () => { state.goal = +b.dataset.goal; save(); progressPage(); $(`[data-goal="${state.goal}"]`).focus(); }; });
}

// On a phone the share sheet can send the copy anywhere; on a computer it is downloaded.
async function saveCopy() {
  const file = new File([JSON.stringify(state)], `wordtrail-${dayKey(new Date())}.json`, { type: "application/json" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; } // otherwise download it
  }
  const a = document.createElement("a"), url = URL.createObjectURL(file);
  a.href = url; a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  toast(`Saved as ${file.name}. Keep it somewhere safe, like your email or cloud storage.`, 6000);
}

/* ---------- download: put the app on the device, and show when it is ready to use without internet ---------- */
const ONLINE = location.protocol !== "file:" && "serviceWorker" in navigator; // a copy opened from a folder is on the device already
const INSTALLED = matchMedia("(display-mode: standalone)"), getBox = document.getElementById("download"), getBtn = document.getElementById("get");
const APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
let installer, stored = { saved: 0, total: 0 }, asking;
const ready = () => stored.total > 0 && stored.saved === stored.total;
const saveVoices = () => navigator.serviceWorker.ready.then(r => r.active.postMessage("voices"));
function showStored() {
  getBtn.hidden = !ONLINE || (INSTALLED.matches && (!stored.total || ready())); // an installed app that is complete needs no button
  if (!getBox.open) return;
  const text = ready() ? "Ready. Wordtrail works without internet on this device." : navigator.onLine ? "Saving the voices. Keep this open until the bar is full." : "No internet right now. Connect once to finish saving.";
  if ($("#saving", getBox).textContent !== text) $("#saving", getBox).textContent = text;
  $("progress", getBox).max = stored.total || 1; $("progress", getBox).value = stored.saved;
  $(".count", getBox).textContent = stored.total ? `${stored.saved} of ${stored.total}` : "";
  getBox.classList.toggle("ready", ready());
}
function openDownload() {
  const how = INSTALLED.matches ? "" : installer ? `<p>It gets its own icon, and your progress stays.</p><div class="actions"><button type="button" class="btn" id="install">${icon("down")}Install the app</button></div>`
    : APPLE ? `<ol><li>Tap ${icon("up")}<b>Share</b> in your browser.</li><li>Tap <b>Add to Home Screen</b>.</li><li>Open Wordtrail from its new icon, with internet the first time.</li></ol>${state.xp ? `<p class="keep"><b>Keep your ${plural(state.xp, "point")}.</b> On iPhone and iPad the new app starts empty. Save a copy now, then open it in the new app, at the end of the Progress page.</p><div class="actions"><button type="button" class="btn quiet" id="take">${icon("down")}Save a copy</button></div>` : ""}`
    : /Android/.test(navigator.userAgent) ? `<ol><li>Open this page in <b>Chrome</b>.</li><li>Tap the three dots at the top.</li><li>Tap <b>Add to Home screen</b>, then <b>Install</b>.</li></ol>`
    : `<p>In Chrome or Edge, click the install icon at the end of the address bar. In another browser, bookmark this page: it opens without internet too.</p>`;
  getBox.innerHTML = `<h2 id="download-title">Use it without internet</h2><p id="saving" role="status"></p><p class="store"><progress aria-label="Voices saved"></progress><span class="count"></span></p>${how}<form method="dialog"><button class="btn quiet">Close</button></form>`;
  if (!getBox.open) getBox.showModal();
  showStored();
  saveVoices();
  clearInterval(asking);
  asking = setInterval(() => { if (!ready()) saveVoices(); showStored(); }, 4000); // phones stop long downloads, so ask again until it is complete
  if ($("#install", getBox)) $("#install", getBox).onclick = () => { installer.prompt(); installer = null; getBox.close(); }; // the browser allows one question
  if ($("#take", getBox)) $("#take", getBox).onclick = () => { getBox.close(); saveCopy(); };
}
getBox.onclose = () => clearInterval(asking);
getBtn.innerHTML = `${icon("down")}<span>Download</span>`;
getBtn.title = "Download, to use it without internet";
document.addEventListener("click", e => { if (e.target.closest("#get, [data-get]")) openDownload(); });
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); installer = e; if (getBox.open) openDownload(); });
window.addEventListener("appinstalled", () => { installer = null; toast("Wordtrail is installed. Look for its icon on your device.", 6000); });
if (ONLINE) navigator.serviceWorker.onmessage = ({ data }) => {
  const before = stored.total && !ready();
  stored = data;
  showStored();
  if (!ready()) return;
  if (before && !getBox.open) toast("Everything is saved. Wordtrail now works without internet.", 5000);
  // the letters were loaded before the app could save them, so ask for them once more
  for (const { name } of performance.getEntriesByType("resource")) if (/fonts\.(googleapis|gstatic)\.com/.test(name)) fetch(name, { credentials: "omit" }).catch(() => {});
};
showStored();

window.addEventListener("hashchange", route);
