let cleanup = []; // timers and recorders to stop when leaving a page
const SKILLS = [
  ["listening", "Listening", LISTENING, "Hear a recording, then answer"],
  ["reading", "Reading", READING, "Read a passage, then answer"],
  ["writing", "Writing", WRITING, "Timed tasks with a word count"],
  ["speaking", "Speaking", SPEAKING, "Record yourself and listen back"],
];
const PAGES = { "": home, connectors: connectorsPage, pet: petPage, level: levelPage, review, words: wordsPage, set: setPage, games, play, practice, listening, reading, writing, speaking, progress: progressPage, apply };
const TAB = { level: "", review: "words", set: "words", connectors: "words", play: "games", listening: "practice", reading: "practice", writing: "practice", speaking: "practice" };
function route() {
  cleanup.forEach(f => f());
  cleanup = [];
  stopVoice();
  if (leaveBox.open) leaveBox.close(""); // the back button can leave the page behind it
  document.getElementById("notice").hidden = true;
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
  const next = nextLevel(), days = streak(state.days), due = dueWords().length, left = state.goal - todayXp();
  const place = PLACE_LIST.find(p => p.key === (shown ?? next?.set)) || PLACE_LIST[0];
  const line = !state.xp ? "I am still in my egg. Finish one level and I will hatch!" : !days ? "Welcome back. Everything is where you left it." : left <= 0 ? "Today's goal is done. Anything more is a bonus." : `${left} points to today's goal.`;
  app.innerHTML = `${hero(line)}
    <a class="petbar" href="#/pet"><b>${escapeText(petName())}</b>${growth()}<em>${icon("brush")}${state.pet.name ? "Dress up" : "Name and dress"}</em></a>
    <section class="today">${ring(todayXp(), state.goal)}
      <div><h1>${!state.xp ? "Your trail from B2 to C1" : next ? `Next: ${next.name}` : "You finished the trail"}</h1><p class="chips"><span>${icon("flame")}${plural(days, "day")} in a row</span><span>${icon("star")}${plural(starCount(), "star")}</span><span>${icon("words")}${plural(Object.keys(state.words).length, "word")} met</span></p></div>
      <div class="actions">${next ? `<a class="btn" href="#/level/${next.id}">${icon("play")}${state.xp ? "Continue" : "Take the first step"}</a>` : ""}${due ? `<a class="btn quiet" href="#/review" aria-label="Review ${plural(due, "word")}">${icon("again")}Review ${due}</a>` : ""}</div></section>
    <h2 class="sr">Places</h2><div class="strip" role="group" aria-label="Choose a place">${PLACE_LIST.map((p, s) => {
      const got = p.levels.reduce((n, _, k) => n + (state.stars[`${p.key}.${k}`] || 0), 0);
      return `<button type="button" data-place="${p.key}" aria-pressed="${p === place}">${scene(s, p.key)}<b>${p.name}</b><span>${p.about.split(",")[0]}</span><progress max="${p.levels.length * 3}" value="${got}" aria-label="${got} of ${p.levels.length * 3} stars"></progress></button>`;
    }).join("")}</div>
    <div id="map">${trailMap(place)}</div>
    <p class="more">Your next set of words opens ${PLACES[SETS.length % PLACES.length].toLowerCase()}.</p>
    ${location.protocol === "https:" && !matchMedia("(display-mode: standalone)").matches ? `<section class="install"><h2>${icon("phone")}Keep it on your phone</h2><p><b>iPhone:</b> in Safari, tap Share, then Add to Home Screen.<br><b>Android:</b> in Chrome, tap the three dots, then Add to Home screen.</p><p>It then opens like any other app, works without internet, and keeps your progress safe. Progress stays on this device.</p></section>` : ""}`;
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
  const due = shuffle(dueWords()).slice(0, 10);
  if (!due.length) { location.replace("#/words"); return; }
  lesson({ title: "Review", queue: mixed(due, ["use", "meaning", "hear", "picture", "sound"], ALL), home: "words", again: route });
}

/* ---------- words ---------- */
const dots = w => `<span class="dots" role="img" aria-label="${STEPS[step(w)]}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= step(w) ? "on" : ""}"></i>`).join("")}</span>`;
const GUIDES = [
  ["c", "Connectors 1", "What each one does, what must come after it, and the mistake to avoid."],
  ["d", "Connectors 2", "What each one does, what must come after it, and the mistake to avoid."],
  ["p", "Things to say", "Phrases for the speaking test and for essays, and the moment to use each one."],
];
const wordRow = w => `<li><button type="button" class="say round" data-say="${w.word}" aria-label="Hear ${w.word}">${ICON}</button><b>${w.word}</b><span>${w.meaning}</span>${dots(w)}</li>`;
const linkRow = c => `<li><button type="button" class="say round" data-say="${c.word}" aria-label="Hear ${c.word}">${ICON}</button><b>${c.word}</b><span>${c.job}</span></li>`;
function wordsPage(chosen) {
  const due = dueWords().length, lists = [...SETS.map((s, i) => [String(i), s.name]), ...GUIDES];
  const [key, name] = lists.find(l => l[0] === chosen) || lists.find(l => l[0] === String(state.place)) || lists[0], set = SETS[key];
  const list = set ? `<ul class="rows words">${set.words.map(wordRow).join("")}</ul>` : `<ul class="rows words ${key === "p" ? "phrases" : ""}">${LINKS.filter(c => courseOf(c) === key).map(linkRow).join("")}</ul>`;
  app.innerHTML = `<h1>Your words</h1>
    <div class="due">${due ? `<p><b>${plural(due, "word")} to review.</b> Remember a word again after 1 day, then 3, 7 and 14, and it stays.</p><a class="btn" href="#/review">${icon("again")}Review now</a>` : `<p><b>Nothing to review right now.</b> Words come back here after 1 day, then 3, 7 and 14, because longer gaps make memory last.</p>`}</div>
    <label class="find">${icon("find")}<span class="sr">Find a word</span><input id="find" placeholder="Find a word or a meaning" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
    <p class="pick slide">${lists.map(([k, t]) => `<a href="#/words/${k}" ${k === key ? 'aria-current="true"' : ""}>${t}</a>`).join("")}</p>
    <div id="list">${list}<a class="btn quiet" href="#/${set ? `set/${key}` : `connectors/${key}`}">${icon(set ? "cards" : "book")}${set ? "Open the cards" : "Open the guide"}</a></div>`;
  $("#find").oninput = e => {
    const q = norm(e.target.value), has = (...texts) => texts.some(t => norm(t).includes(q));
    const found = [...ALL.filter(w => has(w.word, w.meaning, w.like)).map(wordRow), ...LINKS.filter(c => has(c.word, c.job)).map(linkRow)];
    $(".pick").hidden = !!q;
    $("#list").innerHTML = !q ? list : found.length ? `<ul class="rows words">${found.join("")}</ul>` : `<p class="due">No word here matches that. Try a shorter piece of it.</p>`;
  };
}
function connectorsPage(chosen) {
  const [key, name, about] = GUIDES.find(g => g[0] === chosen) || GUIDES[0];
  app.innerHTML = `<a class="back" href="#/words">${icon("back")}Back to your words</a><h1>${name}</h1><p>${about}</p><div class="cards">${LINKS.filter(c => courseOf(c) === key).map(guideCard).join("")}</div>`;
}
function setPage(i) {
  const s = SETS[i] || SETS[0];
  app.innerHTML = `<a class="back" href="#/words">${icon("back")}Back to your words</a><h1>${s.name}</h1><div class="cards">${s.words.map(card).join("")}</div>`;
}

/* ---------- games ---------- */
// Big picture tiles: [link, look, name, about, note]
const deck = list => `<ul class="deck">${list.map(([href, [ic, tint], name, about, note]) => `<li><a class="${tint}" href="${href}"><span class="badge">${icon(ic)}</span><b>${name}</b><span>${about}</span>${note ? `<em>${note}</em>` : ""}</a></li>`).join("")}</ul>`;
const GAMES = {
  match: ["Pairs", "Join words and meanings against the clock", () => state.best.match && `Best ${clock(state.best.match)}`],
  memory: ["Memory", "Find each picture and its word", () => state.best.memory && `Best ${state.best.memory} turns`],
  quick: ["Quick answers", "As many choices as you can in one minute", () => state.best.quick && `Best ${state.best.quick}`],
  quiz: ["Mixed quiz", "Multiple choice, gaps, pictures and spelling"],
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
      : `<p class="pick slide">${[["all", "All words"], ...SETS.map((s, i) => [String(i), s.name])].map(([v, t]) => `<a href="#/games/${v}" ${v === chosen ? 'aria-current="true"' : ""}>${t}</a>`).join("")}</p>${deck(Object.entries(GAMES).map(([id, [name, about, best]]) => [`#/play/${id}/${chosen}`, LOOK[id], name, about, best?.()]))}<p>The mixed quiz, letters, sentences and dictation also make your words stronger.</p>`}`;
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
  const quiz = (kinds, n) => lesson({ title: GAMES[game][0], queue: mixed(shuffle(words).sort((a, b) => step(a) - step(b)).slice(0, n), kinds, ALL), again: route }); // weakest words first
  ({
    match: () => matchGame(words, null, route),
    memory: () => memoryGame(words, route),
    quick: () => quickGame(words, route),
    quiz: () => quiz(["use", "like", "hear", "picture", "gap", "sound", "meaning"], 10),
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
  ["Not met yet", w => !state.words[w.word]],
  ["Learning", w => state.words[w.word] && step(w) < 3],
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
    <section><h2>${icon("words")}Words</h2><ul class="groups">${GROUPS.map(([name, test], i) => { const list = ALL.filter(test); return `<li><strong>${list.length}</strong><b>${name}</b>${i && list.length ? `<span>${list.map(w => w.word).join(", ")}</span>` : ""}</li>`; }).join("")}</ul></section>
    <section><h2>${icon("calendar")}Days you practised</h2><div class="calendar">${["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(d => `<span>${d}</span>`).join("")}${dates.map(d => {
      const xp = state.days[dayKey(d)] || 0;
      return `<i class="${xp >= state.goal ? "full" : xp ? "some" : ""} ${dayKey(d) === dayKey(today) ? "now" : ""}" role="img" aria-label="${d.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}: ${xp} points">${d.getDate()}</i>`;
    }).join("")}</div>
      <p>A light day means you practised. A dark day means you reached your goal. You can miss one day a week and keep your streak.</p></section>
    <section><h2>${icon("practice")}Test practice</h2><ul class="rows">${SKILLS.map(([id, name, list]) => `<li><a href="#/${id}"><b>${icon(LOOK[id][0])}${name}</b><span>${list[0].questions ? score(id, list) : `${doneIn(id, list)} of ${list.length} finished`}</span></a></li>`).join("")}</ul></section>
    <section><h2>${icon("medal")}Badges</h2><ul class="badges">${BADGES.map(([name, how, , ic]) => `<li class="${state.badges[name] ? "got" : ""}"><span class="badge">${icon(ic)}</span><div><b>${name}</b><span>${how}${state.badges[name] ? ". Earned" : ""}</span></div></li>`).join("")}</ul></section>`;
  $$("[data-goal]").forEach(b => { b.onclick = () => { state.goal = +b.dataset.goal; save(); progressPage(); $(`[data-goal="${state.goal}"]`).focus(); }; });
}

window.addEventListener("hashchange", route);
