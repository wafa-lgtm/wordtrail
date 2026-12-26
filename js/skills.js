/* ---------- listening and reading ---------- */
function chooser(id, list, title, intro) {
  app.innerHTML = `<h1>${title}</h1><p>${intro}</p><ul class="rows">${list.map((x, n) => {
    const d = state.done[`${id}-${n}`];
    return `<li><a href="#/${id}/${n}"><b>${icon(d === undefined ? LOOK[id][0] : "check")}${x.title}</b><span>${x.part || (x.task ? `Task ${x.task}` : x.card || `${x.minutes} minutes`)}</span>${d === undefined ? "" : `<em>${typeof d === "number" ? `Best ${d} of ${x.questions.length}` : "Done"}</em>`}</a></li>`;
  }).join("")}</ul>`;
}

function questionForm(id, n, ex, level) {
  const form = $("#questions");
  form.innerHTML = ex.questions.map((q, k) => `<fieldset><legend>${k + 1}. ${q.q.replace("____", BLANK)}</legend>
    ${q.options ? q.options.map((o, v) => `<label class="choice"><input type="radio" name="q${k}" value="${v}"> ${o}</label>`).join("")
                : `<input name="q${k}" aria-label="Answer to question ${k + 1}" spellcheck="false" autocomplete="off">`}<div class="why"></div></fieldset>`).join("") + `<button class="btn">${icon("check")}Check answers</button><p role="status"></p>`;
  const status = $("[role=status]", form);
  let warned = false;
  form.onsubmit = e => {
    e.preventDefault();
    const data = new FormData(form);
    const given = ex.questions.map((q, k) => { const v = data.get(`q${k}`); return q.options ? (v === null ? null : Number(v)) : v.trim(); });
    const empty = given.filter(v => v === null || v === "").length;
    if (empty && !warned) {
      warned = true;
      status.textContent = `${empty} question${empty > 1 ? "s are" : " is"} empty. A wrong answer costs nothing in IELTS, so guess. Press the button again to check anyway.`;
      return;
    }
    let score = 0;
    $$("fieldset", form).forEach((f, k) => {
      const q = ex.questions[k], right = isRight(q, given[k]);
      if (right) score++;
      f.className = right ? "right" : "wrong";
      f.disabled = true;
      $(".why", f).innerHTML = `<strong>${right ? "Correct." : `Answer: ${q.options ? q.options[q.a] : q.a[0]}.`}</strong> ${q.why}`;
    });
    const key = `${id}-${n}`, old = state.done[key] || 0, total = ex.questions.length;
    state.done[key] = Math.max(score, old);
    save();
    $(".btn", form).remove();
    status.innerHTML = `<strong class="score">${score} of ${total} right.</strong> Read the note under each question to see why, then collect your stars.<br><button type="button" class="btn" id="stars">${icon("star")}Collect stars</button>`;
    $("#stars").onclick = () => celebrate({ stars: starsFor(score / total, 0.5), fact: `${score} of ${total} right in “${ex.title}”.`, xp: 10 + Math.max(0, score - old) * 10, level, home: id, again: route });
    $("#after")?.removeAttribute("hidden");
  };
}

function listening(n, level) {
  const ex = LISTENING[n];
  if (!ex) return chooser("listening", LISTENING, "Listening", "The real test has 4 recordings and 40 questions, and takes about 30 minutes. You hear each recording once, so read the questions first.");
  app.innerHTML = `<a class="back" href="#/${level ? "" : "listening"}">${icon("close")}Leave</a><h1>${ex.title}</h1><p>${ex.part}. ${ex.hint}</p>
    <div class="player"><button class="btn" id="play">${icon("play")}Play recording</button><span id="played" role="status">In the real test you hear it once.</span></div>
    <form id="questions"></form>
    <section id="after" hidden><h2>What you heard</h2>${ex.lines.map(([, t]) => `<p>${glossed(t)}</p>`).join("")}</section>`;
  const button = $("#play"), note = $("#played");
  let playing = false;
  button.onclick = async () => {
    if (playing) { stopVoice(); return; }
    playing = true; button.innerHTML = `${icon("stop")}Stop`; note.textContent = "Playing…";
    const ended = await speakLines(ex.lines);
    playing = false; button.innerHTML = `${icon("again")}Play from the start`; note.textContent = ended ? "Recording finished." : "Stopped.";
  };
  questionForm("listening", n, ex, level);
}

// Words from the sets, and their families, can be tapped inside a text.
const GLOSS = new Map(ALL.flatMap(w => [[w.word, [w, w.word]], ...(FAMILY[w.word] || []).map(([form]) => [form, [w, form]])]));
const GLOSS_TEXT = new RegExp(`\\b(${[...GLOSS.keys()].sort((a, b) => b.length - a.length).join("|")})(?:s|es|d|ed|ing)?\\b`, "gi");
const glossed = text => text.replace(GLOSS_TEXT, (all, key) => `<button type="button" class="gloss" data-gloss="${key.toLowerCase()}">${all}</button>`);
document.addEventListener("click", e => {
  const b = e.target.closest("[data-gloss]");
  if (!b) return;
  const [w, form] = GLOSS.get(b.dataset.gloss);
  toast(form === w.word ? `${w.word}: ${w.meaning}` : `${form}, from “${w.word}”: ${w.meaning}`, 6000);
  say(form);
});

function reading(n, level) {
  const ex = READING[n];
  if (!ex) return chooser("reading", READING, "Reading", "The real test has 40 questions in 60 minutes. Academic has 3 long passages. General Training has shorter, everyday texts. “Not given” means the text does not say, even if you know the answer.");
  app.innerHTML = `<a class="back" href="#/${level ? "" : "reading"}">${icon("close")}Leave</a><h1>${ex.title}</h1><p>Suggested time: ${ex.minutes} minutes. <span id="timer"></span></p>
    <div class="split"><article class="passage" tabindex="0" aria-label="Passage"><p class="fine">Tap a dotted word to see what it means.</p>${ex.text.map(p => `<p>${glossed(p)}</p>`).join("")}</article><form id="questions"></form></div>`;
  countdown($("#timer"), ex.minutes * 60, "Time is up, but you can finish.");
  questionForm("reading", n, ex, level);
}

// Shows a countdown in el and calls back at zero. Returns a function that stops it.
function countdown(el, secs, endText, atEnd) {
  const end = Date.now() + secs * 1000; // real clock, because hidden tabs slow timers down
  const t = setInterval(tick, 500), stop = () => clearInterval(t);
  function tick() {
    const left = Math.max(0, Math.round((end - Date.now()) / 1000));
    el.textContent = left ? `${clock(left)} left` : endText;
    if (!left) { stop(); atEnd?.(); }
  }
  cleanup.push(stop);
  tick();
  return stop;
}

/* ---------- writing ---------- */
function writing(n) {
  const ex = WRITING[n];
  if (!ex) return chooser("writing", WRITING, "Writing", "The real test is 60 minutes for two tasks. Spend about 20 minutes on Task 1 and 40 on Task 2, which counts for twice as much.");
  const long = ex.task === 2, min = long ? 250 : 150, mins = long ? 40 : 20;
  const checks = long
    ? ["I answered every part of the question", "My opinion is clear from the introduction", "Each paragraph has one main idea and an example", "I linked my ideas without repeating the same words", "I checked verbs, articles and plurals"]
    : ex.table
      ? ["I wrote an overview of the main trends", "I compared figures and did not just list them", "I did not give my opinion", "I checked verbs, articles and plurals"]
      : ["I covered all the points in the task", "My tone fits the reader from start to finish", "Each point has its own paragraph", "I checked verbs, articles and plurals"];
  app.innerHTML = `<a class="back" href="#/writing">${icon("back")}Back to writing</a><h1>${ex.title}</h1><p class="prompt">${ex.prompt}</p>
    ${ex.table ? `<div class="scroll"><table><caption>Share of students using each type of transport</caption><thead><tr>${ex.table[0].map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${ex.table.slice(1).map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
    <p>Write at least ${min} words. Try to use: ${ex.use.map(u => `<mark>${u}</mark>`).join(" ")}</p>
    <div class="player"><button class="btn" id="start">${icon("clock")}Start ${mins}-minute timer</button><span id="timer"></span></div>
    <label>Your answer<textarea rows="16" spellcheck="false"></textarea></label>
    <p><strong id="count"></strong> <span id="saved"></span></p>
    <fieldset><legend>Before you finish</legend>${checks.map(c => `<label class="choice"><input type="checkbox"> ${c}</label>`).join("")}</fieldset>
    <div class="actions"><button class="btn" id="finish">${icon("check")}Mark as done</button><button class="btn quiet" id="copy">${icon("copy")}Copy for AI feedback</button></div><p role="status"></p>`;
  const area = $("textarea"), status = $("[role=status]");
  const count = () => { $("#count").textContent = `${wordCount(area.value)} of ${min} words`; };
  area.value = state.drafts[ex.id] || "";
  count();
  area.oninput = () => {
    count();
    state.drafts[ex.id] = area.value;
    $("#saved").textContent = save() ? "Saved in this browser." : "Could not save. Copy your text before you leave.";
  };
  let stop;
  $("#start").onclick = () => { stop?.(); $("#start").innerHTML = `${icon("again")}Restart timer`; stop = countdown($("#timer"), mins * 60, "Time is up."); area.focus(); };
  $("#finish").onclick = () => {
    const missing = min - wordCount(area.value);
    if (missing > 0) { status.textContent = `You need ${missing} more word${missing > 1 ? "s" : ""}. Short answers lose marks.`; return; }
    finishTask(`writing-${n}`, "writing", `You wrote ${wordCount(area.value)} words.`);
  };
  $("#copy").onclick = async () => {
    const criteria = `${long ? "Task response" : "Task achievement"}, Coherence and cohesion, Lexical resource, Grammatical range and accuracy`;
    const data = ex.table ? `\n\nData:\n${ex.table.map(r => r.join(" | ")).join("\n")}` : "";
    try {
      await navigator.clipboard.writeText(`Act as an IELTS examiner. Give an estimated band for each criterion (${criteria}), then my five most important mistakes with corrections, then three C1 words or phrases I could have used.\n\nTask ${ex.task}: ${ex.prompt}${data}\n\nMy answer (${wordCount(area.value)} words):\n${area.value}`);
      status.textContent = "Copied. Paste it into an AI assistant. The band it gives is only an estimate.";
    } catch { status.textContent = "The browser blocked copying. Select your text and press Ctrl+C."; }
  };
}

function finishTask(key, homePage, fact) {
  const first = !state.done[key];
  state.done[key] = true;
  celebrate({ stars: 3, fact, xp: first ? 50 : 10, home: homePage, again: route });
}

/* ---------- speaking ---------- */
function speaking(n) {
  const ex = SPEAKING[n];
  if (!ex) return chooser("speaking", SPEAKING, "Speaking", "The real test is an 11 to 14 minute conversation with an examiner. Part 1 is about you, part 2 is a short talk, and part 3 is a discussion.");
  const asks = (list, secs) => list.map(q => `<div class="ask"><p>${q}</p>${sayBtn(q, "Hear it", `Hear the question: ${q}`)}<div class="rec" data-max="${secs}"></div></div>`).join("");
  app.innerHTML = `<a class="back" href="#/speaking">${icon("back")}Back to speaking</a><h1>${ex.title}</h1>
    <p>Recordings stay on this device and disappear when you leave the page.</p>
    <section><h2>Part 1: about you</h2><p>Give two or three sentences for each answer.</p>${asks(ex.part1, 30)}</section>
    <section><h2>Part 2: your talk</h2><p>You get 1 minute to make notes, then you speak for up to 2 minutes.</p>
      <div class="cue"><p><strong>${ex.card}</strong></p><p>You should say:</p><ul>${ex.points.map(p => `<li>${p}</li>`).join("")}</ul></div>
      <div class="rec" data-prep="60" data-max="120"></div></section>
    <section><h2>Part 3: discussion</h2><p>Give your opinion, a reason and an example.</p>${asks(ex.part3, 60)}</section>
    <section><h2>Listen back and check</h2><ul><li>Did I keep talking without long pauses?</li><li>Did I use a few words from my sets?</li><li>Did I mix short and long sentences?</li><li>Could another person understand every word?</li></ul>
      <button class="btn" id="finish">${icon("check")}Mark as done</button></section>`;
  $$(".rec").forEach(el => recorder(el));
  $("#finish").onclick = () => finishTask(`speaking-${n}`, "speaking", "You practised all three parts of the speaking test.");
}

function recorder(el, whenDone) {
  const prep = Number(el.dataset.prep || 0), max = Number(el.dataset.max);
  const idle = prep ? `${icon("clock")}Start 1 minute of preparation` : `${icon("mic")}${el.dataset.idle || "Record answer"}`;
  el.innerHTML = `<button type="button" class="btn quiet">${idle}</button> <span></span><div></div>`;
  const button = $("button", el), note = $("span", el), out = $("div", el);
  let rec, stopTimer, url, phase = "idle", gone = false;
  const reset = text => { stopTimer?.(); phase = "idle"; button.innerHTML = idle; note.textContent = text; };
  const release = () => rec?.stream.getTracks().forEach(t => t.stop());
  const record = async () => {
    stopTimer?.(); stopVoice();
    phase = "opening"; note.textContent = "Allow the microphone to start.";
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { return reset("No microphone. Allow it in the browser's address bar, or practise aloud without recording."); }
    if (gone) return stream.getTracks().forEach(t => t.stop());
    const parts = [];
    rec = new MediaRecorder(stream);
    rec.ondataavailable = e => parts.push(e.data);
    rec.onstop = () => {
      release();
      if (gone) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob(parts, { type: rec.mimeType }));
      out.innerHTML = `<audio controls src="${url}"></audio>`;
      reset("Listen back, then try again.");
      whenDone?.($("audio", out));
    };
    rec.start();
    phase = "recording"; button.innerHTML = `${icon("stop")}Stop recording`;
    stopTimer = countdown(note, max, "Time is up.", () => { if (rec.state === "recording") rec.stop(); });
  };
  button.onclick = () => {
    if (phase === "opening") return;
    if (phase === "recording") { if (rec.state === "recording") rec.stop(); return; }
    if (prep && phase === "idle") { phase = "prep"; button.innerHTML = `${icon("mic")}Start speaking now`; stopTimer = countdown(note, prep, "", record); return; }
    record();
  };
  cleanup.push(() => { gone = true; if (rec?.state === "recording") rec.stop(); release(); if (url) URL.revokeObjectURL(url); });
}

/* ---------- how to apply ---------- */
function apply() {
  const links = list => `<ul class="rows">${list.map(([t, u, d]) => `<li><a href="${u}" target="_blank" rel="noopener"><b>${icon("outside")}${t}</b><span>${d}</span><em>${new URL(u).hostname}</em></a></li>`).join("")}</ul>`;
  app.innerHTML = `<h1>How to apply</h1><p>IELTS is owned by the British Council, IDP and Cambridge. Start from their own websites to avoid fake booking pages. These links were checked on 19 December 2026.</p>
    <section><h2>${icon("compass")}Choose your test</h2>
      <dl><dt>IELTS Academic</dt><dd>For university study or joining a professional organisation.</dd>
      <dt>IELTS General Training</dt><dd>For study below degree level, or for work.</dd>
      <dt>IELTS for UKVI</dt><dd>For some UK visas. Check the rules for your visa before you book.</dd></dl>
      <p>Ask your university, employer or embassy which one it accepts and which band you need.</p></section>
    <section><h2>${icon("quiz")}Book it in five steps</h2><ol class="steps">
      <li><b>Get your ID ready.</b> You upload a photo or scan of your passport or national identity card. Accepted ID depends on the country. It must be valid when you book and on test day.</li>
      <li><b>Choose the test, city and date</b> on the British Council or IDP website.</li>
      <li><b>Create your profile.</b> Type your name exactly as it appears on your ID.</li>
      <li><b>Pay the fee.</b> It changes by country. If you are under 18, you also need written consent from a parent or guardian.</li>
      <li><b>Keep the confirmation email.</b> It has your reference number, date and location. Bring the same ID on the day.</li></ol></section>
    <section><h2>${icon("calendar")}Official places to book</h2>${links(OFFICIAL.book)}</section>
    <section><h2>${icon("apply")}What is in the test</h2><div class="scroll"><table><thead><tr><th scope="col">Part</th><th scope="col">Time</th><th scope="col">What you do</th></tr></thead><tbody>
      <tr><th scope="row">Listening</th><td>About 30 min</td><td>4 recordings, 40 questions</td></tr>
      <tr><th scope="row">Reading</th><td>60 min</td><td>40 questions</td></tr>
      <tr><th scope="row">Writing</th><td>60 min</td><td>Task 1: at least 150 words. Task 2: at least 250 words.</td></tr>
      <tr><th scope="row">Speaking</th><td>11 to 14 min</td><td>3 parts with an examiner, the same day or up to a week before or after</td></tr></tbody></table></div>
      <p>The paper test is ending, so expect to take it on a computer. Some countries still let you write the Writing part by hand. That option is called Writing on Paper.</p></section>
    <section><h2>${icon("practice")}Your target band</h2><div class="scroll"><table><thead><tr><th scope="col">Level</th><th scope="col">IELTS band</th></tr></thead><tbody>
      <tr><th scope="row">B2</th><td>5.5 to 6</td></tr><tr><th scope="row">C1</th><td>6.5 to 7.5</td></tr><tr><th scope="row">C2</th><td>8 to 9</td></tr></tbody></table></div>
      <p>These are the ranges IELTS.org gives. It suggests band 7 when an institution wants to be confident that someone is C1. About 30 right answers out of 40 is band 7 in Listening and Academic Reading.</p>
      <p>IELTS recommends treating results as valid for two years. If one part goes badly, One Skill Retake lets you repeat only that part within 60 days, where it is offered.</p></section>
    <section><h2>${icon("pencil")}Official practice</h2>${links(OFFICIAL.prepare)}</section>
    <section><h2>${icon("help")}Good to know</h2>${links(OFFICIAL.know)}</section>`;
}

