// Run with: node test.js
const fs = require("fs"), vm = require("vm"), assert = require("assert");
const src = ["icons", "words", "connectors", "pictures", "content", "logic"].map(f => fs.readFileSync(`${__dirname}/js/${f}.js`, "utf8")).join("\n");
const t = vm.runInNewContext(src + "\n;({ICONS,LOOK,petStage,GROW,WEAR,SETS,CONNECTORS,JOBS,NEXT,FIXES,REWRITES,HALVES,linkGap,linkOptions,linkLesson,linkTest,talkLesson,talkTest,PHRASES,LINKS,courseOf,gapItems,PLACE_LIST,PICTURES,LISTENING,READING,WRITING,TRAIL,BADGES,FAMILY,beats,lineUp,matches,reviewKinds,reviewLink,ownWord,readCopy,norm,isRight,wordCount,clock,streak,nextStep,starsFor,isOpen,question,meeting,inText,picture,allAudio,audioFile})");
const words = t.SETS.flatMap(s => s.words);

// Content
assert.equal(new Set(words.map(w => w.word)).size, words.length, "duplicate word");
for (const w of words) {
  for (const k of ["word", "pos", "ipa", "meaning", "example", "use", "like"]) assert(w[k], `${w.word}: missing ${k}`);
  assert(!/["<>]/.test(w.example + w.use + w.meaning + (w.combos || []).join("")), `${w.word}: use curly quotes, not straight double quotes or < >`);
  for (const k of ["example", "use"]) assert(t.inText(w).test(w[k]), `${w.word}: not in its ${k} sentence`);
  assert(t.PICTURES[w.word], `${w.word}: no picture`);
  assert(!t.PICTURES[w.word].alt.toLowerCase().includes(w.word), `${w.word}: picture text gives the answer away`);
  assert(!/undefined|NaN/.test(t.picture(w.word)), `${w.word}: broken picture`);
  for (const kind of ["picture", "use", "sound"]) {
    const q = t.question(kind, w, words);
    assert.equal(new Set(q.options).size, 4);
    assert(q.options.includes(w));
    for (const n of w.near || []) assert(!q.options.some(o => o.word === n), `${w.word}: ${n} is too close to be a wrong answer`);
  }
}
for (const s of t.SETS) assert(s.words.length >= 9, `${s.name}: the trail needs at least 9 words`);
for (const ex of [...t.LISTENING, ...t.READING]) for (const q of ex.questions) {
  assert(q.why, q.q);
  if (q.options) assert(q.options[q.a], q.q); else assert(q.a.every(a => t.isRight(q, a)), q.q);
}
for (const x of t.WRITING) for (const u of x.use) assert(words.some(w => w.word === u), u);

// Word families: every form is in its own sentence, and no form appears twice
const forms = Object.entries(t.FAMILY).flatMap(([word, list]) => list.map(f => [word, ...f]));
assert.equal(new Set([...words.map(w => w.word), ...forms.map(f => f[1])]).size, words.length + forms.length, "a form appears twice");
for (const [word, form, pos, text] of forms) {
  assert(words.some(w => w.word === word), `${word}: a family without its word`);
  assert(/^(noun|verb|adjective|adverb)/.test(pos), form);
  assert(text.toLowerCase().split(/[^a-z]+/).includes(form), `${form} must be in: ${text}`);
}
for (const w of words) { const b = t.beats(w.ipa); assert(b.length < 2 || b.filter(Boolean).length === 1, `${w.word}: one strong beat, got ${b}`); }
assert.deepEqual(["exacerbate", "reliable", "viable", "ambiguous", "tackle"].map(x => t.beats(words.find(w => w.word === x).ipa).map(Number).join("")), ["0100", "0100", "100", "0100", "10"]);

// Connectors
for (const c of t.CONNECTORS) {
  assert(t.JOBS.includes(c.job) && t.NEXT.includes(c.next) && c.wrong && c.tip && c.ends.length === 2, c.word);
  for (const text of c.uses) assert.equal(t.linkGap(c, text).length, 2, `${c.word} must be in: ${text}`);
  for (let i = 0; i < 50; i++) {
    const options = [...t.linkOptions(c)], groups = options.map(o => t.CONNECTORS.find(x => x.word === o).group);
    assert.equal(new Set(groups).size, 4, `${c.word}: two answers could be right in ${options}`);
    assert(options.includes(c.word));
  }
}
for (const x of [...t.FIXES, ...t.REWRITES]) assert(t.CONNECTORS.some(c => c.word === x.about) && x.why, x.about);
for (const x of t.FIXES) assert.equal(new Set([x.right, ...x.wrong]).size, 3);
for (const x of t.REWRITES) assert.equal(x.to.split("___").length, 2);
for (const l of t.TRAIL.filter(l => l.kind === "links")) assert.equal(t.linkLesson(l.words).length, 13, l.name);
for (const course of ["c", "d", undefined]) assert.equal(t.linkTest(course).length, 15);
for (const x of t.HALVES) assert(x.length === 2 || x[2] === "d", x[0]);

// Phrases
for (const p of t.PHRASES) {
  assert(p.job && p.when && p.tip && p.word.includes(p.key), p.word);
  for (const text of p.uses) assert.equal(t.linkGap(p, text).length, 2, `${p.word} must be in: ${text}`);
  for (let i = 0; i < 50; i++) for (const o of t.linkOptions(p)) assert(o === p.word || !p.avoid?.includes(t.LINKS.find(x => x.word === o).group), `${o} also fits ${p.word}`);
  assert.equal(new Set(t.linkOptions(p)).size, 4);
}
assert.equal(new Set(t.PHRASES.map(p => p.job)).size, t.PHRASES.length);
for (const l of t.TRAIL.filter(l => l.kind === "talk")) assert.equal(t.talkLesson(l.words).length, 13, l.name);
assert.equal(t.talkTest().length, 15);
assert.equal(new Set(t.TRAIL.map(l => l.id)).size, t.TRAIL.length);

// The offline copy must list every script the page loads
const sw = fs.readFileSync(`${__dirname}/sw.js`, "utf8");
for (const [, f] of fs.readFileSync(`${__dirname}/index.html`, "utf8").matchAll(/src="js\/(\w+)\.js"/g)) assert(sw.split("FILES")[1].includes(`"${f}"`), `sw.js does not save js/${f}.js`);

// Icons and the pet
for (const l of t.TRAIL) assert(t.ICONS[t.LOOK[l.kind]?.[0]], `no icon for ${l.kind}`);
for (const b of t.BADGES) assert(t.ICONS[b[3]], `no icon for ${b[0]}`);
const used = fs.readdirSync(`${__dirname}/js`).flatMap(f => [...fs.readFileSync(`${__dirname}/js/${f}`, "utf8").matchAll(/icon\("(\w+)"\)/g)].map(m => m[1]));
for (const i of used) assert(t.ICONS[i], `no icon ${i}`);
assert.deepEqual([0, 49, 50, 499, 500, 3500, 99999].map(t.petStage), [0, 0, 1, 1, 2, 4, 4]);
assert(t.WEAR.at(-1)[1] <= t.TRAIL.length * 3, "the last thing to wear must be within reach");

// Every sentence has its own sound file, and no file is left over
const files = new Set(t.allAudio().map(c => t.audioFile(c.who, c.text)));
assert.equal(files.size, new Set(t.allAudio().map(c => c.who + c.text)).size, "two sentences share a file name");
const missing = [...files].filter(f => !fs.existsSync(`${__dirname}/${f}`));
assert.equal(missing.length, 0, `missing sounds, run tools/make-audio.py:\n${missing.join("\n")}`);
const extra = fs.readdirSync(`${__dirname}/audio`).filter(f => !files.has(`audio/${f}`));
assert.equal(extra.length, 0, `unused sounds: ${extra}`);

// Helpers
assert.equal(t.norm(" It’s  FINE. "), "its fine");
assert(t.isRight({ a: ["28"] }, "£28 "));
assert(!t.isRight({ a: ["28"] }, ""));
assert(!t.isRight({ options: ["x"], a: 0 }, null));
assert.equal(t.wordCount("Well-known, isn't it? - yes"), 4);
assert.equal(t.clock(65), "1:05");
assert.deepEqual([1, 0.9, 0.7, 0.2].map(r => t.starsFor(r)), [3, 3, 2, 1]);
assert.equal(t.starsFor(0.6, 0.7), 0);

// Spelling: American forms count, and the letters that differ are found
assert(t.matches("Emphasize", "emphasise") && t.isRight({ a: ["vapour"] }, "vapor") && !t.matches("exasperbate", "exacerbate"));
assert.equal(t.lineUp([..."exasperbate"], [..."exacerbate"])[1].map(Number).join(""), "1110111111");
assert.equal(t.lineUp([], ["a"])[1][0], false);

// Review: every kind of question works for every strength
for (const s of [0, 1, 2, 3, 4, 5]) for (const w of words) for (const kind of t.reviewKinds(s)) { const q = t.question(kind, w, words); assert(q.kind !== "family" || q.form, w.word); }

// Words the learner adds
const own = t.ownWord(" Thorough ", "complete <b>", "A thorough check.", ["assess"]);
assert.deepEqual({ ...own }, { word: "thorough", meaning: "complete b", example: "A thorough check.", mine: true });
for (const bad of [["", "x", "x"], ["assess", "x", "assess"], ["thorough", "", "thorough"], ["thorough", "x", "no"], ["a<b", "x", ""], ["1", "x", "1"]]) assert.equal(typeof t.ownWord(...bad, ["assess"]), "string", bad);
for (const kind of ["picture", "use", "like", "family", "letters", "gap"]) assert(!["picture", "use", "like", "family", "letters"].includes(t.question(kind, own, words).kind), kind);

// A saved copy: comes back the same, and nothing dangerous gets in
const copy = { xp: 620, goal: 80, sounds: true, mine: [{ ...own }], days: { "2026-12-26": 60 }, words: { assess: { step: 2, due: "2026-12-29" }, thorough: { step: 1, due: "2026-12-27" } }, links: { Although: { step: 1, due: "2026-12-27" } }, stars: { "0.0": 3 }, badges: { "First step": "2026-12-26" }, done: { "writing-0": true, "reading-3": 5 }, best: { quick: 9 }, drafts: { "t2-ai": "Hello" }, pet: { kind: "owl", colour: 2, name: "Milo", wear: "scarf" } };
assert.deepEqual(JSON.parse(JSON.stringify(t.readCopy(JSON.stringify(copy)))), copy);
for (const bad of ["", "[]", "null", "{}", '{"xp":"<img>","stars":{},"words":{}}']) assert.equal(t.readCopy(bad), null, bad);
const nasty = t.readCopy(JSON.stringify({ xp: 1, stars: { "0.0": "<img>", hack: 3 }, words: { assess: { step: "<img>", due: "<img>" } }, best: { memory: "<img src=x>" }, pet: { colour: "<", wear: "<", kind: "<" }, mine: [{ word: "<img>", meaning: "<i>", example: "img" }, 7, null], done: { "<": 1 }, goal: "<" }));
assert(!JSON.stringify(nasty).includes("<"), JSON.stringify(nasty));

// Streak: today can wait, one miss a week is allowed, two are not
const d = new Date(2026, 2, 10), on = (...days) => Object.fromEntries(days.map(n => [`2026-03-${String(n).padStart(2, "0")}`, 5]));
assert.equal(t.streak({}, d), 0);
assert.equal(t.streak(on(10), d), 1);
assert.equal(t.streak(on(9, 8), d), 2);
assert.equal(t.streak(on(10, 9, 7, 6), d), 4, "one rest day");
assert.equal(t.streak(on(10, 8, 6), d), 2, "two misses in one week");
assert.equal(t.streak(on(10, 7), d), 1, "two misses in a row");
assert.equal(t.streak(on(8, 7), d), 2, "yesterday was the rest day");
assert.equal(t.streak(on(7, 6), d), 0);

// Review: up one step only when due, down after a mistake
const a = t.nextStep(undefined, true, d);
assert.deepEqual({ ...a }, { step: 1, due: "2026-03-11" });
assert.equal(t.nextStep(a, true, d), a, "not due yet");
assert.deepEqual({ ...t.nextStep(a, true, new Date(2026, 2, 11)) }, { step: 2, due: "2026-03-14" });
assert.deepEqual({ ...t.nextStep({ step: 4, due: "2026-04-01" }, false, d) }, { step: 0, due: "2026-03-10" });

// Trail
assert(t.isOpen({}, 0) && t.isOpen({}, 9) && !t.isOpen({}, 1) && t.isOpen({ "0.0": 1 }, 1) && !t.isOpen({ "0.0": 0 }, 1));
assert.equal(t.meeting(words.slice(0, 5), words).length, 15);
for (const [name, , test] of t.BADGES) assert.equal(!!test({ stars: {}, words: {}, best: {}, done: {} }, 0), false, name);
console.log(`OK: ${words.length} words, ${t.CONNECTORS.length} connectors, ${t.PHRASES.length} phrases, ${forms.length} family words, ${t.TRAIL.length} levels, ${files.size} sounds`);
