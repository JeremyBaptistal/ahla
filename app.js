// Ahla: a small Lebanese Arabic learning app. No build step, no dependencies.

const APP_VERSION = "8"; // shown in Settings, so you can check your phone has the latest
const KEY = "ahla-progress-v1";
const DAY_MS = 86400000;
const LESSON_SIZE = 6;
const REVIEW_MAX = 20;
// Days until the next review, by box. Right answer → next box, wrong → box 1.
const INTERVALS = [0, 1, 3, 7, 14, 30, 60, 120];

const ALL_CARDS = UNITS.flatMap(u => u.cards);
const CARD = Object.fromEntries(ALL_CARDS.map(c => [c.id, c]));
const $app = document.getElementById("app");
const $sheet = document.getElementById("sheet");

// ---------- Saved progress ----------
function defaults() {
  return { cards: {}, known: {}, days: [], settings: { tr: true, rate: 0.75, autoplay: true } };
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) { const d = defaults(); return { ...d, ...s, settings: { ...d.settings, ...s.settings } }; }
  } catch (e) {}
  return defaults();
}
let S = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(S));

const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / DAY_MS);
function markPracticed() {
  if (!S.days.includes(today())) { S.days.push(today()); S.days = S.days.slice(-400); }
  save();
}
function streak() {
  let d = today(), n = 0;
  if (!S.days.includes(d)) d--;
  while (S.days.includes(d)) { n++; d--; }
  return n;
}
const isLearned = c => !!S.cards[c.id];
const dueCards = () => ALL_CARDS.filter(c => S.cards[c.id] && S.cards[c.id].due <= today());
function grade(card, right) {
  const st = S.cards[card.id];
  if (!st) return;
  st.box = right ? Math.min(st.box + 1, INTERVALS.length - 1) : 1;
  st.due = today() + INTERVALS[st.box];
}

// ---------- Helpers ----------
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

function tag(c) {
  if (c.to) return ` <span class="tag ${c.to}">to a ${c.to === "m" ? "man" : "woman"}</span>`;
  if (c.says) return ` <span class="tag ${c.says}">${c.says === "m" ? "man" : "woman"} speaking</span>`;
  return "";
}
const trHtml = (c, cls = "tr") => S.settings.tr ? `<div class="${cls}">${esc(c.tr)}</div>` : "";

function toast(msg, ms = 3500) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.remove("hidden");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add("hidden"), ms);
}

// ---------- Speech ----------
// Three ways to read a phrase (chosen in Settings):
//   ar:      an Arabic voice reads the vowel-marked spelling from voice.js
//   es / fr: a Spanish or French voice reads a phonetic spelling of the transliteration
// rec: real recordings (Mimi, Lebanese voice from ElevenLabs) from audio/; falls back to the Arabic voice.
const AUDIO_FILES = typeof AUDIO === "object" ? AUDIO : {};
const MODES = {
  rec: { label: "Mimi", rec: true },
  ar: { label: "Arabic", lang: "ar", install: "Arabe" },
  es: { label: "Spanish", lang: "es", install: "Espagnol" },
  fr: { label: "French", lang: "fr", install: "Français" },
};
const SAMPLE_TR = "marhaba, kifak? ana mne7, el 7amdella. badde 2ahwe";
const SAMPLE_PLAIN = "مرحبا، كيفك؟ أنا منيح، الحمد لله. بدي قهوة";
const SAMPLE_MARKED = "مَرْحَبا، كِيفَكْ؟ أَنا مْنِيحْ، الحَمْدِلّا. بَدِّي أَهْوِه";
const GOOD_VOICE = /premium|enhanced|amélior|siri|neural|natural/i;
// Lebanese Arabic voices first; Latin American Spanish (softer j, closer to Arabic h).
const PREFERRED = { ar: /lb/i, es: /mx|us|419|co|ar/i, fr: /fr-fr/i };
const mode = () => (MODES[S.settings.pron] ? S.settings.pron : "rec");

function voicesFor(m) {
  if (MODES[m].rec || !("speechSynthesis" in window)) return [];
  return speechSynthesis.getVoices()
    .filter(v => v.lang && v.lang.toLowerCase().startsWith(MODES[m].lang))
    .sort((a, b) => (GOOD_VOICE.test(b.name) - GOOD_VOICE.test(a.name)) || (PREFERRED[m].test(b.lang) - PREFERRED[m].test(a.lang)));
}
function voiceFor(m) {
  const want = (S.settings.voices || {})[m] || (m === "ar" ? S.settings.voice : null);
  const vs = voicesFor(m);
  return vs.find(v => v.voiceURI === want) || vs[0] || null;
}
const hasVoice = () => mode() === "rec" || !!(voiceFor(mode()) || voiceFor("ar"));
if ("speechSynthesis" in window) {
  speechSynthesis.getVoices();
  speechSynthesis.onvoiceschanged = () => { if (view.name === "settings") render(); };
}
const player = new Audio();
function playFile(src) {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  player.pause();
  player.src = src;
  player.playbackRate = S.settings.rate / 0.75;
  player.play().catch(() => {});
}
function speakWith(voice, text) {
  if (!voice || !text) return;
  player.pause();
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice; u.lang = voice.lang; u.rate = S.settings.rate;
  speechSynthesis.speak(u);
}
function noVoice(m) {
  if (noVoice[m]) return;
  noVoice[m] = true;
  toast(`No ${MODES[m].label} voice found. iPhone: Réglages → Accessibilité → Contenu énoncé → Voix → ${MODES[m].install}.`);
}
// Arabic text as is (letters, tests).
function speak(text) {
  if (!("speechSynthesis" in window)) return;
  const v = voiceFor("ar");
  if (!v) return noVoice("ar");
  speakWith(v, text.replace(/\.\.\./g, "").replace(/[٠-٩]+/g, ""));
}
// A phrase, read the way chosen in Settings.
function speakPhrase(tr, ar, m = mode()) {
  if (m === "rec") {
    const file = AUDIO_FILES[sayKey(tr)];
    if (file) return playFile(file);
    m = "ar"; // no recording for this one: use the phone's Arabic voice
  }
  if (!("speechSynthesis" in window)) return;
  if (m !== "ar") {
    const v = voiceFor(m);
    if (v) return speakWith(v, phonetic(tr, m));
    noVoice(m);
  }
  speak(sayFor(tr, ar));
}
const sayCard = c => speakPhrase(c.tr, c.speak || c.ar);

// ---------- Router ----------
let view = { name: "home" };
function go(name, data = {}) { view = { name, ...data }; render(); window.scrollTo(0, 0); }
function render() {
  const r = { home, unit, lesson, alphabet, settings, done }[view.name];
  $app.innerHTML = r();
}

// Every button uses data-act="name" (+ data-arg). One listener for the whole app.
const ACTIONS = {};
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const fn = ACTIONS[el.dataset.act];
  if (fn) fn(el.dataset.arg, el);
});

// ---------- Home ----------
function home() {
  const due = dueCards().length;
  const learned = Object.keys(S.cards).length;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  const firstUnit = UNITS.find(u => u.cards.some(c => !isLearned(c)));

  let hero;
  if (due > 0) {
    hero = `<h2>${due} phrase${due > 1 ? "s" : ""} to review</h2><p>Keep them fresh before you forget them.</p>
      <button class="btn" data-act="review">Review now</button>`;
  } else if (firstUnit) {
    hero = `<h2>${learned ? "All caught up!" : "Ahla w sahla! 👋"}</h2>
      <p>${learned ? "Learn something new:" : "Start with the basics:"} ${esc(firstUnit.title)}</p>
      <button class="btn" data-act="openUnit" data-arg="${firstUnit.id}">Continue</button>`;
  } else {
    hero = `<h2>You learned everything! 🎉</h2><p>Practice to keep it all in your head.</p>
      <button class="btn" data-act="practiceAll">Practice</button>`;
  }

  const known = Object.values(S.known).filter(Boolean).length;
  return `
    <div class="topbar">
      <div class="brand"><h1>Ahla</h1><span class="ar">أهلا</span></div>
      <div style="display:flex;gap:8px;align-items:center">
        <span class="pill">🔥 ${streak()}</span>
        <button class="icon-btn" data-act="settings" aria-label="Settings">⚙️</button>
      </div>
    </div>
    ${isIOS && !standalone ? `<div class="install">📲 <b>Install the app:</b> tap <b>Share</b> ⬆️ then <b>Add to Home Screen</b>.</div>` : ""}
    <div class="hero"><div class="deco ar">ع</div>${hero}</div>

    <div class="section-title">Alphabet</div>
    <button class="card unit" data-act="alphabet">
      <span class="emoji ar">أ ب</span>
      <span class="body"><div class="name">Letters</div>
        <div class="progress"><div style="width:${known / LETTERS.length * 100}%"></div></div>
        <div class="count">${known} / ${LETTERS.length} letters known</div></span>
    </button>

    ${LEVELS.map(L => `
    <div class="section-title">Level ${L.n} · ${esc(L.title)}</div>
    ${UNITS.filter(u => u.level === L.n).map(u => {
      const n = u.cards.filter(isLearned).length;
      return `<button class="card unit" data-act="openUnit" data-arg="${u.id}">
        <span class="emoji">${u.emoji}</span>
        <span class="body"><div class="name">${esc(u.title)}</div>
          <div class="progress"><div style="width:${n / u.cards.length * 100}%"></div></div>
          <div class="count">${n} / ${u.cards.length} learned</div></span>
      </button>`;
    }).join("")}`).join("")}
  `;
}

// A grammar table (e.g. a verb conjugation). Tap a row to hear it.
function tableHtml(t) {
  return `<div class="card gtable">
    <div class="gtitle">${esc(t.title)}</div>
    ${t.rows.map(([ar, tr, en]) => `
      <button class="grow" data-act="sayPhrase" data-arg="${esc(tr)}" data-ar="${esc(ar)}">
        <span class="gen">${esc(en)}</span>
        ${S.settings.tr ? `<span class="tr">${esc(tr)}</span>` : ""}
        <span class="ar">${esc(ar)}</span>
      </button>`).join("")}
  </div>`;
}

// ---------- Unit page ----------
function unit() {
  const u = UNITS.find(x => x.id === view.id);
  const remaining = u.cards.filter(c => !isLearned(c)).length;
  return `
    <div class="topbar">
      <button class="icon-btn back" data-act="home">‹</button>
      <h2 style="flex:1;margin-left:12px">${u.emoji} ${esc(u.title)}</h2>
    </div>
    ${u.intro ? `<div class="note">${esc(u.intro)}</div>` : ""}
    ${u.table ? `<div class="section-title">Grammar · tap to listen</div>${tableHtml(u.table)}` : ""}
    <div class="stack" style="margin-top:16px">
      ${remaining ? `<button class="btn btn-primary" data-act="startLesson" data-arg="${u.id}">
          ${remaining === u.cards.length ? "Start lesson" : `Learn ${Math.min(LESSON_SIZE, remaining)} new phrases`}</button>` : ""}
      ${u.cards.some(isLearned) ? `<button class="btn btn-secondary" data-act="practiceUnit" data-arg="${u.id}">Practice this unit</button>` : ""}
    </div>

    <div class="section-title">Phrases · tap to listen</div>
    <div class="card" style="padding:4px 14px">
      ${u.cards.map(c => `
        <button class="phrase" data-act="say" data-arg="${c.id}">
          <span class="txt">
            <span class="ar">${esc(c.ar)}</span>
            <span class="meta"><span>${esc(c.en)}${tag(c)}</span>${S.settings.tr ? `<span class="tr">${esc(c.tr)}</span>` : ""}</span>
            ${c.note ? `<div class="muted" style="font-size:14px;margin-top:4px">${esc(c.note)}</div>` : ""}
          </span>
          <span class="speak-mini">🔊</span>
        </button>`).join("")}
    </div>

    ${u.dialogue ? `
      <div class="section-title">Conversation · tap a line</div>
      <div class="card dialogue">
        ${u.dialogue.map(([who, ar, tr, en]) => `
          <button class="line ${who}" data-act="sayPhrase" data-arg="${esc(tr)}" data-ar="${esc(ar)}">
            <span class="who">${who}</span>
            <span style="flex:1"><div class="ar">${esc(ar)}</div>
              ${S.settings.tr ? `<div class="tr" style="font-size:15px">${esc(tr)}</div>` : ""}
              <div class="muted" style="font-size:15px">${esc(en)}</div></span>
          </button>`).join("")}
      </div>` : ""}
  `;
}

// ---------- Lessons & quizzes ----------
// A session is a list of steps: "teach" steps show a new phrase, "q" steps ask a question.
let session = null;

function makeQuestion(card, pool) {
  const types = ["ar2en", "en2ar", "ar2en"];
  if (hasVoice()) types.push("listen");
  const type = pick(types);
  let others = shuffle(pool.filter(c => c.id !== card.id && c.en !== card.en && c.ar !== card.ar));
  if (others.length < 3) others = others.concat(shuffle(ALL_CARDS.filter(c => c.id !== card.id && c.en !== card.en && c.ar !== card.ar && !others.includes(c))));
  const opts = shuffle([card, ...others.slice(0, 3)]);
  return { kind: "q", type, card, opts };
}

function startSession(steps, mode, extra = {}) {
  session = { steps, i: 0, mode, right: 0, wrong: 0, answered: false, firstTry: {}, ...extra };
  go("lesson");
  autoplay();
}
function autoplay() {
  const s = session && session.steps[session.i];
  if (!s || !S.settings.autoplay) return;
  if (s.kind === "teach") sayCard(s.card);
  if (s.kind === "q" && (s.type === "ar2en" || s.type === "listen")) sayCard(s.card);
  if (s.kind === "lq") speak(s.letter.l === "ء" ? "همزة" : s.letter.l);
}

ACTIONS.startLesson = id => {
  const u = UNITS.find(x => x.id === id);
  const cards = u.cards.filter(c => !isLearned(c)).slice(0, LESSON_SIZE);
  const steps = cards.map(c => ({ kind: "teach", card: c }));
  if (u.table && !u.cards.some(isLearned)) steps.unshift({ kind: "intro", unit: u });
  // Quiz each new phrase twice, in a mixed order.
  shuffle(cards).concat(shuffle(cards)).forEach(c => steps.push(makeQuestion(c, u.cards)));
  startSession(steps, "lesson", { newCards: cards, unitId: id });
};
ACTIONS.practiceUnit = id => {
  const u = UNITS.find(x => x.id === id);
  const cards = shuffle(u.cards.filter(isLearned)).slice(0, 12);
  startSession(cards.map(c => makeQuestion(c, u.cards)), "practice", { unitId: id });
};
ACTIONS.review = () => {
  const cards = shuffle(dueCards()).slice(0, REVIEW_MAX);
  startSession(cards.map(c => makeQuestion(c, UNITS.find(u => u.id === c.unit).cards)), "review");
};
ACTIONS.practiceAll = () => {
  const cards = shuffle(ALL_CARDS.filter(isLearned)).slice(0, 15);
  startSession(cards.map(c => makeQuestion(c, UNITS.find(u => u.id === c.unit).cards)), "practice");
};

function lesson() {
  const s = session.steps[session.i];
  const pct = session.i / session.steps.length * 100;
  let body = "";

  if (s.kind === "intro") {
    const u = s.unit;
    body = `
      <div class="prompt-label">How it works</div>
      ${u.intro ? `<div class="note" style="font-size:16px">${esc(u.intro)}</div>` : ""}
      <div style="margin-top:12px">${tableHtml(u.table)}</div>
      <div class="bottom"><button class="btn btn-primary" data-act="next">Let's practice</button></div>`;
  } else if (s.kind === "teach") {
    const c = s.card;
    body = `
      <div class="prompt-label">New phrase</div>
      <div class="card teach">
        <div class="big-ar ar">${esc(c.ar)}</div>
        ${trHtml(c, "big-tr tr")}
        <div class="big-en" style="margin-top:10px">${esc(c.en)}</div>
        <div style="margin-top:6px">${tag(c)}</div>
        <button class="speak" data-act="say" data-arg="${c.id}">🔊</button>
      </div>
      ${c.note ? `<div class="note" style="margin-top:12px">💡 ${esc(c.note)}</div>` : ""}
      <div class="bottom"><button class="btn btn-primary" data-act="next">Got it</button></div>`;
  } else if (s.kind === "q") {
    const c = s.card;
    let prompt;
    if (s.type === "ar2en") prompt = `<div class="prompt-label">What does this mean?</div>
      <div class="card teach"><div class="big-ar ar">${esc(c.ar)}</div>${trHtml(c, "big-tr tr")}
      <button class="speak" data-act="say" data-arg="${c.id}">🔊</button></div>`;
    else if (s.type === "en2ar") prompt = `<div class="prompt-label">How do you say…</div>
      <div class="card teach"><div class="big-en">${esc(c.en)}</div><div style="margin-top:6px">${tag(c)}</div></div>`;
    else prompt = `<div class="prompt-label">What do you hear?</div>
      <button class="speak big" data-act="say" data-arg="${c.id}">🔊</button>`;

    const showAr = s.type !== "ar2en";
    const choices = s.opts.map((o, k) => {
      let cls = "choice";
      if (session.answered) { if (o.id === c.id) cls += " correct"; else if (k === session.picked) cls += " wrong"; }
      const inner = showAr
        ? `<span class="ar">${esc(o.ar)}</span>${s.type === "en2ar" && S.settings.tr ? `<span class="tr">${esc(o.tr)}</span>` : ""}${s.type === "listen" && session.answered ? `<span class="muted" style="font-size:14px">${esc(o.en)}</span>` : ""}`
        : `${esc(o.en)}${o.to || o.says ? tag(o) : ""}`;
      return `<button class="${cls}" data-act="answer" data-arg="${k}" ${session.answered ? "disabled" : ""}>${inner}</button>`;
    }).join("");

    let fb = "";
    if (session.answered) {
      const good = s.opts[session.picked].id === c.id;
      fb = `<div class="feedback ${good ? "good" : "bad"}">
        <div class="msg">${good ? pick(["Brava! 🎉", "Tamam! ✅", "Yalla, nice! 💪", "Perfect! ✨"]) : "Not quite"}</div>
        <div class="answer"><span class="ar">${esc(c.ar)}</span> · <span class="tr">${esc(c.tr)}</span> · ${esc(c.en)}</div>
        <button class="btn btn-primary" data-act="next">Continue</button></div>`;
    }
    body = `${prompt}<div class="choices">${choices}</div>${fb}`;
  } else if (s.kind === "lq") {
    const L = s.letter;
    const choices = s.opts.map((o, k) => {
      let cls = "choice";
      if (session.answered) { if (o === L) cls += " correct"; else if (k === session.picked) cls += " wrong"; }
      return `<button class="${cls}" data-act="answer" data-arg="${k}" ${session.answered ? "disabled" : ""}>${esc(o.tr)}</button>`;
    }).join("");
    let fb = "";
    if (session.answered) {
      const good = s.opts[session.picked] === L;
      fb = `<div class="feedback ${good ? "good" : "bad"}">
        <div class="msg">${good ? "Correct! ✅" : "Not quite"}</div>
        <div class="answer"><span class="ar">${L.l}</span> is <b>${esc(L.name)}</b> (${esc(L.tr)}): ${esc(L.sound)}</div>
        <button class="btn btn-primary" data-act="next">Continue</button></div>`;
    }
    body = `<div class="prompt-label">Which sound is this letter?</div>
      <div class="card teach"><div class="big-ar ar" style="font-size:60px">${s.form}</div>
      <div class="muted">${s.formName} form</div></div>
      <div class="choices" style="grid-template-columns:1fr 1fr">${choices}</div>${fb}`;
  }

  return `
    <div class="quiz-head">
      <button class="icon-btn" data-act="quit" aria-label="Quit">✕</button>
      <div class="progress"><div style="width:${pct}%"></div></div>
    </div>
    <div class="stage ${s.kind === "q" || s.kind === "lq" ? "quiz" : ""} ${session.answered ? "answered" : ""}">${body}</div>`;
}

ACTIONS.answer = k => {
  if (session.answered) return;
  const s = session.steps[session.i];
  session.answered = true;
  session.picked = +k;
  const right = s.kind === "lq" ? s.opts[k] === s.letter : s.opts[k].id === s.card.id;
  const key = s.kind === "lq" ? s.letter.l : s.card.id;
  if (!(key in session.firstTry)) session.firstTry[key] = right;
  if (right) session.right++;
  else {
    session.wrong++;
    // Ask again later in this session (as a fresh question).
    if (s.kind === "q") session.steps.push(makeQuestion(s.card, s.opts.concat(UNITS.find(u => u.id === s.card.unit).cards)));
    if (navigator.vibrate) navigator.vibrate(80);
  }
  render();
  if (s.kind === "q") sayCard(s.card);
};

ACTIONS.next = () => {
  session.i++;
  session.answered = false;
  if (session.i >= session.steps.length) return finish();
  render();
  autoplay();
};

ACTIONS.quit = () => {
  if (session.i === 0 || confirm("Quit this lesson? Progress in this lesson won't be saved.")) { session = null; go("home"); }
};

function finish() {
  const sess = session;
  if (sess.mode === "lesson") {
    sess.newCards.forEach(c => { S.cards[c.id] = { box: 1, due: today() + INTERVALS[1] }; });
  } else if (sess.mode === "review") {
    Object.entries(sess.firstTry).forEach(([id, right]) => grade(CARD[id], right));
  } else if (sess.mode === "letters") {
    // Three right answers in a row for a letter = you know it.
    Object.entries(sess.firstTry).forEach(([l, right]) => {
      S.letterStreak = S.letterStreak || {};
      S.letterStreak[l] = right ? (S.letterStreak[l] || 0) + 1 : 0;
      if (S.letterStreak[l] >= 3) S.known[l] = true;
      if (!right) S.known[l] = false;
    });
  }
  markPracticed();
  go("done", { sess });
}

function done() {
  const s = view.sess;
  const total = Object.keys(s.firstTry).length;
  const firstRight = Object.values(s.firstTry).filter(Boolean).length;
  const pct = total ? Math.round(firstRight / total * 100) : 100;
  const title = pct === 100 ? "Perfect! 3ashet!" : pct >= 70 ? "Brava!" : "Good effort!";
  return `
    <div class="done">
      <div class="emoji">${pct === 100 ? "🏆" : pct >= 70 ? "🎉" : "💪"}</div>
      <h2>${title}</h2>
      <div class="muted">${s.mode === "lesson" ? `You learned ${s.newCards.length} new phrases. They'll come back tomorrow for review.` : "Practice done."}</div>
      <div class="stats">
        <div class="card"><b>${pct}%</b><span class="muted">first try</span></div>
        <div class="card"><b>🔥 ${streak()}</b><span class="muted">day streak</span></div>
      </div>
      <div class="stack">
        ${s.unitId && UNITS.find(u => u.id === s.unitId).cards.some(c => !isLearned(c))
          ? `<button class="btn btn-primary" data-act="startLesson" data-arg="${s.unitId}">Next lesson</button>` : ""}
        <button class="btn ${s.unitId && UNITS.find(u => u.id === s.unitId).cards.some(c => !isLearned(c)) ? "btn-secondary" : "btn-primary"}" data-act="home">Home</button>
      </div>
    </div>`;
}

// ---------- Alphabet ----------
const ZWJ = "‍";
function letterForms(L) {
  if (L.noForms) return [["Alone", L.l]];
  if (L.endOnly) return [["Alone", L.l], ["End", ZWJ + L.l]];
  if (L.nc) return [["Alone", L.l], ["Start", L.l], ["Middle", ZWJ + L.l], ["End", ZWJ + L.l]];
  return [["Alone", L.l], ["Start", L.l + ZWJ], ["Middle", ZWJ + L.l + ZWJ], ["End", ZWJ + L.l]];
}

function alphabet() {
  const known = Object.values(S.known).filter(Boolean).length;
  return `
    <div class="topbar">
      <button class="icon-btn back" data-act="home">‹</button>
      <h2 style="flex:1;margin-left:12px">Alphabet</h2>
      <span class="pill">${known}/${LETTERS.length}</span>
    </div>
    <div class="note">Tap a letter to see its 4 shapes and hear it. Mark the ones you already know: the quiz focuses on the others.
      Get a letter right 3 times in a row and it's marked known automatically.</div>
    <div class="stack" style="margin:16px 0">
      <button class="btn btn-primary" data-act="letterQuiz">Practice letters</button>
    </div>
    <div class="letters">
      ${LETTERS.map((L, i) => `<button class="letter ${S.known[L.l] ? "known" : ""}" data-act="letter" data-arg="${i}">
        <span class="ar">${L.l}</span><small>${esc(L.tr)}</small></button>`).join("")}
    </div>`;
}

ACTIONS.letter = i => {
  const L = LETTERS[i];
  $sheet.innerHTML = `<div class="panel">
    <div style="display:flex;align-items:center;gap:14px">
      <span class="ar" style="font-size:56px">${L.l}</span>
      <div style="flex:1"><h2>${esc(L.name)}</h2><div class="tr">${esc(L.tr)}</div></div>
      <button class="speak" data-act="speakText" data-arg="${L.l === "ء" ? "همزة" : L.l}">🔊</button>
    </div>
    <p>${esc(L.sound)}</p>
    ${L.leb ? `<div class="note">🇱🇧 ${esc(L.leb)}</div>` : ""}
    <div class="forms">${letterForms(L).map(([n, f]) => `<div><span class="ar">${f}</span><small>${n}</small></div>`).join("")}</div>
    ${L.nc ? `<div class="muted" style="font-size:14px;margin-bottom:12px">This letter never connects to the letter after it.</div>` : ""}
    <div class="stack">
      <button class="btn ${S.known[L.l] ? "btn-secondary" : "btn-primary"}" data-act="toggleKnown" data-arg="${i}">
        ${S.known[L.l] ? "Mark as not known" : "I know this letter ✓"}</button>
      <button class="btn btn-secondary" data-act="closeSheet">Close</button>
    </div></div>`;
  $sheet.classList.remove("hidden");
};
ACTIONS.toggleKnown = i => { const L = LETTERS[i]; S.known[L.l] = !S.known[L.l]; save(); ACTIONS.closeSheet(); render(); };
ACTIONS.closeSheet = () => $sheet.classList.add("hidden");
$sheet.addEventListener("click", e => { if (e.target === $sheet) ACTIONS.closeSheet(); });

ACTIONS.letterQuiz = () => {
  const unknown = LETTERS.filter(L => !S.known[L.l]);
  const steps = [];
  for (let n = 0; n < 12; n++) {
    const L = unknown.length && Math.random() < 0.75 ? pick(unknown) : pick(LETTERS);
    const [formName, form] = pick(letterForms(L));
    const wrong = shuffle(LETTERS.filter(o => o.tr !== L.tr)).slice(0, 3);
    steps.push({ kind: "lq", letter: L, form, formName, opts: shuffle([L, ...wrong]) });
  }
  startSession(steps, "letters");
};

// ---------- Settings ----------
function settings() {
  const st = S.settings;
  return `
    <div class="topbar">
      <button class="icon-btn back" data-act="home">‹</button>
      <h2 style="flex:1;margin-left:12px">Settings</h2>
    </div>
    <div class="card" style="padding:4px 16px">
      <div class="row"><div><b>Show transliteration</b><div class="muted" style="font-size:14px">e.g. "kifak". Turn off to train your reading.</div></div>
        <button class="switch ${st.tr ? "on" : ""}" data-act="toggleSetting" data-arg="tr"></button></div>
      <div class="row"><div><b>Play audio automatically</b></div>
        <button class="switch ${st.autoplay ? "on" : ""}" data-act="toggleSetting" data-arg="autoplay"></button></div>
      <div class="row"><div><b>Voice speed</b></div>
        <div class="seg">${[[0.55, "Slow"], [0.75, "Normal"], [0.95, "Fast"]].map(([r, n]) =>
          `<button class="${st.rate === r ? "on" : ""}" data-act="rate" data-arg="${r}">${n}</button>`).join("")}</div></div>
    </div>
    <div class="section-title">Pronunciation</div>
    <div class="card" style="padding:12px 16px 4px">
      <b>Read phrases with</b>
      <div class="seg" style="margin:10px 0 6px">${Object.entries(MODES).map(([k, m]) =>
        `<button style="flex:1;padding:6px 4px" class="${mode() === k ? "on" : ""}" data-act="setMode" data-arg="${k}">${m.rec ? "🎙 " : ""}${m.label}</button>`).join("")}</div>
      <div class="muted" style="font-size:14px;margin-bottom:6px">🎙 Mimi: real recordings of a Lebanese voice from Beirut (best). The others use your phone's voices: Arabic reads the script, Spanish and French read a phonetic spelling.</div>
      <div class="row" style="border-top:1px solid var(--line)"><b>Compare</b></div>
      ${[
        ["rec", "🎙 Mimi (recorded, Lebanese)", "مرحبا، كيفك؟", true],
        ["plain", "Arabic, no vowel marks", SAMPLE_PLAIN, true],
        ["ar", "Arabic, vowel marks", SAMPLE_MARKED, true],
        ["es", "Spanish voice", phonetic(SAMPLE_TR, "es"), false],
        ["fr", "French voice", phonetic(SAMPLE_TR, "fr"), false],
      ].map(([k, label, text, isAr]) => `
        <div class="row"><div style="min-width:0"><b>${label}</b>
          <div class="muted ${isAr ? "ar" : ""}" style="font-size:14px;${isAr ? "text-align:left" : ""}">${esc(text)}</div></div>
          <button class="speak" style="width:44px;height:44px;font-size:18px;flex:none" data-act="testMode" data-arg="${k}">▶</button></div>`).join("")}
    </div>
    ${MODES[mode()].rec ? "" : `
    <div class="section-title">${MODES[mode()].label} voices · ▶ to hear, tap a name to choose</div>
    <div class="card" style="padding:4px 16px">
      ${voicesFor(mode()).map((v, i) => `
        <div class="row">
          <button style="flex:1;text-align:left" data-act="pickVoice" data-arg="${i}">
            <b>${voiceFor(mode()) && v.voiceURI === voiceFor(mode()).voiceURI ? "✅ " : ""}${esc(v.name)}</b>
            <div class="muted" style="font-size:14px">${esc(v.lang)}${GOOD_VOICE.test(v.name) ? " · high quality" : ""}</div>
          </button>
          <button class="speak" style="width:44px;height:44px;font-size:18px" data-act="testVoice" data-arg="${i}">▶</button>
        </div>`).join("") || `<div class="row muted">No ${MODES[mode()].label} voice on this device.</div>`}
    </div>
    <div class="note" style="margin-top:10px">💡 More voices: iPhone Réglages → Accessibilité → Contenu énoncé → Voix → ${MODES[mode()].install}. Download one marked "améliorée" or "Premium", then come back here.</div>
    `}
    <div class="stack" style="margin-top:24px">
      <button class="btn btn-secondary" style="color:var(--red)" data-act="reset">Reset all progress</button>
    </div>
    <div class="muted" style="text-align:center;font-size:13px;margin-top:18px">Ahla · version ${APP_VERSION}</div>`;
}
ACTIONS.toggleSetting = k => { S.settings[k] = !S.settings[k]; save(); render(); };
const sampleFor = m => (m === "ar" ? SAMPLE_MARKED : phonetic(SAMPLE_TR, m));
ACTIONS.testVoice = i => speakWith(voicesFor(mode())[i], sampleFor(mode()));
ACTIONS.pickVoice = i => {
  const v = voicesFor(mode())[i];
  S.settings.voices = { ...(S.settings.voices || {}), [mode()]: v.voiceURI };
  save(); render(); speakWith(v, sampleFor(mode()));
};
ACTIONS.setMode = k => { S.settings.pron = k; save(); render(); ACTIONS.testMode(k); };
ACTIONS.testMode = k => {
  if (k === "rec") speakPhrase("marhaba, kifak?", "", "rec");
  else if (k === "plain") speak(SAMPLE_PLAIN);
  else if (k === "ar") speak(SAMPLE_MARKED);
  else speakPhrase(SAMPLE_TR, SAMPLE_MARKED, k);
};
ACTIONS.sayPhrase = (tr, el) => speakPhrase(tr, el.dataset.ar);
ACTIONS.rate = r => { S.settings.rate = +r; save(); render(); speak("مرحبا"); };
ACTIONS.reset = () => { if (confirm("Delete all your progress? This can't be undone.")) { S = defaults(); save(); go("home"); } };

// ---------- Simple navigation actions ----------
ACTIONS.home = () => { session = null; go("home"); };
ACTIONS.settings = () => go("settings");
ACTIONS.alphabet = () => go("alphabet");
ACTIONS.openUnit = id => go("unit", { id });
ACTIONS.say = id => sayCard(CARD[id]);
ACTIONS.speakText = t => speak(t);

render();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js");
