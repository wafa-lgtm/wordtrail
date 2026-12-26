// Pure helpers, no page access, so test.js can check them.
const norm = s => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();
// IELTS accepts American spelling too, so both spellings of the words in this app count as right.
const AMERICAN = { flavor: "flavour", behavior: "behaviour", favorite: "favourite", center: "centre", centers: "centres", vapor: "vapour", emphasize: "emphasise", emphasizes: "emphasises", emphasized: "emphasised", incentivize: "incentivise", prioritize: "prioritise", organized: "organised", practiced: "practised", traveling: "travelling", traveled: "travelled", canceled: "cancelled", neighbors: "neighbours", harbor: "harbour", color: "colour", kilometers: "kilometres", organizer: "organiser", organizers: "organisers", organization: "organisation" };
const plain = s => norm(s).split(" ").map(w => Object.hasOwn(AMERICAN, w) ? AMERICAN[w] : w).join(" ");
const matches = (a, b) => plain(a) === plain(b);
const isRight = (q, answer) => q.options ? answer === q.a : q.a.some(a => matches(a, answer));
// Lines up two lists of letters or words. Returns, for each list, which pieces are also in the other one.
function lineUp(a, b) {
  const t = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0)), keep = [a.map(() => false), b.map(() => false)];
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  for (let i = 0, j = 0; i < a.length && j < b.length;) if (a[i] === b[j]) { keep[0][i++] = true; keep[1][j++] = true; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++;
  return keep;
}
/* The beats of a word from its dictionary sounds: one entry for each syllable, true for the strong one. */
const beats = ipa => [...ipa.matchAll(/(ˈ[^aɑɒɔəɜʌæeɪiuʊ]*)?(aɪə$|eɪ|aɪ|ɔɪ|aʊ|əʊ|eə|ɪə|[aɑɒɔəɜʌæeɪiuʊ]ː?|(?<=[tdbkʃ])[ln]$)/g)].map(m => !!m[1]);
const wordCount = s => (s.match(/[^\s]*[\p{L}\p{N}][^\s]*/gu) || []).length;
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const shuffle = list => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
// Finds the word inside a sentence, with any ending ("enable" finds "enables").
const inText = w => new RegExp(`\\b${w.word}\\w*`, "i");

/* Days practised in a row. Today does not count against you until it is over,
   and one missed day in any seven is a rest day, so it does not break the streak. */
function streak(days, today = new Date()) {
  let n = 0, back = days[dayKey(today)] ? 0 : 1, lastMiss = -Infinity;
  for (;; back++) {
    if (days[dayKey(addDays(today, -back))]) { n++; continue; }
    if (!n && back > 1 || back - lastMiss < 7 || !days[dayKey(addDays(today, -back - 1))]) return n;
    lastMiss = back;
  }
}

/* Spaced review: a word moves up one step only when it is due, so it is remembered for longer each time. */
const GAPS = [0, 1, 3, 7, 14, 30];
function nextStep(old, right, today = new Date()) {
  const key = dayKey(today);
  if (!right) return { step: 0, due: key };
  if (old && old.due > key) return old;
  const step = Math.min(5, (old ? old.step : 0) + 1);
  return { step, due: dayKey(addDays(today, GAPS[step])) };
}

const starsFor = (ratio, pass = 0) => ratio < pass ? 0 : ratio >= 0.9 ? 3 : ratio >= 0.7 ? 2 : 1;

/* The trail: nine levels for every set of words, then nine for the connectors. The first level of each place is always open. */
const PLACES = ["The valley", "The forest", "The lake", "The ridge", "The high pass", "The summit", "The harbour"];
const LEVELS = [
  { kind: "meet", name: "First steps", about: "Meet five words" },
  { kind: "meet", name: "Further on", about: "Meet the rest" },
  { kind: "match", name: "Pairs", about: "Match words and meanings" },
  { kind: "listening", name: "Voices", about: "Listening practice" },
  { kind: "letters", name: "Letters", about: "Build each word" },
  { kind: "order", name: "Sentences", about: "Put sentences in order" },
  { kind: "reading", name: "Rest and read", about: "Reading practice" },
  { kind: "choice", name: "New ground", about: "Use the words in new situations" },
  { kind: "exam", name: "Checkpoint", about: "Score 70% to cross" },
];
const linkLevels = pairs => [
  ...pairs.map(([name, ...words]) => ({ kind: "links", name, about: `${words[0]} and ${words[1].toLowerCase()}`, words })),
  { kind: "gaps", name: "Mind the gap", about: "Fill the gaps" },
  { kind: "fix", name: "Spot the mistake", about: "Choose the correct sentence" },
  { kind: "halves", name: "Two halves", about: "Join the sentence halves" },
  { kind: "rewrite", name: "Say it another way", about: "Change the connector, keep the meaning" },
  { kind: "linkTest", name: "Final test", about: "15 questions. Score 70% to cross" },
];
const TALK_LEVELS = [
  { kind: "talk", name: "A good start", about: "Time, opinion, example", words: ["Let me think about that for a moment", "From my point of view", "A good example of this is"] },
  { kind: "talk", name: "When you are stuck", about: "Ask again, explain yourself", words: ["Could you repeat the question", "Could you rephrase that", "What I mean is"] },
  { kind: "talk", name: "Deeper answers", about: "Guess, balance, half agree", words: ["It depends on", "I would imagine that", "to some extent"] },
  { kind: "talk", name: "Essay voice", about: "Phrases for writing", words: ["It is widely believed that", "There is no doubt that", "To sum up"] },
  { kind: "missing", name: "The lost word", about: "Write the missing word" },
  { kind: "situation", name: "What would you say?", about: "Choose for each situation" },
  { kind: "talkBuild", name: "Word by word", about: "Build the sentence" },
  { kind: "talkListen", name: "Listen closely", about: "Write the phrase you hear" },
  { kind: "talkTest", name: "Final test", about: "15 questions. Score 70% to cross" },
];
const PLACE_LIST = [
  ...SETS.map((set, s) => ({ key: s, name: PLACES[s % PLACES.length], about: `${set.name}, ${set.words.length} words`, levels: LEVELS })),
  { key: "c", name: "The bridge", about: "Connectors 1, 8 connectors", levels: linkLevels([["Surprise", "Although", "Despite"], ["Two sides", "Whereas", "Nevertheless"], ["One more point", "Moreover", "In addition"], ["What happened next", "Consequently", "Therefore"]]) },
  { key: "d", name: "The high bridge", about: "Connectors 2, 8 connectors", levels: linkLevels([["On the other side", "However", "In contrast"], ["Against the wind", "In spite of", "Due to"], ["Building up", "Furthermore", "For instance"], ["Cause and condition", "As a result", "Unless"]]) },
  { key: "p", name: "The campfire", about: `Things to say, ${PHRASES.length} phrases`, levels: TALK_LEVELS },
];
const TRAIL = PLACE_LIST.flatMap(p => p.levels.map((l, k) => ({ ...l, id: `${p.key}.${k}`, set: p.key, place: p.name, k, last: k === p.levels.length - 1 })));
const isOpen = (stars, n) => TRAIL[n].k === 0 || stars[TRAIL[n - 1].id] > 0;

/* Quiz questions. Choices are the same kind of word where there are enough, so grammar does not give the answer away. */
const INSTEAD = { picture: "meaning", like: "meaning", use: "gap", family: "recall", letters: "recall" }; // for words without a picture or a family
function question(kind, w, pool) {
  if (w.mine || kind === "family" && !FAMILY[w.word]) kind = INSTEAD[kind] || kind;
  const close = o => o.word === w.word || w.near?.includes(o.word) || o.near?.includes(w.word);
  const others = shuffle(pool.filter(o => !close(o))).sort((a, b) => (b.pos === w.pos) - (a.pos === w.pos)).slice(0, 3);
  return { kind, w, form: kind === "family" ? shuffle(FAMILY[w.word])[0] : null, options: ["picture", "meaning", "gap", "use", "like", "sound"].includes(kind) ? shuffle([w, ...others]) : null };
}
const mixed = (words, kinds, pool) => { const ks = shuffle(kinds); return shuffle(words).map((w, i) => question(ks[i % ks.length], w, pool)); };
// Review gets harder as a memory gets stronger: recognise it, use it, then write it from nothing.
const reviewKinds = step => step < 2 ? ["picture", "meaning", "sound"] : step < 4 ? ["use", "like", "hear", "gap"] : ["recall", "family", "hear"];
const reviewLink = (link, step) => ({ link, text: shuffle(link.uses)[0], kind: (courseOf(link) === "p" ? ["situation", "missing", "phrase"] : ["choose", "type", "listen"])[Math.min(2, step >> 1)] });
// New words: see a card, then answer about it one card later, then all of them again.
function meeting(words, pool) {
  const cards = words.map(w => ({ kind: "teach", w })), first = words.map((w, i) => question(i % 2 ? "meaning" : "picture", w, pool));
  return [cards[0], ...words.slice(1).flatMap((_, i) => [cards[i + 1], first[i]]), first.at(-1), ...mixed(words, ["sound", "gap", "meaning"], pool)];
}

/* Connector questions. Two connectors that do the same job are never offered together, so only one answer is right. */
const linkGap = (c, text) => text.replace(new RegExp(`\\b${c.word}\\b`, "i"), "\u0000").split("\u0000");
function linkOptions(c) {
  const others = shuffle(LINKS.filter(o => courseOf(o) === courseOf(c) && o.group !== c.group && !c.avoid?.includes(o.group)));
  return shuffle([c, ...others.filter((o, i) => others.findIndex(x => x.group === o.group) === i).slice(0, 3)]).map(o => o.word);
}
const linkBy = word => LINKS.find(c => c.word === word);
const take = (list, n) => shuffle(list).slice(0, n);
const inCourse = course => q => !course || courseOf(q.link) === course; // no course means both
const gapItems = (kind, course) => CONNECTORS.flatMap(c => c.uses.map(text => ({ kind, link: c, text }))).filter(inCourse(course));
const fixItems = course => FIXES.map(fix => ({ kind: "fix", link: linkBy(fix.about), fix })).filter(inCourse(course));
const rewriteItems = course => REWRITES.map(re => ({ kind: "rewrite", link: linkBy(re.about), re })).filter(inCourse(course));
const halvesFor = course => HALVES.filter(h => !course || (h[2] || "c") === course);
// Two connectors: meet each one, use it at once, then both mixed together.
function linkLesson(names) {
  const pair = names.map(linkBy), of = (list, n) => take(list.filter(q => pair.includes(q.link)), n);
  return [...pair.flatMap(link => [{ kind: "teach", link }, { kind: "job", link }, { kind: "after", link }]),
    ...shuffle([...pair.flatMap(c => take(gapItems("choose").filter(q => q.link === c), 2)), ...of(fixItems(), 2)]), ...of(gapItems("build"), 1)];
}
// Every connector once in a gap, then the harder kinds.
const linkTest = course => [...take(CONNECTORS.filter(c => !course || courseOf(c) === course), 8).map((c, i) => ({ kind: ["choose", "type", "listen"][i % 3], link: c, text: take(c.uses, 1)[0] })), ...take(fixItems(course), 3), ...take(rewriteItems(course), 3), ...take(gapItems("build", course), 1)];

// Phrases: meet three, say when each is used, then use them.
const phraseItems = (kind, list = PHRASES) => list.flatMap(link => kind === "build" || kind === "phrase" ? link.uses.map(text => ({ kind, link, text })) : [{ kind, link }]);
function talkLesson(names) {
  const list = names.map(linkBy);
  return [...list.flatMap(link => [{ kind: "teach", link }, { kind: "when", link }]), ...shuffle([...phraseItems("situation", list), ...phraseItems("missing", list), ...take(phraseItems("build", list), 1)])];
}
const talkTest = () => [...take(phraseItems("situation"), 5), ...take(phraseItems("missing"), 4), ...take(phraseItems("phrase"), 4), ...take(phraseItems("build"), 2)];

/* Every sentence the app can say has one file, named from its text. "A" and "B" are two speakers. */
function audioFile(who, text) {
  let h = 5381;
  for (const c of text) h = (h * 33 + c.codePointAt(0)) >>> 0;
  return `audio/${who}-${norm(text).split(" ").slice(0, 5).join("-")}-${h.toString(36)}.mp3`;
}
const allAudio = () => [
  ...SETS.flatMap(s => s.words).flatMap(w => [{ who: "A", text: w.word, ipa: w.ipa }, ...(w.combos || []).map(text => ({ who: "A", text, short: true })), ...[w.example, w.use].map(text => ({ who: "A", text })), ...(FAMILY[w.word] || []).flatMap(([form, , text]) => [{ who: "A", text: form, short: true }, { who: "A", text }])]),
  ...LINKS.flatMap(c => [{ who: "A", text: c.word, short: true }, ...c.uses.map(text => ({ who: "A", text }))]),
  ...LISTENING.flatMap(x => x.lines.map(([who, text]) => ({ who, text }))),
  ...SPEAKING.flatMap(x => [...x.part1, ...x.part3].map(text => ({ who: "A", text }))),
];

/* The companion grows with points and gets new things to wear with stars. */
const GROW = [0, 50, 500, 1500, 3500];
const petStage = xp => GROW.filter(n => xp >= n).length - 1;
const WEAR = [["scarf", 3], ["flower", 9], ["glasses", 18], ["hat", 30], ["headphones", 45], ["crown", 70]];

/* Badges: name, how to earn it, test, icon. Each test gets the saved progress and the current streak. */
const BADGES = [
  ["First step", "Finish one level", s => Object.values(s.stars).some(n => n > 0), "sprout"],
  ["Clear view", "Get three stars on a level", s => Object.values(s.stars).includes(3), "eye"],
  ["Ten words met", "Answer about 10 different words", s => Object.keys(s.words).length >= 10, "words"],
  ["Three in a row", "Practise 3 days running", (s, days) => days >= 3, "flame"],
  ["A full week", "Practise 7 days running", (s, days) => days >= 7, "calendar"],
  ["A full month", "Practise 30 days running", (s, days) => days >= 30, "medal"],
  ["Place complete", "Pass the last level of a place", s => Object.entries(s.stars).some(([id, n]) => n > 0 && TRAIL.find(l => l.id === id)?.last), "flag"],
  ["Bridge builder", "Pass both connectors tests", s => s.stars["c.8"] > 0 && s.stars["d.8"] > 0, "link"],
  ["Good talker", "Pass the campfire test", s => s.stars["p.8"] > 0, "talk"],
  ["Quick thinker", "Score 15 in Quick answers", s => s.best.quick >= 15, "bolt"],
  ["Writer", "Finish a writing task", s => Object.keys(s.done).some(k => k.startsWith("writing")), "pencil"],
  ["Speaker", "Finish a speaking topic", s => Object.keys(s.done).some(k => k.startsWith("speaking")), "mic"],
  ["Strong memory", "Make 10 words strong", s => Object.values(s.words).filter(w => w.step >= 3).length >= 10, "brain"],
  ["It stays with you", "Master 10 words", s => Object.values(s.words).filter(w => w.step >= 5).length >= 10, "star"],
];

/* Words the learner adds. Returns the word, or a sentence that says what to change. These texts go into the page, so
   the letters that mean something in HTML are taken out here. */
function ownWord(word, meaning, example, taken = []) {
  const clean = (s, max) => String(s ?? "").replace(/[<>&"`]/g, "").replace(/\s+/g, " ").trim().slice(0, max);
  word = clean(word, 40).replace(/’/g, "'").toLowerCase(); meaning = clean(meaning, 160); example = clean(example, 200).replace(/’/g, "'");
  if (!/^\p{L}[\p{L}' -]*$/u.test(word)) return "Write the word with letters only.";
  if (taken.includes(word)) return `“${word}” is already in your words.`;
  if (!meaning) return "Write what it means, in English if you can.";
  if (!example.toLowerCase().includes(word)) return `Write a sentence with “${word}” exactly as you spelled it above.`;
  return { word, meaning, example, mine: true };
}

/* A saved copy of the progress comes from a file, so nothing in it is trusted: only known names and sensible numbers are kept. */
function readCopy(text) {
  let raw;
  try { raw = JSON.parse(text); } catch { return null; }
  if (!raw || typeof raw !== "object" || !Number.isFinite(raw.xp) || !raw.stars || !raw.words) return null;
  const num = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0))), day = /^\d{4}-\d\d-\d\d$/;
  const map = (o, ok, value) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([k, v]) => ok(k, v)).map(([k, v]) => [k, value(v)]));
  const memory = names => (k, v) => names.includes(k) && day.test(v?.due), kept = v => ({ step: num(v.step, 5), due: v.due });
  const mine = [], words = SETS.flatMap(s => s.words).map(w => w.word), pet = raw.pet || {};
  for (const w of Array.isArray(raw.mine) ? raw.mine.slice(0, 2000) : []) { const own = ownWord(w?.word, w?.meaning, w?.example, [...words, ...mine.map(m => m.word)]); if (own.word) mine.push(own); }
  return {
    xp: num(raw.xp, 1e7), goal: [40, 80, 150].includes(raw.goal) ? raw.goal : 80, sounds: raw.sounds !== false, mine,
    days: map(raw.days, k => day.test(k), v => num(v, 1e5)),
    words: map(raw.words, memory([...words, ...mine.map(m => m.word)]), kept), links: map(raw.links, memory(LINKS.map(c => c.word)), kept),
    stars: map(raw.stars, k => TRAIL.some(l => l.id === k), v => num(v, 3)),
    badges: map(raw.badges, (k, v) => BADGES.some(b => b[0] === k) && day.test(v), v => v),
    done: map(raw.done, k => /^(listening|reading|writing|speaking)-\d{1,2}$/.test(k), v => v === true || num(v, 40)),
    best: map(raw.best, k => ["match", "memory", "quick", "halves"].includes(k), v => num(v, 1e5)),
    drafts: map(raw.drafts, k => WRITING.some(x => x.id === k), v => String(v).slice(0, 20000)),
    pet: { kind: ["fox", "owl", "rabbit"].includes(pet.kind) ? pet.kind : "fox", colour: num(pet.colour, 4), name: String(pet.name ?? "").slice(0, 16), wear: WEAR.some(w => w[0] === pet.wear) ? pet.wear : "" },
  };
}
