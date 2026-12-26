/* The companion: an egg that hatches and grows with the learner's points. It never gets ill or sad when someone
   stays away, so coming back always feels good. */
const PET_KINDS = { fox: "Fox", owl: "Owl", rabbit: "Rabbit" };
const PET_COLOURS = [["Orange", "#F2935C", "#FFE9D6"], ["Blue", "#7DB9E0", "#E6F4FC"], ["Mint", "#7CC4A8", "#E4F6EE"], ["Purple", "#A78BD4", "#F0E9FB"], ["Yellow", "#F2C35E", "#FFF5D9"]];
const petName = () => state.pet.name || (petStage(state.xp) ? `Your ${state.pet.kind}` : "Your egg");
const escapeText = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`); // the name is typed by the user
const starCount = () => Object.values(state.stars).reduce((a, b) => a + b, 0);

const WEAR_ART = {
  scarf: `<path d="M120 130l10 34 16 -5 -10 -34z" fill="${RED}"/><path d="M60 114Q100 138 140 114L142 130Q100 154 58 130Z" fill="${RED}"/>`,
  flower: [0, 72, 144, 216, 288].map(a => `<ellipse cx="140" cy="40" rx="8" ry="11" fill="#fff" stroke-width="3.500" transform="rotate(${a} 140 51)"/>`).join("") + `<circle cx="140" cy="51" r="6" fill="${SUN}" stroke-width="3.500"/>`,
  glasses: `<g fill="#fff" fill-opacity=".35"><circle cx="78" cy="84" r="18"/><circle cx="122" cy="84" r="18"/></g><path d="M96 82q4 -4 8 0M60 80l-9 -4M140 80l9 -4"/>`,
  hat: `<path d="M68 46Q70 8 100 10Q130 8 132 46Z" fill="${SUN}"/><path d="M69 36Q100 46 131 36L132 46Q100 56 68 46Z" fill="${RED}"/><path d="M44 50Q100 26 156 50Q100 66 44 50Z" fill="${SUN}"/>`,
  headphones: `<path d="M50 84C42 18 158 18 150 84" stroke-width="9"/><rect x="40" y="70" width="18" height="34" rx="8" fill="${SKY}"/><rect x="142" y="70" width="18" height="34" rx="8" fill="${SKY}"/>`,
  crown: `<path d="M70 46L64 12L84 28L100 6L116 28L136 12L130 46Q100 54 70 46Z" fill="${SUN}"/><circle cx="100" cy="34" r="4" fill="${RED}"/>`,
};
// mood: "calm", "happy" or "kind" (after a mistake)
function petArt(pet = state.pet, stage = petStage(state.xp), mood = "calm") {
  const [, fur, pale] = PET_COLOURS[pet.colour], { kind, wear } = pet;
  const svg = inside => `<svg class="petart" viewBox="0 -16 200 216" aria-hidden="true"><ellipse cx="100" cy="190" rx="52" ry="8" fill="${INK}" opacity=".16"/><g stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">${inside}</g></svg>`;
  if (!stage) return svg(`<g class="egg"><path d="M100 60C134 60 152 112 152 140C152 172 130 188 100 188C70 188 48 172 48 140C48 112 66 60 100 60Z" fill="${pale}"/><g fill="${fur}" stroke="none"><circle cx="82" cy="104" r="9"/><circle cx="122" cy="128" r="12"/><circle cx="76" cy="152" r="11"/><circle cx="112" cy="84" r="6"/><circle cx="118" cy="166" r="7"/></g>${mood === "happy" ? `<path d="M56 122l14 10 12 -12 14 14 14 -14 12 12 12 -12 10 8"/>` : ""}</g>`);
  const eye = x => mood === "happy" ? `<path d="M${x - 9} 87q9 -12 18 0"/>` : `<g class="eye"><circle cx="${x}" cy="84" r="7" fill="${INK}" stroke="none"/><circle cx="${x + 2.500}" cy="81" r="2.500" fill="#fff" stroke="none"/></g>`;
  const brows = mood === "kind" ? `<path d="M66 66l14 -5M134 66l-14 -5" stroke-width="4"/>` : "";
  const mouth = y => mood === "happy" ? `<path d="M90 ${y}q10 14 20 0z" fill="${RED}" stroke-width="4"/>` : `<path d="M92 ${y}q4 5 8 0q4 5 8 0" stroke-width="4"/>`;
  const blush = `<g fill="${RED}" opacity=".45" stroke="none"><ellipse cx="62" cy="102" rx="8" ry="5"/><ellipse cx="138" cy="102" rx="8" ry="5"/></g>`;
  const head = `<ellipse cx="100" cy="84" rx="51" ry="43" fill="${fur}"/>`;
  const look = {
    fox: {
      back: `<path class="tail" d="M128 170C184 186 204 130 172 92C170 122 152 128 130 138Z" fill="${fur}"/><path class="tail" d="M187 128Q190 108 172 92Q171 108 166 117Q178 118 187 128Z" fill="${pale}"/>`,
      ears: `<path d="M55 66L48 12L92 44ZM145 66L152 12L108 44Z" fill="${fur}"/><path d="M62 50L58 28L76 42ZM138 50L142 28L124 42Z" fill="${INK}" stroke-width="2"/>`,
      face: `<path d="M51 90Q78 84 100 100Q122 84 149 90Q142 127 100 127Q58 127 51 90Z" fill="${pale}" stroke="none"/><ellipse cx="100" cy="84" rx="51" ry="43"/>${blush}<ellipse cx="100" cy="101" rx="6" ry="4.500" fill="${INK}" stroke="none"/>${mouth(109)}`, front: "",
    },
    owl: {
      back: "", ears: `<path d="M58 62L50 22L88 44ZM142 62L150 22L112 44Z" fill="${fur}"/>`,
      face: `<circle cx="78" cy="84" r="23" fill="${pale}"/><circle cx="122" cy="84" r="23" fill="${pale}"/><path d="M92 96h16l-8 ${mood === "happy" ? 17 : 14}z" fill="${ORANGE}" stroke-width="4"/>`,
      front: `<path d="M62 122Q40 140 54 172Q72 164 74 136ZM138 122Q160 140 146 172Q128 164 126 136Z" fill="${fur}"/><path d="M90 146q5 6 10 0q5 6 10 0M90 160q5 6 10 0q5 6 10 0" stroke-width="3.500"/>`,
    },
    rabbit: {
      back: `<circle class="tail" cx="146" cy="162" r="14" fill="${pale}"/>`,
      ears: `<g transform="rotate(-10 78 50)"><ellipse cx="78" cy="26" rx="14" ry="37" fill="${fur}"/><ellipse cx="78" cy="28" rx="5" ry="24" fill="${pale}" stroke="none"/></g><g transform="rotate(10 122 50)"><ellipse cx="122" cy="26" rx="14" ry="37" fill="${fur}"/><ellipse cx="122" cy="28" rx="5" ry="24" fill="${pale}" stroke="none"/></g>`,
      face: `<ellipse cx="100" cy="106" rx="20" ry="14" fill="${pale}" stroke="none"/>${blush}<path d="M95 98h10l-5 6z" fill="${RED}" stroke-width="3"/>${mouth(107)}`, front: "",
    },
  }[kind];
  const size = [0, 0.68, 0.85, 1, 1][stage], onHead = wear && wear !== "scarf" ? WEAR_ART[wear] : "";
  return svg(`<g transform="translate(100 190) scale(${size}) translate(-100 -190)">${look.back}
    ${stage === 4 ? `<rect x="52" y="112" width="96" height="62" rx="18" fill="${ORANGE}"/>` : ""}
    <ellipse cx="100" cy="148" rx="40" ry="40" fill="${fur}"/><ellipse cx="100" cy="154" rx="23" ry="27" fill="${pale}" stroke="none"/>${look.front}
    <path d="M66 186a15 10 0 0 1 30 0zM104 186a15 10 0 0 1 30 0z" fill="${kind === "owl" ? ORANGE : fur}"/>
    ${stage === 4 ? `<path d="M74 120V166M126 120V166" stroke="${ORANGE}" stroke-width="7"/>` : ""}
    <g ${stage === 1 ? `transform="translate(100 120) scale(1.18) translate(-100 -112)"` : ""}>${wear === "scarf" ? WEAR_ART.scarf : ""}${look.ears}${head}${look.face}${eye(78)}${eye(122)}${brows}${onHead}</g></g>`);
}

// One flower for every word met. It opens as the word moves from "just met" to "mastered".
const PETALS = [RED, SUN, "#fff", "#C5B3DA", ORANGE];
function garden() {
  const met = everything().map((w, i) => [w, i]).filter(([w]) => memory(w)).sort(([a], [b]) => step(b) - step(a)).slice(0, innerWidth < 700 ? 18 : 40); // the strongest, as many as fit
  const plant = ([w, i]) => {
    const s = step(w), top = 60 - [10, 16, 26, 36, 44, 50][s] - (i % 3) * 2, r = [0, 0, 0, 3, 5, 6.500][s];
    const leaf = y => `<path d="M10 ${y}q-8 0 -8 -7q8 0 8 7zM10 ${y}q8 0 8 -7q-8 0 -8 7z" fill="#7FD0B0"/>`;
    return `<i><svg viewBox="0 0 20 60"><path d="M10 60V${top}" stroke="#3F8F75" stroke-width="2"/>${leaf(s < 2 ? top + 3 : 50)}${s >= 2 ? leaf(40) : ""}${r ? [0, 72, 144, 216, 288].map(a => `<circle cx="10" cy="${top - r * 0.8}" r="${r * 0.62}" fill="${PETALS[i % 5]}" transform="rotate(${a} 10 ${top})"/>`).join("") + `<circle cx="10" cy="${top}" r="${r * 0.5}" fill="${i % 5 === 1 ? "#B9793F" : "#E2A33D"}"/>` : s === 2 ? `<circle cx="10" cy="${top}" r="2.500" fill="${PETALS[i % 5]}"/>` : ""}</svg></i>`;
  };
  return `<div class="garden" role="img" aria-label="Your garden: ${plural(met.length, "plant")} growing">${met.map(plant).join("")}</div>`;
}

// night, morning, day, evening
const SKIES = [["#5B57AB", "#6F6ABD", "#827CCB", "#5D58AE", "#FFF6D6", "#403D82"], ["#FFE3C2", "#FFC9B5", "#E9A9C4", "#A98BD0", "#FFC857", "#7E66AE"], ["#BFE4F8", "#D5D4F5", "#AFB3EA", "#7F86D3", "#FFD25E", "#5A60B0"], ["#FFCFA8", "#FF9E8A", "#C86F9A", "#75529A", "#FFE08A", "#55397A"]];
const skyNow = (hour = new Date().getHours()) => SKIES[hour < 5 || hour >= 20 ? 0 : hour < 11 ? 1 : hour < 17 ? 2 : 3];
function hero(line) {
  return `<section class="hero" aria-label="${escapeText(petName())}">${scene(0, false, skyNow())}${garden()}
    <button type="button" id="pet" aria-label="Tap ${escapeText(petName())} for a word">${petArt()}</button><p class="bubble" role="status">${line}</p></section>`;
}
function growth() {
  const stage = petStage(state.xp), goal = GROW[stage + 1];
  return goal ? `<progress max="${goal - GROW[stage]}" value="${state.xp - GROW[stage]}" aria-label="Growth"></progress><span>${goal - state.xp} points until ${stage ? "it grows" : "it hatches"}</span>` : "<span>Fully grown, and ready for any trail</span>";
}
// Tapping the pet brings up a word to remember, weakest first.
function wakePet() {
  $("#pet").onclick = () => {
    const pet = $("#pet"), met = [...ALL, ...state.mine].filter(memory).sort((a, b) => step(a) - step(b)).slice(0, 8), w = pick(met.length ? met : ALL);
    pet.innerHTML = petArt(undefined, undefined, "happy");
    pet.classList.remove("hop"); void pet.offsetWidth; pet.classList.add("hop");
    $(".bubble").innerHTML = petStage(state.xp) ? `<b>${w.word}</b>: ${w.meaning}` : "Something moved inside. Finish a level to help it hatch.";
    if (petStage(state.xp)) say(w.word); else chime(523, 659);
    const t = setTimeout(() => { pet.innerHTML = petArt(); }, 1600);
    cleanup.push(() => clearTimeout(t));
  };
}

function petPage() {
  const { pet } = state, stage = petStage(state.xp), stars = starCount();
  const choice = (key, value, inside, label, locked) => `<button type="button" data-set="${key}" data-value="${value}" aria-pressed="${String(pet[key]) === String(value)}" ${locked ? "disabled" : ""}>${inside}<span>${label}</span></button>`;
  app.innerHTML = `<a class="back" href="#/">${icon("back")}Back to the trail</a><h1>${escapeText(petName())}</h1>
    ${hero(stage ? "How do I look?" : "Not hatched yet, but you can already choose who is inside.")}<p class="growth">${growth()}</p>
    <label class="name">${icon("pencil")}Name<input id="name" maxlength="16" placeholder="Choose a name" autocomplete="off" spellcheck="false" value="${escapeText(pet.name)}"></label>
    <section><h2>${icon("paw")}Animal</h2><div class="closet">${Object.entries(PET_KINDS).map(([k, t]) => choice("kind", k, petArt({ ...pet, kind: k, wear: "" }, 2), t)).join("")}</div></section>
    <section><h2>${icon("brush")}Colour</h2><div class="closet swatches">${PET_COLOURS.map(([t, c], i) => choice("colour", i, `<i style="background:${c}"></i>`, t)).join("")}</div></section>
    <section><h2>${icon("star")}Things to wear</h2><p>You have ${plural(stars, "star")}. Earn more on the trail to open the rest.</p>
      <div class="closet">${choice("wear", "", `<i class="none">${icon("close")}</i>`, "Nothing")}${WEAR.map(([id, need]) => choice("wear", id, petArt({ ...pet, wear: id }, 3), need > stars ? `${icon("lock")}${need} stars` : id[0].toUpperCase() + id.slice(1), need > stars)).join("")}</div></section>`;
  wakePet();
  $("#name").oninput = e => { pet.name = e.target.value.trim(); save(); $("h1").textContent = petName(); };
  $$("[data-set]").forEach(b => { b.onclick = () => {
    const { set, value } = b.dataset;
    pet[set] = set === "colour" ? +value : value;
    save(); chime(659, 880);
    const y = scrollY;
    petPage();
    window.scrollTo(0, y);
    $(`[data-set="${set}"][data-value="${value}"]`).focus({ preventScroll: true });
  }; });
}
