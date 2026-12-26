const marked = w => w.example.replace(inText(w), "<mark>$&</mark>");
// One dot for each part of the word, and a big one for the part to say strongly.
function beatDots(ipa) {
  const parts = beats(ipa), strong = parts.indexOf(true) + 1;
  return parts.length < 2 ? "" : `<span class="beat" role="img" aria-label="${parts.length} parts, say part ${strong} strongly" title="Say the big one strongly">${parts.map(p => `<i class="${p ? "on" : ""}"></i>`).join("")}</span>`;
}
const wordLink = w => `#/word/${encodeURIComponent(w.word)}`;
const card = (w, full) => `<article class="card"><h3>${w.word}</h3>
  <p class="sound">${w.mine ? "Your own word" : `${w.pos} <span lang="en-fonipa">/${w.ipa}/</span>${beatDots(w.ipa)}`}</p>
  ${w.mine ? "" : picture(w.word)}
  <p class="meaning">${w.meaning}</p><p class="example">${marked(w)}</p>
  <div class="says">${sayBtn(w.word, "Word", `Hear the word ${w.word}`)}${slowBtn(w.word)}${sayBtn(w.example, "Example", `Hear the example for ${w.word}`)}</div>
  ${w.combos ? `<p class="combo">Often used as</p><div class="says">${w.combos.map(c => sayBtn(c, c)).join("")}</div>` : ""}
  ${full && FAMILY[w.word] ? `<p class="combo">Word family</p><div class="says">${FAMILY[w.word].map(([form, pos]) => sayBtn(form, `${form} <small>${pos.split(" ")[0]}</small>`, `Hear ${form}, ${pos}`)).join("")}</div>` : ""}</article>`;

/* ---------- lessons: one question at a time ----------
   Missed questions come back before the end, except in an exam. */
const replay = text => `<div class="replay">${sayBtn(text, "Play again")}${slowBtn(text)}</div>`;
const lettersIn = word => word.replace(/[^\p{L}]/gu, "").length;
const ASK = {
  recall: w => ["Write the word", `<p class="big">${w.meaning}</p><p>It starts with <b>${w.word[0]}</b> and has ${lettersIn(w.word)} letters.</p>`],
  family: (w, [form, pos, text]) => ["Write the right form of the word", `<p class="big">${text.replace(inText({ word: form }), BLANK)}</p><p>Use the ${pos} that comes from <b>${w.word}</b>.</p>`],
  picture: w => ["Which word fits the picture?", picture(w.word)],
  meaning: w => ["Which word has this meaning?", `<p class="big">${w.meaning}</p>`],
  gap: w => ["Complete the sentence", `<p class="big">${w.example.replace(inText(w), BLANK)}</p><p>Meaning: ${w.meaning}</p>`],
  use: w => ["Complete the sentence", `<p class="big">${w.use.replace(inText(w), BLANK)}</p><p>Meaning: ${w.meaning}</p>`],
  like: w => ["Which word is closest in meaning?", `<p class="big">${w.like}</p>`],
  sound: w => ["Listen. What does this word mean?", replay(w.word)],
  hear: w => ["Listen and spell the word", `${replay(w.word)}<p>Meaning: ${w.meaning}</p>`],
  letters: w => ["Build the word", `<p class="big">${w.meaning}</p>${sayBtn(w.word, "Hear a hint", "Hear the word")}`],
  order: w => ["Put the sentence in order", sayBtn(w.example, "Hear a hint", "Hear the sentence")],
  dictation: w => ["Listen and write the whole sentence", replay(w.example)],
};
const SENTENCE = ["order", "dictation"];
/* What one question shows and accepts. `first` is said when it appears, `then` after the answer, `exact` compares punctuation too. */
function view(q) {
  if (q.link) return LINK_ASK[q.kind](q);
  const { w, kind, form } = q, [prompt, body] = ASK[kind](w, form), whole = SENTENCE.includes(kind), answer = form ? form[0] : w.word, sentence = form ? form[2] : kind === "use" ? w.use : w.example;
  return {
    prompt, body, answers: [whole ? w.example : answer], long: kind === "sound",
    choices: q.options?.map(o => [o.word, kind === "sound" ? o.meaning : o.word]),
    parts: kind === "letters" ? [...w.word] : kind === "order" ? w.example.split(" ") : null, sep: kind === "letters" ? "" : " ",
    note: whole ? "" : `<p>${sentence.replace(inText({ word: answer }), "<mark>$&</mark>")}</p>${sayBtn(sentence, "Sentence", "Hear the sentence")}`,
    first: kind === "sound" || kind === "hear" ? w.word : kind === "dictation" ? w.example : "", then: whole ? "" : answer,
  };
}
/* What was typed next to the right answer, with the letters that differ marked (or the words, in a sentence).
   A completely different answer is shown as it is, because marking every letter teaches nothing. */
function correction(given, target) {
  const whole = target.includes(" "), cut = s => whole ? s.trim().split(/\s+/) : [...s.trim()], a = cut(given.slice(0, 300)), b = cut(target);
  const [keptA, keptB] = lineUp(...[a, b].map(list => list.map(x => whole ? plain(x) : x.toLowerCase())));
  const show = (list, kept, tag) => list.map((x, i) => kept[i] ? escapeText(x) : `<${tag}>${escapeText(x)}</${tag}>`).join(whole ? " " : "");
  const slips = Math.max(keptA.filter(k => !k).length, keptB.filter(k => !k).length);
  return slips > b.length / 2 ? { slips: Infinity, typed: escapeText(given), answer: target } : { slips, typed: show(a, keptA, "s"), answer: show(b, keptB, "u") };
}

function lesson({ title, queue, level = null, home: homePage, exam = false, again }) {
  const total = queue.length, graded = queue.filter(q => q.kind !== "teach").length, grew = new Set(), missed = new Set();
  let done = 0, first = 0, row = 0;
  queue = [...queue];
  const advance = () => queue.length ? ask() : finish();
  const frame = inside => {
    app.innerHTML = `<div class="lesson"><div class="lesson-top"><a class="back" href="#/${level ? "" : homePage || "games"}">${icon("close")}Leave</a><progress max="${total}" value="${done}" aria-label="${title}: ${done} of ${total} done"></progress><span class="buddy">${petArt()}</span></div>${inside}</div>`;
    $(".back").onclick = e => { if (done) { e.preventDefault(); askLeave(e.currentTarget.hash); } };
    window.scrollTo(0, 0);
  };
  const ask = () => {
    const q = queue[0], { w, link, kind } = q;
    if (kind === "teach") {
      frame(`<h1 class="small">${!link ? "A new word" : courseOf(link) === "p" ? "Something to say" : "A new connector"}</h1>${link ? guideCard(link) : card(w)}<div class="actions"><button class="btn" id="go">${icon("check")}Got it</button></div>`);
      $("#go").onclick = () => { queue.shift(); done++; advance(); };
      $("#go").focus({ preventScroll: true });
      say(link ? link.uses[0] : w.word);
      return;
    }
    const v = view(q), target = v.answers[0];
    frame(`<form class="question" autocomplete="off"><h1 class="small">${v.prompt}</h1>${v.body}
      ${v.choices ? `<div class="options ${v.long ? "long" : ""}">${v.choices.map(([value, text]) => `<button type="button" value="${value}">${text}</button>`).join("")}</div>`
        : v.parts ? `<div class="tiles ${kind}"></div>`
        : `<label>Your answer<input name="answer" spellcheck="false" autocapitalize="off" autocorrect="off" required></label>`}
      ${v.choices ? "" : `<div class="actions"><button class="btn" id="check">${icon("check")}Check</button><button type="button" class="btn quiet" id="skip">${icon("help")}I don't know</button></div>`}
      <div class="feedback" role="status"></div></form>`);
    const built = v.parts && tileBoard($(".tiles"), v.parts, v.sep);
    const answer = given => {
      const right = v.choices ? given === target : v.answers.some(a => matches(a, given));
      if (!q.retry) { if (mark(w || link, right)) grew.add(w || link); if (right) first++; else missed.add(w || link); }
      row = right ? row + 1 : 0;
      queue.shift();
      if (right || exam) done++; else queue.push({ ...(w ? question(kind, w, ALL) : q), form: q.form, retry: true });
      const fixed = !right && $("input") && given.trim() ? correction(given, target) : null;
      $$(".options button, .tiles button").forEach(b => { b.disabled = true; if (b.value === target) b.className = "right"; else if (b.value && b.value === given) b.className = "wrong"; });
      if ($("input")) $("input").readOnly = true;
      $("form > .actions")?.remove();
      $("progress").value = done;
      $(".feedback").className = `feedback ${right ? "right" : "wrong"}`;
      $(".feedback").innerHTML = `<p><strong>${icon(right ? "check" : "help")}${right ? (row >= 3 ? `Correct, ${row} in a row` : q.retry ? "Correct this time" : "Correct") : `The answer is: ${fixed ? fixed.answer : target}`}</strong></p>
        ${fixed ? `<p>You wrote: <span class="typed">${fixed.typed}</span></p>${fixed.slips < 3 ? "<p><b>Very close.</b> IELTS counts spelling, so look at the marked part.</p>" : ""}` : ""}
        ${right || exam ? "" : "<p>It comes back before the end, so you can get it then.</p>"}
        ${v.note}
        <button type="button" class="btn" id="go">${queue.length ? "Continue" : "Finish"}${icon("next")}</button>`;
      $(".buddy").innerHTML = petArt(undefined, undefined, right ? "happy" : "kind");
      $(".buddy").className = `buddy ${right ? "hop" : "nod"}`;
      const go = $("#go");
      go.onclick = advance;
      go.focus({ preventScroll: true });
      $("button.right")?.scrollIntoView({ block: "nearest" }); // above the answer sheet on a phone
      if (right) chime(659, 880); else chime(294);
      if (v.then) setTimeout(() => { if (go.isConnected) say(v.then); }, 350);
    };
    $$(".options button").forEach(b => { b.onclick = () => answer(b.value); });
    $("form").onsubmit = e => { e.preventDefault(); if ($("#check") && !$("#check").disabled) answer(v.parts ? built() : $("input").value); };
    if ($("#skip")) $("#skip").onclick = () => answer("");
    if ($("input")) $("input").focus();
    if (v.first) say(v.first); else stopVoice();
  };
  const finish = () => celebrate({ stars: starsFor(first / graded, exam ? 0.7 : 0), fact: `${first} of ${graded} right the first time.`, xp: first * 5 + 10, grew: [...grew], missed: [...missed], level, home: homePage, again });
  advance();
}
// Keys 1 to 4 choose an answer.
document.addEventListener("keydown", e => { if (/^[1-4]$/.test(e.key) && !e.target.matches("input, textarea")) $$(".options button:not(:disabled)")[e.key - 1]?.click(); });

// Tap tiles to move them into the answer line and back. Returns a function that reads the answer.
function tileBoard(el, parts, sep) {
  let order = shuffle(parts.map((_, i) => i));
  while (order.every((p, i) => parts[p] === parts[i])) order = shuffle(order);
  const chosen = [], check = $("#check");
  el.innerHTML = `<div class="line" role="group" aria-label="Your answer"></div><div class="bank" role="group" aria-label="Pieces">${order.map(i => `<button type="button" data-i="${i}">${parts[i]}</button>`).join("")}</div>`;
  const line = $(".line", el), bank = $(".bank", el);
  check.disabled = true;
  $$("button", bank).forEach(b => { b.onclick = () => {
    const at = chosen.indexOf(b);
    if (at < 0) { chosen.push(b); line.append(b); } else { chosen.splice(at, 1); bank.append(b); }
    check.disabled = chosen.length < parts.length;
    b.focus();
  }; });
  return () => chosen.map(b => parts[b.dataset.i]).join(sep);
}

/* ---------- pairs ---------- */
function settle(b, right) {
  b.classList.add(right ? "right" : "wrong");
  if (right) b.disabled = true; else setTimeout(() => b.classList.remove("wrong"), 600);
}
function matchGame(words, level, again, halves = false) {
  words = shuffle(words).slice(0, 5);
  const col = (key, side) => `<div data-side="${side}">${shuffle(words).map(w => `<button type="button" data-word="${w.word}">${w[key]}</button>`).join("")}</div>`;
  app.innerHTML = `<a class="back" href="#/${level ? "" : halves ? "games/c" : "games"}">${icon("close")}Leave</a><h1>${halves ? "Two halves" : "Pairs"}</h1><p>${halves ? "Choose the start of a sentence, then its ending." : "Choose a word, then its meaning."} <span class="time">${icon("clock")}<b id="time">0:00</b></span></p><p class="sr" role="status"></p>
    <div class="match ${halves ? "halves" : ""}">${col("word", "word")}${col("meaning", "meaning")}</div>`;
  const started = Date.now(), seconds = () => Math.max(1, Math.round((Date.now() - started) / 1000));
  let left = words.length, misses = 0, chosen = {};
  const timer = setInterval(() => { $("#time").textContent = clock(seconds()); }, 1000);
  cleanup.push(() => clearInterval(timer));
  $$(".match button").forEach(b => { b.onclick = () => {
    const side = b.parentElement.dataset.side;
    chosen[side]?.classList.remove("picked");
    chosen[side] = b;
    b.classList.add("picked");
    if (side === "word" && !halves) say(b.dataset.word);
    if (!chosen.word || !chosen.meaning) return;
    const pair = [chosen.word, chosen.meaning], right = pair[0].dataset.word === pair[1].dataset.word;
    chosen = {};
    $("[role=status]").textContent = right ? "Match" : "Not a match";
    pair.forEach(x => { x.classList.remove("picked"); settle(x, right); });
    if (!right) { misses++; chime(294); return; }
    chime(659, 880);
    if (--left) return;
    clearInterval(timer);
    const secs = seconds(), key = halves ? "halves" : "match", best = !state.best[key] || secs < state.best[key];
    if (best) state.best[key] = secs;
    celebrate({ stars: misses ? (misses < 3 ? 2 : 1) : 3, fact: `Five pairs in ${clock(secs)} with ${plural(misses, "miss", "misses")}${best ? ", your best time" : ""}.`, xp: Math.max(10, 35 - misses * 5), level, home: halves ? "games/c" : "games", again });
  }; });
}

/* ---------- memory: find the picture and its word ---------- */
function memoryGame(words, again) {
  words = shuffle(words).slice(0, 6);
  const cards = shuffle(words.flatMap(w => [{ w, face: picture(w.word), name: PICTURES[w.word].alt }, { w, face: `<b>${w.word}</b>`, name: w.word }]));
  const faceDown = b => { b.innerHTML = icon("paw"); b.className = ""; b.setAttribute("aria-label", `Card ${+b.dataset.i + 1}, face down`); };
  app.innerHTML = `<a class="back" href="#/games">${icon("close")}Leave</a><h1>Memory</h1><p>Turn over two cards. Find each picture and the word that goes with it.</p><p class="sr" role="status"></p>
    <div class="memory">${cards.map((_, i) => `<button type="button" data-i="${i}"></button>`).join("")}</div>`;
  let open = [], tries = 0, left = words.length;
  $$(".memory button").forEach(b => { faceDown(b); b.onclick = () => {
    if (open.includes(b)) return;
    if (open.length === 2) { open.forEach(faceDown); open = []; }
    const c = cards[b.dataset.i];
    b.innerHTML = c.face; b.className = "up"; b.setAttribute("aria-label", c.name);
    $("[role=status]").textContent = c.name;
    open.push(b);
    if (open.length < 2) return;
    tries++;
    if (cards[open[0].dataset.i].w !== c.w) return; // they stay visible until the next tap, so there is time to look
    open.forEach(x => settle(x, true));
    open = [];
    chime(659, 880); say(c.w.word);
    if (--left) return;
    const best = !state.best.memory || tries < state.best.memory;
    if (best) state.best.memory = tries;
    const t = setTimeout(() => celebrate({ stars: tries <= 11 ? 3 : tries <= 16 ? 2 : 1, fact: `All six pairs in ${plural(tries, "turn")}${best ? ", your best so far" : ""}.`, xp: 25, again }), 1100);
    cleanup.push(() => clearTimeout(t));
  }; });
}

/* ---------- say it: hear a word, record it, compare ---------- */
const Hearing = window.SpeechRecognition || window.webkitSpeechRecognition; // not in every browser
function sayPanel(el, w) {
  el.innerHTML = `<div class="rec" data-max="6" data-idle="Record and compare"></div>
    ${Hearing ? `<button type="button" class="btn quiet" data-hear>${icon("ear")}Can it understand me?</button>` : ""}<p class="heard" role="status"></p>
    <p class="fine">${w.ipa && beats(w.ipa).length > 1 ? "The big dot is the part to say strongly. " : ""}Recordings stay on this device.${Hearing ? " “Can it understand me?” sends your voice to the speech service of your browser." : ""}</p>`;
  recorder($(".rec", el), async mine => { if (await say(w.word) && mine.isConnected) mine.play().catch(() => {}); });
  const button = $("[data-hear]", el), out = $(".heard", el);
  if (!button) return;
  let ear;
  cleanup.push(() => ear?.abort());
  button.onclick = () => {
    if (ear) { ear.stop(); return; }
    stopVoice();
    const heard = [];
    let trouble = "";
    ear = new Hearing();
    ear.lang = "en-GB"; ear.maxAlternatives = 5;
    ear.onresult = e => { for (const r of e.results) for (const a of r) heard.push(a.transcript); };
    ear.onerror = e => { trouble = e.error; };
    ear.onend = () => {
      ear = null;
      if (!button.isConnected) return;
      button.innerHTML = `${icon("ear")}Try again`;
      const ok = heard.some(t => ` ${plain(t)} `.includes(` ${plain(w.word)} `));
      out.className = `heard ${ok ? "yes" : ""}`;
      out.innerHTML = ok ? `${icon("check")}Yes, it understood “${w.word}”.` : heard.length ? `It heard “${escapeText(heard[0])}”. Listen to the slow voice, then try once more.`
        : trouble === "not-allowed" || trouble === "service-not-allowed" ? "The microphone is blocked here. Allow it in your browser, or use Record and compare." : trouble === "network" ? "This check needs internet. Record and compare works without it." : "It did not hear anything. Move closer and try again.";
      if (ok) chime(659, 880);
    };
    button.innerHTML = `${icon("stop")}Listening, say the word`; out.textContent = "";
    ear.start();
  };
}
function sayGame(words, again) {
  const queue = shuffle(words).sort((a, b) => step(a) - step(b)).slice(0, 6), total = queue.length;
  const next = () => {
    cleanup.splice(0).forEach(f => f()); stopVoice(); // let go of the microphone of the word before
    const done = total - queue.length, w = queue.shift();
    if (!w) return celebrate({ stars: 3, fact: `You said ${total} words out loud. Your mouth remembers them too.`, xp: total * 4, again });
    app.innerHTML = `<div class="lesson"><div class="lesson-top"><a class="back" href="#/games">${icon("close")}Leave</a><progress max="${total}" value="${done}" aria-label="Say it: ${done} of ${total} done"></progress><span class="buddy">${petArt()}</span></div>
      <section class="question"><h1 class="small">Listen, then say it</h1><p class="aloud">${w.word}</p><p class="sound">${w.ipa ? `<span lang="en-fonipa">/${w.ipa}/</span>${beatDots(w.ipa)}` : ""}</p><p>${w.meaning}</p>${replay(w.word)}<div class="aloud-panel"></div>
      <div class="actions"><button class="btn" id="go">${icon("check")}${queue.length ? "I said it. Next word" : "I said it. Finish"}</button></div></section></div>`;
    sayPanel($(".aloud-panel"), w);
    $("#go").onclick = next;
    window.scrollTo(0, 0);
    say(w.word);
  };
  next();
}

/* ---------- quick answers: one minute of choices ---------- */
function quickGame(words, again) {
  app.innerHTML = `<a class="back" href="#/games">${icon("close")}Leave</a><h1>Quick answers</h1><p class="race"><span><b id="score">0</b> right</span><i></i><span id="timer"></span></p><div id="quick"></div>`;
  let score = 0, asked = 0, queue = [], wait;
  const ask = () => {
    if (!queue.length) queue = shuffle(words);
    const q = question(pick(["picture", "meaning", "like"]), queue.pop(), ALL), [prompt, body] = ASK[q.kind](q.w);
    $("#quick").innerHTML = `<div class="question"><h2>${prompt}</h2>${body}<div class="options">${q.options.map(o => `<button type="button" value="${o.word}">${o.word}</button>`).join("")}</div></div>`;
    $$(".options button").forEach(b => { b.onclick = () => {
      const right = b.value === q.w.word;
      asked++;
      if (right) score++;
      $("#score").textContent = score;
      if (right) chime(784); else chime(294);
      $$(".options button").forEach(x => { x.disabled = true; if (x.value === q.w.word) x.className = "right"; else if (x === b) x.className = "wrong"; });
      wait = setTimeout(ask, right ? 350 : 1300);
    }; });
  };
  cleanup.push(() => clearTimeout(wait));
  countdown($("#timer"), 60, "", () => {
    clearTimeout(wait);
    const best = score > (state.best.quick || 0);
    if (best) state.best.quick = score;
    celebrate({ stars: score >= 15 ? 3 : score >= 9 ? 2 : 1, fact: `${score} of ${asked} right in one minute${best ? ", your best so far" : `. Your best is ${state.best.quick || 0}`}.`, xp: score * 2 + 5, again });
  });
  ask();
}

/* ---------- connectors ---------- */
// Two ideas with the connector as the bridge between them.
function bridge(c) {
  const colour = [RED, SKY, GREEN, ORANGE, SUN, "#B9A6E8", RED][JOBS.indexOf(c.job)], size = c.word.length > 10 ? 17 : 21;
  return `<svg class="pic" viewBox="0 0 320 130" role="img" aria-label="${c.word} joins two ideas: ${c.ends.join(" and ")}"><rect width="320" height="130" fill="#DDEFF9"/>
    <path d="M0 112q20 -8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V130H0Z" fill="${SKY}"/><g stroke="${INK}" stroke-width="3"><path d="M-4 74H92V134H-4ZM228 74H324V134H228Z" fill="#fff"/><path d="M84 74Q160 22 236 74V90Q160 40 84 90Z" fill="${colour}"/></g>
    ${label(45, 98, c.ends[0], 12)}${label(275, 98, c.ends[1], 12)}${label(160, 32, c.word, size)}</svg>`;
}
const linkMarked = (c, text) => { const [a, b] = linkGap(c, text), found = text.slice(a.length, text.length - b.length); return `${a}<mark>${found}</mark>${b}`; };
const linkCard = c => `<article class="card"><h3>${c.word}</h3><p class="sound">${c.job}</p>${bridge(c)}
  <p class="meaning">${c.word} ${c.shape}</p><p class="example">${linkMarked(c, c.uses[0])}</p>
  <p class="trap">Not: <s>${c.wrong}</s></p><p>${c.tip}</p>
  <div class="says">${sayBtn(c.word, "Word", `Hear ${c.word}`)}${sayBtn(c.uses[0], "Example", `Hear the example for ${c.word}`)}</div></article>`;

/* ---------- things to say ---------- */
// The phrase in a speech bubble beside a campfire, broken in the middle so that it fits.
function bubbleArt(c) {
  const words = c.word.split(" "), half = c.word.length > 20 ? Math.ceil(words.length / 2) : words.length, rows = [words.slice(0, half), words.slice(half)].filter(r => r.length).map(r => r.join(" "));
  return `<svg class="pic" viewBox="0 0 320 130" role="img" aria-label="Two friends talk by a campfire"><rect width="320" height="130" fill="#FFE3D3"/><path d="M0 98Q80 74 170 96T320 88V130H0Z" fill="#E9A88F"/>
    <g stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M76 8H292a12 12 0 0 1 12 12V62a12 12 0 0 1 -12 12H104L80 90V74H76a12 12 0 0 1 -12 -12V20a12 12 0 0 1 12 -12Z" fill="#fff"/><g transform="translate(40 120) scale(.72)" fill="none">${man(0, -28, "18 6", "14 14", "-9 28", "9 28", SKY)}</g><g transform="translate(252 122) scale(.5)" fill="none">${man(0, -28, "-20 4", "12 14", "-9 28", "9 28", RED)}</g>
    <path d="M140 122l32 -8M140 114l32 8"/><path d="M156 114q-16 -8 -6 -22l6 5l4 -12q16 14 4 29z" fill="${ORANGE}"/></g>${rows.map((r, i) => label(184, (rows.length > 1 ? 36 : 47) + i * 22, r, 17)).join("")}</svg>`;
}
const phraseCard = c => `<article class="card"><h3 class="phrase">${c.word}</h3><p class="sound">${c.job}</p>${bubbleArt(c)}
  <p class="meaning">${c.when}</p><p class="example">${linkMarked(c, c.uses[0])}</p><p>${c.tip}</p>
  <div class="says">${sayBtn(c.word, "Phrase", `Hear ${c.word}`)}${sayBtn(c.uses[0], "Example", `Hear an example of ${c.word}`)}</div></article>`;
const guideCard = c => courseOf(c) === "p" ? phraseCard(c) : linkCard(c);

const gapBody = ({ link, text }) => `<p class="big">${linkGap(link, text).join(BLANK)}</p>`;
const gapNote = ({ link, text }) => `<p>${linkMarked(link, text)}</p><p>${link.job}. ${link.tip}</p>${sayBtn(text, "Sentence", "Hear the sentence")}`;
const same = list => list.map(x => [x, x]);
const phraseNote = (link, text = link.uses[0]) => `<p>${linkMarked(link, text)}</p><p>${link.tip}</p>${sayBtn(text, "Sentence", "Hear the sentence")}`;
const LINK_ASK = {
  job: ({ link }) => ({ prompt: `What does “${link.word}” do?`, body: "", choices: same(shuffle([link.job, ...take(JOBS.filter(j => j !== link.job), 3)])), long: true, answers: [link.job], note: `<p>${linkMarked(link, link.uses[0])}</p>` }),
  after: ({ link }) => ({ prompt: `What comes after “${link.word}”?`, body: "", choices: same(shuffle(NEXT)), long: true, answers: [link.next], note: `<p>${linkMarked(link, link.uses[1])}</p>${sayBtn(link.uses[1], "Sentence", "Hear the sentence")}` }),
  choose: q => ({ prompt: "Choose the connector", body: gapBody(q), choices: same(linkOptions(q.link)), answers: [q.link.word], note: gapNote(q) }),
  type: q => ({ prompt: "Fill the gap", body: `${gapBody(q)}<p>${q.link.job}. It starts with <b>${q.link.word[0]}</b>${["", "", " and has two words", " and has three words"][q.link.word.split(" ").length]}.</p>`, answers: [q.link.word], note: gapNote(q) }),
  listen: q => ({ prompt: "Listen and write the missing connector", body: `${gapBody(q)}${replay(q.text)}`, answers: [q.link.word], first: q.text, note: gapNote(q) }),
  fix: ({ fix }) => ({ prompt: "Which sentence is correct?", body: "", choices: same(shuffle([fix.right, ...fix.wrong])), long: true, answers: [fix.right], note: `<p>${fix.why}</p>` }),
  rewrite: ({ re }) => ({ prompt: "Keep the meaning. Write what is missing", body: `<p>${re.from}</p><p class="big">${re.to.replace("___", BLANK)}</p>`, answers: re.a, note: `<p>${re.why}</p>${re.a.length > 1 ? `<p>Also possible: ${re.a.slice(1).join(", ")}.</p>` : ""}` }),
  build: ({ link, text }) => ({ prompt: "Put the sentence in order", body: sayBtn(text, "Hear a hint", "Hear the sentence"), parts: text.split(" "), sep: " ", answers: [text], note: `<p>${link.tip}</p>` }),
  // phrases
  when: ({ link }) => ({ prompt: `What is “${link.word}” for?`, body: "", choices: same(linkOptions(link).map(w => linkBy(w).job)), long: true, answers: [link.job], note: phraseNote(link) }),
  situation: ({ link }) => ({ prompt: "What would you say?", body: `<p class="big">${link.when}</p>`, choices: same(linkOptions(link)), long: true, answers: [link.word], note: phraseNote(link), then: link.word }),
  missing: ({ link }) => ({ prompt: "Write the missing word", body: `<p class="big">${linkGap(link, link.uses[0]).join(link.word.replace(link.key, BLANK))}</p><p>${link.job}. The word starts with <b>${link.key[0]}</b> and has ${link.key.length} letters.</p>`, answers: [link.key], note: phraseNote(link) }),
  phrase: ({ link, text }) => ({ prompt: "Listen and write the missing phrase", body: `<p class="big">${linkGap(link, text).join(BLANK)}</p>${replay(text)}<p>It has ${link.word.split(" ").length} words.</p>`, answers: [link.word], first: text, note: phraseNote(link, text) }),
};
const halvesGame = (level, again) => matchGame(halvesFor(level?.set).map(([word, meaning]) => ({ word, meaning })), level, again, true);
// Fill the gaps in all three ways: choose, write, and listen then write.
const gapRound = course => take(CONNECTORS.filter(c => !course || courseOf(c) === course).flatMap(c => take(c.uses, 2).map(text => ({ link: c, text }))), 10).map((q, i) => ({ ...q, kind: ["choose", "type", "listen"][i % 3] }));
