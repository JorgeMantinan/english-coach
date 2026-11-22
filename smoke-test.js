// Smoke test: load data + games logic in Node with minimal browser mocks
global.window = global;
global.localStorage = {
  _d: {},
  getItem(k) { return this._d[k] ?? null; },
  setItem(k, v) { this._d[k] = String(v); }
};
global.speechSynthesis = { getVoices: () => [], cancel: () => {}, speak: () => {} };
global.SpeechSynthesisUtterance = function () {};

const fs = require("fs");
const path = require("path");
const base = path.join(__dirname, "js");
function load(f) {
  const code = fs.readFileSync(path.join(base, f), "utf8");
  eval(code);
}
load("data/phrasal-verbs.js");
load("data/connectors.js");
load("data/tech-vocab.js");
load("data/meetings.js");
load("data/listening.js");
load("data/interview.js");
load("data/grammar.js");
load("data/false-friends.js");
load("data/idioms.js");
load("data/collocations.js");
load("data/business-email.js");
load("data/reading.js");
load("data/numbers-dates.js");
load("data/hr-vocab.js");
load("data/tech-stack.js");
load("data/daily-life.js");
load("data/reductions.js");
load("data/daily-words.js");
load("data/pronunciation.js");
load("exams.js");
load("speech.js");
load("sfx.js");
load("storage.js");
load("games.js");
load("pronunciation.js"); // wraps Games.render — must come after games.js
load("reports.js");

const assert = (cond, msg) => { if (!cond) { console.error("FAIL:", msg); process.exitCode = 1; } else console.log("ok:", msg); };

assert(window.PHRASAL_VERBS.length >= 140, `phrasal verbs: ${window.PHRASAL_VERBS.length}`);
assert(window.CONNECTORS.length >= 65, `connectors: ${window.CONNECTORS.length}`);
assert(window.TECH_VOCAB.length >= 150, `tech vocab: ${window.TECH_VOCAB.length}`);
assert(window.MEETINGS.length >= 20, `meetings: ${window.MEETINGS.length}`);
assert(window.LISTENING.length >= 75, `listening: ${window.LISTENING.length}`);
assert(window.INTERVIEW.length >= 35, `interview: ${window.INTERVIEW.length}`);
assert(window.GRAMMAR.length >= 110, `grammar: ${window.GRAMMAR.length}`);
assert(window.FALSE_FRIENDS.length >= 55, `false friends: ${window.FALSE_FRIENDS.length}`);
assert(window.IDIOMS.length >= 45, `idioms: ${window.IDIOMS.length}`);
assert(window.COLLOCATIONS.length >= 45, `collocations: ${window.COLLOCATIONS.length}`);
assert(window.BUSINESS_EMAIL.length >= 35, `business email: ${window.BUSINESS_EMAIL.length}`);
assert(window.EXAMS.length >= 5, `exams defined: ${window.EXAMS.length}`);

const daily = Games.buildDaily();
assert(daily.length >= 10, `daily lesson has ${daily.length} questions`);

for (const mod of ["phrasal","connectors","tech","listening","meetings","interview","flashcards","review","grammar","false-friends","idioms","collocations","business-email","placement"]) {
  const qs = Games.buildModule(mod, 10);
  assert(qs.length > 0, `module ${mod} builds ${qs.length} questions`);
}

// exam builders
for (const ex of window.EXAMS) {
  const qs = Games.buildExam(ex.id);
  assert(qs.length === ex.count, `exam ${ex.id} builds ${qs.length}/${ex.count} questions`);
  assert(qs.every(q => q.type), `exam ${ex.id} all questions have type`);
}
assert(Games.examResult(20, 25, 15).passed === true, "exam result pass at 20/25");
assert(Games.examResult(10, 25, 15).passed === false, "exam result fail at 10/25");
assert(Games.examResult(24, 25, 15).grade === "A", "exam grade A at 96%");
assert(Games.examResult(18, 25, 15).grade === "C", "exam grade C at 72%");

// idiom / collocation / email questions have 1 correct
const iq = Games.buildModule("idioms", 10).find(q => q.type === "mc");
if (iq) assert(iq.options.filter(o => o.correct).length === 1, "idiom mc has 1 correct");
const cq = Games.buildModule("collocations", 10).find(q => q.type === "mc");
if (cq) assert(cq.options.filter(o => o.correct).length === 1, "collocation mc has 1 correct");
const eq = Games.buildModule("business-email", 10).find(q => q.type === "mc");
if (eq) assert(eq.options.filter(o => o.correct).length === 1, "email mc has 1 correct");

// placement result mapping
assert(Games.placementResult(3, 15).level === "A2", "placement 3/15 → A2");
assert(Games.placementResult(8, 15).level === "B1", "placement 8/15 → B1");
assert(Games.placementResult(11, 15).level === "B2", "placement 11/15 → B2");
assert(Games.placementResult(14, 15).level === "C1", "placement 14/15 → C1");

// grammar questions have options with 1 correct
const gq = Games.buildModule("grammar", 10).find(q => q.type === "mc");
if (gq) assert(gq.options.filter(o => o.correct).length === 1, "grammar mc has 1 correct");

// check mc options structure
const pv = Games.buildModule("phrasal", 5);
const mc = pv.find(q => q.type === "mc");
if (mc) {
  assert(mc.options.length === 4, "mc has 4 options");
  assert(mc.options.filter(o => o.correct).length === 1, "mc has exactly 1 correct");
}

// check fill answers
const fill = Games.buildModule("tech", 12).find(q => q.type === "fill");
if (fill) assert(fill.answer && fill.sentence.includes("_____"), "fill has blank + answer");

// check listen-mc
const lm = Games.buildModule("listening", 10).find(q => q.type === "listen-mc");
if (lm) assert(lm.options.filter(o => o.correct).length === 1, "listen-mc has 1 correct");

// check match
const mm = Games.buildModule("phrasal", 10).find(q => q.type === "match");
if (mm) {
  assert(mm.left.length === 5 && mm.right.length === 5, "match has 5+5");
  assert(new Set(mm.left.map(x=>x.id)).size === 5, "match left ids unique");
}

// storage
Storage.addXP(10);
assert(Storage.load().xp === 10, "xp stored");
Storage.recordAnswer("test1", false);
Storage.recordAnswer("test1", false);
Storage.recordAnswer("test1", false);
assert(Storage.weakItems(5).includes("test1"), "weak items include failing id");

// ---------- study time counter ----------
Storage.addStudyTime(90);
assert(Math.abs(Storage.studySeconds() - 90) < 0.01, "study time accumulates: " + Storage.studySeconds());
assert(Storage.formatStudyTime(3725) === "1 h 2 min", "study time format: " + Storage.formatStudyTime(3725));
assert(Storage.formatStudyTime(2700) === "45 min", "study time under an hour: " + Storage.formatStudyTime(2700));
assert(Storage.formatStudyTime(3725, { short: true }) === "1h 2m", "short study time format: " + Storage.formatStudyTime(3725, { short: true }));
Storage.addStudyTime(-50); // negative time must be ignored
assert(Math.abs(Storage.studySeconds() - 90) < 0.01, "negative study time is ignored");

// ---------- translation helper ----------
load("translate.js");
assert(window.Translate.detect("Let's wrap up this meeting in five minutes.") === "en", "detect english");
assert(window.Translate.detect("averiguar, resolver el problema") === "es", "detect spanish");
assert(typeof window.Translate.button === "function", "translate exposes a button factory");

// ---------- answers must never be given away by the prompt ----------
const plain = s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const namesWord = (text, word) => {
  const w = plain(word);
  if (w.length < 2) return false;
  return new RegExp("(^|[^a-z])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z]|$)").test(plain(text));
};
const leakyPrompts = [];
const leakySubs = [];
window.GRAMMAR.forEach(item => {
  const q = Games.qGrammar(item);
  if (Games.promptNamesOption(q.prompt, item.options)) leakyPrompts.push(item.id);
  if (item.options.some(o => namesWord(q.sub, o))) leakySubs.push(item.id + ":" + q.sub);
});
assert(leakyPrompts.length === 0, `no grammar prompt names a candidate (${leakyPrompts.join(", ")})`);
assert(leakySubs.length === 0, `no grammar sub-label names an option (${leakySubs.join(", ")})`);
const noExpl = window.GRAMMAR.filter(g => !g.explanation || !g.es).map(g => g.id);
assert(noExpl.length === 0, `every grammar item explains why (${noExpl.join(", ")})`);
// an item whose answer is not one of its options is unanswerable (gr71 was)
const brokenGrammar = window.GRAMMAR
  .filter(g => (g.options || []).filter(o => o === g.answer).length !== 1)
  .map(g => g.id);
assert(brokenGrammar.length === 0,
       "every grammar item has exactly one option that is the answer (" + brokenGrammar.join(", ") + ")");

// ---------- gaps sit between words, and every gap-fill states its answer ----------
const gapInsideWord = [];
const fillWithoutAnswer = [];
for (const m of ["phrasal", "connectors", "tech", "listening", "grammar", "false-friends",
                 "idioms", "collocations", "business-email", "reading", "hr-vocab",
                 "numbers-dates", "tech-stack", "daily-life"]) {
  for (let i = 0; i < 25; i++) {
    Games.buildModule(m, 8).forEach(q => {
      const s = q.sentence || "";
      if (/[A-Za-z]_{3,}[A-Za-z]/.test(s)) gapInsideWord.push(m + ": " + s);
      if (q.type === "fill" && /_{3,}/.test(s) && !q.answer) fillWithoutAnswer.push(m + ": " + s.slice(0, 60));
    });
  }
}
assert(gapInsideWord.length === 0,
       "no gap lands inside a word (" + gapInsideWord.slice(0, 2).join(" | ") + ")");
assert(fillWithoutAnswer.length === 0,
       "every gap-fill states its answer (" + fillWithoutAnswer.slice(0, 2).join(" | ") + ")");

// a fill must show a gap — except "Type the English", whose example is dropped
// when the term cannot be removed from it (it would show the answer)
const gaplessFill = [];
const answerInSentence = [];
for (const m of ["phrasal", "connectors", "tech", "listening", "grammar", "false-friends",
                 "idioms", "collocations", "business-email", "reading", "hr-vocab",
                 "numbers-dates", "tech-stack", "daily-life"]) {
  for (let i = 0; i < 25; i++) {
    Games.buildModule(m, 8).forEach(q => {
      if (q.type !== "fill") return;
      const s = q.sentence || "";
      if (!/_{3,}/.test(s) && q.prompt !== "Type the English") gaplessFill.push(m + ":" + q.itemId);
      const a = Games.normalize(q.answer);
      const fixed = Games.hideAnswerFromGap(q.sentence, q.answer);
      const wordRe = a ? new RegExp("(^|[^a-z])" + a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z]|$)") : null;
      if (a && a.length > 2 && wordRe && wordRe.test(Games.normalize(fixed))) answerInSentence.push(m + ":" + q.itemId);
    });
  }
}
assert(gaplessFill.length === 0,
       "every fill shows a gap (" + [...new Set(gaplessFill)].slice(0, 3).join(" | ") + ")");
assert(answerInSentence.length === 0,
       "no fill sentence still shows its own answer (" + [...new Set(answerInSentence)].slice(0, 3).join(" | ") + ")");

// ---------- Fast speech module ----------
assert(window.REDUCTIONS.length >= 25, "fast speech entries: " + window.REDUCTIONS.length);
const noEjemplo = window.REDUCTIONS.filter(r => !r.example ||
  String(r.example).toLowerCase().indexOf(String(r.informal).toLowerCase()) === -1).map(r => r.id);
assert(noEjemplo.length === 0,
       "every fast-speech example contains its informal form (" + noEjemplo.join(", ") + ")");
const redQs = Games.buildModule("reductions", 10);
assert(redQs.length === 10, "fast speech builds 10 questions: " + redQs.length);
assert(redQs.filter(q => q.options).every(q => q.options.filter(o => o.correct).length === 1),
       "every fast-speech choice has exactly one correct option");
const redFill = redQs.find(q => q.type === "fill");
if (redFill) assert(/_{3,}/.test(redFill.sentence) && !!redFill.answer,
       "fast speech fill has a gap and an answer: " + redFill.sentence);

// ---------- Sounds: an example must contain the sound of its own group ----------
const wObj = x => (typeof x === "string" ? { w: x, ipa: "" } : (x || {}));
const badVowels = [];
window.PRON.vowels.forEach(v => {
  const expect = String(v.ipa).replace(/\//g, "");
  const seen = new Set();
  (v.words || []).map(wObj).forEach(o => {
    const k = String(o.w).toLowerCase();
    if (seen.has(k)) badVowels.push(`${v.id}: "${o.w}" duplicada`);
    seen.add(k);
    const wIpa = String(o.ipa || "").replace(/\//g, "");
    if (wIpa && wIpa.indexOf(expect) === -1) badVowels.push(`${v.id}: "${o.w}" (${o.ipa}) sin ${v.ipa}`);
  });
});
assert(badVowels.length === 0,
       "every vowel example contains its vowel (" + badVowels.slice(0, 4).join(", ") + ")");

// ---------- American English: r-coloured groups must be rhotic ----------
const britishVowels = window.PRON.vowels.filter(v => /ɪə|ɛə/.test(v.ipa)).map(v => v.id);
assert(britishVowels.length === 0,
       "no British non-rhotic vowel groups left (" + britishVowels.join(", ") + ")");
assert(window.PRON.vowels.some(v => v.id === "v_happy"), "HAPPY (final i) group exists");
assert(window.PRON.vowels.some(v => v.id === "v_letter_r"), "LETTER (unstressed + r) group exists");
assert(window.PRON.vowels.some(v => v.id === "v_cure"), "CURE (u + r) group exists");

// ---------- Numbers & Dates: one American spoken form per entry ----------
// ("nine thirty / half past nine" used to become a single multiple-choice option)
const dualSpoken = window.NUMBERS_DATES.filter(x => String(x.spoken).indexOf(" / ") !== -1).map(x => x.id);
assert(dualSpoken.length === 0,
       "every number and time has a single spoken form (" + dualSpoken.join(", ") + ")");

// ---------- letter rules: every example follows its own rule, nothing repeated ----------
const matchesRule = (letter, word) => {
  const L = String(letter).toLowerCase();
  const w = String(word).toLowerCase();
  if (L.indexOf("_") !== -1) {
    const i = w.indexOf(L.charAt(0));
    return i !== -1 && w.charAt(i + 1) !== undefined && w.charAt(i + 2) === L.charAt(2);
  }
  if (L.indexOf("/") !== -1) return L.split("/").some(v => w.indexOf(v) !== -1);
  if (L.charAt(0) === "-") return w.endsWith(L.slice(1));
  return w.indexOf(L) !== -1;
};
const RULE_KEYS = ["examples", "examples_long", "examples_short", "examples_cute", "examples_blue",
                   "examples_t", "examples_d", "examples_id", "examples_au", "examples_ow"];
const ruleIssues = [];
window.PRON.letterRules.forEach(r => {
  const seen = new Set();
  RULE_KEYS.forEach(k => (r[k] || []).forEach(w => {
    if (!matchesRule(r.letter, w)) ruleIssues.push(`${r.id}: "${w}" no encaja en "${r.letter}"`);
    const lk = String(w).toLowerCase();
    if (seen.has(lk)) ruleIssues.push(`${r.id}: "${w}" duplicado`);
    seen.add(lk);
  }));
});
assert(ruleIssues.length === 0,
       "letter rule examples follow their rule (" + ruleIssues.slice(0, 4).join(" | ") + ")");

// ---------- -ed: one word belongs to exactly one sound ----------
const edRule = window.PRON.letterRules.find(r => r.id === "lr_ed");
if (edRule) {
  const d = (edRule.examples_d || []).map(w => String(w).toLowerCase());
  const idw = (edRule.examples_id || []).map(w => String(w).toLowerCase());
  const both = d.filter(w => idw.indexOf(w) !== -1);
  assert(both.length === 0, "-ed words are not shared between sounds (" + both.join(", ") + ")");
}

// ---------- minimal pairs ----------
const pairIssues = [];
const pairSeen = new Set();
window.PRON.minimalPairs.forEach(p => {
  if (!p.a || !p.b || String(p.a) === String(p.b)) pairIssues.push(`${p.id}: par inválido`);
  if (!/^\/.+\/ vs \/.+\/$/.test(String(p.focus || ""))) pairIssues.push(`${p.id}: focus "${p.focus}"`);
  const k = [String(p.a), String(p.b)].sort().join("/");
  if (pairSeen.has(k)) pairIssues.push(`${p.id}: par repetido`);
  pairSeen.add(k);
});
assert(pairIssues.length === 0,
       "minimal pairs are well formed (" + pairIssues.slice(0, 4).join(" | ") + ")");

// ---------- nothing the app speaks out loud may be IPA ----------
// (a browser reading "/θ/ vs /t/" produces gibberish)
const IPA_CHARS = /[θðʃʒɪæʌɑɔʊɜəːʔɫŋ]/;
const spokenIssues = [];
const checkSpoken = (q, tag) => {
  if (!q) return;
  const say = Games.spokenText(q);
  if (say && IPA_CHARS.test(say)) spokenIssues.push(tag + ": " + String(say).slice(0, 60));
  if (q.options) q.options.forEach(o => {
    const s = Games.speakLabel(o.text);
    if (s && IPA_CHARS.test(s)) spokenIssues.push(tag + " opción: " + String(s).slice(0, 60));
  });
};
for (const m of ["phrasal", "connectors", "tech", "listening", "grammar", "false-friends",
                 "idioms", "collocations", "business-email", "reading", "hr-vocab",
                 "numbers-dates", "tech-stack", "daily-life"]) {
  for (let i = 0; i < 25; i++) Games.buildModule(m, 8).forEach(q => checkSpoken(q, m));
}
for (let i = 0; i < 10; i++) Pron.buildPronunciation(8).forEach(q => checkSpoken(q, "sounds"));
assert(spokenIssues.length === 0,
       "no speaker reads IPA (" + spokenIssues.slice(0, 3).join(" | ") + ")");

// ---------- option labels get spoken ----------
assert(Games.speakLabel("thought /θɔːt/") === "thought", "speakLabel strips IPA");
assert(Games.speakLabel("iː  (e.g. see)") === "see", "speakLabel prefers the e.g. example");
assert(Games.speakLabel("-") === "", "speakLabel skips empty labels");
assert(Games.speakLabel("ship / sheep") === "ship / sheep", "speakLabel keeps real word pairs");
assert(Games.speakLabel("'ee' y 'ea' casi siempre suenan 'i' larga") === "ee y ea casi siempre suenan i larga",
       "speakLabel strips quotes so the TTS can read it");

// ---------- the 🔊 on a prompt must never play the answer ----------
assert(typeof window.Reports.open === "function" && typeof window.Reports.toMarkdown === "function",
       "reports module loaded");
const opt = (text, correct) => ({ text, correct: !!correct });
assert(Games.givesAnswerAway({ speak: "figure out", options: [opt("find out"), opt("figure out", true)] }) === true,
       "givesAnswerAway detects a speaker that plays the answer");
assert(Games.givesAnswerAway({ speak: "see, sheep", options: [opt("iː  (e.g. see)", true), opt("ɪ  (e.g. ship)")] }) === true,
       "givesAnswerAway detects an example list that names only the correct option");
assert(Games.givesAnswerAway({ speak: "night, light, right", options: [opt("/aɪ/ — suena ai", true), opt("/iː/ — suena i larga")] }) === false,
       "givesAnswerAway keeps example speakers that match no option");
assert(Games.givesAnswerAway({ speak: "thought", listenWord: "thought", options: [opt("thought", true), opt("through")] }) === false,
       "givesAnswerAway exempts listening questions (the audio IS the task)");
assert(Games.givesAnswerAway({ speak: "set up", options: [opt("configurar", true), opt("cancelar")] }) === false,
       "givesAnswerAway keeps speakers that are not options");
assert(Games.givesAnswerAway({
  speak: "do without",
  prompt: "Which one means: “to manage without something”?",
  options: [opt("touch base"), opt("do without", true), opt("hang on")]
}) === true, "givesAnswerAway counts 2-letter words when checking what the prompt shows");
assert(Games.givesAnswerAway({
  speak: "turn off",
  prompt: "What does “turn off” mean?",
  options: [opt("to start something"), opt("to deactivate or switch off", true)]
}) === false, "givesAnswerAway keeps a speaker the prompt already displays");
assert(Games.subRevealsAnswer({ sub: "Example: “Look out for phishing emails.”", options: [opt("zone out"), opt("look out", true)] }) === true,
       "subRevealsAnswer detects an example that contains the answer");
assert(Games.subRevealsAnswer({ sub: "Function: contrast", options: [opt("sin embargo", true), opt("por lo tanto")] }) === false,
       "subRevealsAnswer keeps a neutral sub-label");
assert(Games.subRevealsAnswer({ sub: "deadline · Delaying for quality", options: [opt("thanks for your prompt response"), opt("could we push the deadline to..."), opt("unfortunately we need more time to ensure quality", true), opt("for context the issue started after")] }) === true,
       "subRevealsAnswer drops a sub that names the correct option among others");
assert(Games.subRevealsAnswer({ sub: "Focus: look=mirar", options: [opt("look"), opt("lock", true)] }) === false,
       "subRevealsAnswer keeps a sub that names only a wrong option");
assert(Games.subRevealsAnswer({ sub: "", options: [opt("a", true), opt("b")] }) === false,
       "subRevealsAnswer handles an empty sub");
// every builder must be classifiable without throwing
const all = [];
for (const m of ["phrasal", "connectors", "tech", "listening", "grammar", "false-friends",
                 "idioms", "collocations", "business-email", "reading", "hr-vocab",
                 "numbers-dates", "tech-stack", "daily-life"]) {
  Games.buildModule(m, 12).forEach(q => all.push(q));
}
window.EXAMS.forEach(ex => Games.buildExam(ex.id).forEach(q => all.push(q)));
Games.buildDaily().forEach(q => all.push(q));
Pron.buildPronunciation(14).forEach(q => all.push(q));
assert(all.every(q => typeof Games.givesAnswerAway(q) === "boolean"),
       "givesAnswerAway classifies all " + all.length + " built questions");

// ---------- every multiple-choice question states its options' language ----------
const noLang = [];
const checkLang = q => {
  if (q && q.type === "mc" && q.options && q.options.length && !q.optionsLang) noLang.push(q.prompt);
};
for (const m of ["phrasal", "connectors", "tech", "listening", "grammar", "false-friends",
                 "idioms", "collocations", "business-email", "reading", "hr-vocab",
                 "numbers-dates", "tech-stack", "daily-life", "meetings", "reductions"]) {
  Games.buildModule(m, 12).forEach(checkLang);
}
window.EXAMS.forEach(ex => Games.buildExam(ex.id).forEach(checkLang));
Games.buildDaily().forEach(checkLang);
Pron.buildPronunciation(14).forEach(checkLang);
assert(noLang.length === 0, "every option set declares its language (" + noLang.slice(0, 3).join(" | ") + ")");

// ---------- reports export written text next to what is actually spoken ----------
const reportMd = window.Reports.toMarkdown([{
  ts: "2026-11-08T10:00:00.000Z",
  category: "audio",
  note: "el audio no coincide con lo escrito",
  ctx: {
    url: "https://example.test/", view: "practice", theme: "dark", ua: "test",
    session: { idx: 3, total: 12, type: "mc" },
    prompt: "Listen and pick the correct spelling",
    options: [{ text: "thought /θɔːt/", say: "thought" }, { text: "through", say: "through" }],
    feedback: "Correct!",
    spoken: ["thought"]
  }
}]);
assert(reportMd.includes("Audio ≠ texto"), "report markdown keeps the category");
assert(reportMd.includes("el audio no coincide"), "report markdown keeps the note");
assert(reportMd.includes("thought /θɔːt/"), "report markdown keeps the written option");
assert(reportMd.includes("🔊 dice:"), "report markdown shows what is spoken");
assert(reportMd.includes("Enunciado:"), "report markdown includes the statement");
assert(window.Reports.CATEGORIES.length >= 4, "report categories defined");

// ---------- the session overlay is a fixed page, never a scrolling card ----------
const css = fs.readFileSync(path.join(__dirname, "css", "styles.css"), "utf8").replace(/\s+/g, " ");
assert(/\.session-overlay \{[^}]*overflow: hidden/.test(css),
       "the session overlay cannot scroll as a whole");
assert(/\.session-body \{[^}]*min-height: 0/.test(css),
       "the session body shrinks so the footer always stays in view");
assert(/\.session-body \{[^}]*overscroll-behavior: contain/.test(css),
       "scrolling the session body does not move the page behind");
assert(/body\.no-scroll, body\.no-scroll-modal \{ overflow: hidden; \}/.test(css),
       "background scroll lock is defined");

// ---------- Daily words: 5 new a day + review of the previous days ----------
assert(window.DAILY_WORDS_COMMON.length === 1000,
       "1000 most common words: " + window.DAILY_WORDS_COMMON.length);
assert(window.DAILY_WORDS_WORK.length >= 180,
       "workplace words: " + window.DAILY_WORDS_WORK.length);
const dwDeck = window.DAILY_WORDS;
assert(dwDeck.length === window.DAILY_WORDS_COMMON.length + window.DAILY_WORDS_WORK.length,
       "deck holds every word: " + dwDeck.length);
const dwSeen = new Set();
const dwBad = [];
dwDeck.forEach(w => {
  const key = w.en.toLowerCase();
  if (dwSeen.has(key)) dwBad.push("duplicate: " + w.en);
  dwSeen.add(key);
  if (!w.en || !w.es || !w.id || !w.posEs) dwBad.push("incomplete: " + JSON.stringify(w));
  if (!/^dw\d{4}$/.test(w.id)) dwBad.push("bad id: " + w.id);
});
assert(dwBad.length === 0, "deck is well formed (" + dwBad.slice(0, 3).join(" | ") + ")");
const dwInFirst100 = dwDeck.slice(0, 100).filter(w => w.work).length;
assert(dwInFirst100 >= 15, "work words are mixed in from the start: " + dwInFirst100 + "/100");

// --- the day-by-day plan (explicit dates; the smoke localStorage is in-memory) ---
delete localStorage._d["englishCoach.dw.v1"];
const d1 = Storage.dwPlan("2026-03-02");
assert(d1.dayNum === 1 && d1.newIds.length === 5 && d1.reviewIds.length === 0,
       `day 1 gives 5 new words and no review (day ${d1.dayNum}, ${d1.newIds.length} new / ${d1.reviewIds.length} review)`);
assert(new Set(d1.newIds).size === 5, "day 1 words are unique");
assert(Storage.dwPlan("2026-03-02").newIds.join() === d1.newIds.join(),
       "the same day always shows the same words");
d1.newIds.forEach((id, i) => Storage.dwAnswer(id, i >= 2, "2026-03-02"));
const d1done = Storage.dwPlan("2026-03-02");
assert(d1done.doneToday && d1done.pendingNew.length === 0, "once answered, day 1 is marked done");

const d2 = Storage.dwPlan("2026-03-03");
assert(d2.dayNum === 2 && d2.newIds.length === 5, "day 2 gives 5 new words");
assert(d2.newIds.every(id => !d1.newIds.includes(id)), "day 2 words are different from day 1's");
assert(d2.reviewIds.length === 5 && d2.reviewIds.every(id => d1.newIds.includes(id)),
       "day 2 reviews day 1 (" + d2.reviewIds.length + " words)");

Storage.dwAnswer(d2.reviewIds[0], false, "2026-03-03"); // fail it
const d2b = Storage.dwPlan("2026-03-03");
assert(!d2b.pendingReview.includes(d2.reviewIds[0]),
       "a word failed today does not come back the same day");
assert(d2b.reviewedTodayIds.includes(d2.reviewIds[0]),
       "…but it stays visible as reviewed today");
const d3 = Storage.dwPlan("2026-03-04");
assert(d3.reviewIds.includes(d2.reviewIds[0]), "a failed word comes back the next day");

// two correct answers graduate a word
const gradId = d1.newIds[0];
Storage.dwAnswer(gradId, true, "2026-03-03");
Storage.dwAnswer(gradId, true, "2026-03-04");
const d4 = Storage.dwPlan("2026-03-05");
assert(!d4.reviewIds.includes(gradId), "2 correct answers take the word out of the review queue");
assert(d4.mastered >= 1, "mastered counter grows: " + d4.mastered);

// --- questions ---
const dwQs = Games.buildDailyWords(d3);
assert(dwQs.length === d3.pendingNew.length + d3.pendingReview.length,
       "session = new + review (" + dwQs.length + " questions)");
const dwMc = dwQs.filter(q => q.type === "mc");
const dwFill = dwQs.filter(q => q.type === "fill");
assert(dwMc.length > 0 && dwFill.length > 0, "both daily-word question types appear");
const dwLeaks = [];
dwMc.forEach(q => {
  if (q.options.length !== 4 || q.options.filter(o => o.correct).length !== 1) dwLeaks.push("options:" + q.itemId);
  if (!q.optionsLang) dwLeaks.push("no optionsLang:" + q.itemId);
  if (Games.givesAnswerAway(q)) dwLeaks.push("audio leak:" + q.itemId);
  if (Games.subRevealsAnswer(q)) dwLeaks.push("sub leak:" + q.itemId);
  if (!q.dw) dwLeaks.push("no dw flag:" + q.itemId);
});
assert(dwLeaks.length === 0, "daily-word choices are clean (" + dwLeaks.slice(0, 3).join(" | ") + ")");
const dwFillBad = dwFill.filter(q => {
  const w = dwDeck.find(x => x.id === q.itemId) || {};
  return !q.accept || !q.accept.includes(q.answer) || !q.keepSentence ||
         !q.noTranslate || !q.placeholder || q.sentence !== w.en;
});
assert(dwFillBad.length === 0,
       "review questions type the meaning of the shown word (" +
       dwFillBad.slice(0, 2).map(q => q.itemId).join(", ") + ")");

// every possible new-word question must pass the anti-leak guards
const dwAllLeaks = [];
dwDeck.forEach(w => {
  const q = Games.qDailyWordNew(w);
  if (Games.givesAnswerAway(q)) dwAllLeaks.push("audio:" + w.en);
  if (Games.subRevealsAnswer(q)) dwAllLeaks.push("sub:" + w.en);
  if (q.prompt.indexOf(w.en) === -1) dwAllLeaks.push("prompt:" + w.en);
  if (q.options.filter(o => o.correct).length !== 1) dwAllLeaks.push("options:" + w.en);
});
assert(dwAllLeaks.length === 0,
       "no prompt gives the answer away (" + dwAllLeaks.slice(0, 3).join(" | ") + ")");

// typed answers: accents optional, every alternative accepted
assert(Games.normalize("está") === Games.normalize("esta"),
       "typed Spanish works with or without accents");
const dwAcc = Games.dwAccepts({ es: "ser/estar" });
assert(dwAcc.includes("ser") && dwAcc.includes("estar") && dwAcc.includes("ser o estar"),
       "alternatives are all accepted: " + dwAcc.join(", "));

// ---------- prompts must keep their quoted term verbatim ----------
(async () => {
  const calls = [];
  global.fetch = url => {
    const q = decodeURIComponent((String(url).match(/q=([^&]*)/) || [])[1] || "");
    calls.push(q);
    return Promise.resolve({
      ok: true, status: 200,
      json: () => Promise.resolve([[["TR:" + q, "", null, null, 1]], null, "en"])
    });
  };
  const out = await window.Translate.translateKeepingQuotes(
    'What does the idiom “touch base” mean?', { from: "en", to: "es" });
  assert(out.includes("“touch base”"), "quoted term survives translation: " + out);
  assert(out.split("TR:").length - 1 === 2, "both fragments around the quote were translated: " + out);
  assert(!calls.some(c => c.indexOf("touch base") !== -1), "the quoted term was never sent to the translator");
  const plain = await window.Translate.translateKeepingQuotes("Complete the sentence", { from: "en", to: "es" });
  assert(plain === "TR:Complete the sentence", "unquoted prompts translate as a whole");

  // ---------- glossary keys ignore a trailing period (regression) ----------
  assert(window.Translate.lookupGlossary("Standup starts at nine thirty every morning.") ===
         "La reunión diaria empieza a las nueve y media.",
         "glossary matches a phrase that ends with a period: " +
         window.Translate.lookupGlossary("Standup starts at nine thirty every morning."));

  // ---------- curated glossary: known terms never go to machine translation ----------
  assert(window.Translate.lookupGlossary("hand down") === "transmitir (legado, normas)",
         "glossary holds the app's own Spanish (" + window.Translate.lookupGlossary("hand down") + ")");
  calls.length = 0;
  const glossOut = await window.Translate.translate("hand down", { from: "en", to: "es" });
  assert(glossOut === "transmitir (legado, normas)", "known term comes from the data, not the network");
  assert(calls.length === 0, "glossary hit makes no network request");
  assert(window.Translate.lookupGlossary("What does “hand down” mean?") === "",
         "glossary only matches whole terms, never prompts");

  // ---------- sentences with a blank: the blank must not decide the sense ----------
  calls.length = 0;
  global.fetch = url => {
    const q = decodeURIComponent((String(url).match(/q=([^&]*)/) || [])[1] || "");
    calls.push(q);
    const out = q.indexOf("«") !== -1
      ? "No puedo seguir «yendo» más tiempo."
      : "Ya no puedo quedarme con _____.";
    return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([[[out, "", null, null, 1]], null, "en"]) });
  };
  const blankOut = await window.Translate.translateWithBlank(
    "I can't keep _____ any longer.", "going", { from: "en", to: "es" });
  assert(blankOut === "No puedo seguir _____ más tiempo.",
         "blank filled for context and blanked out again: " + blankOut);
  assert(calls.length === 1 && calls[0].indexOf("«going»") !== -1,
         "only the filled sentence is sent: " + calls[0]);
  const noAnswer = await window.Translate.translateWithBlank(
    "I can't keep _____ any longer.", "", { from: "en", to: "es" });
  assert(noAnswer === "Ya no puedo quedarme con _____.", "without an answer it falls back to the plain text");

  console.log("\nAll smoke tests done.");
})().catch(e => { console.error("FAIL:", e); process.exit(1); });
