// Smoke test: load data + games logic in Node with minimal browser mocks
global.window = global;
global.localStorage = {
  _d: {},
  getItem(k) { return this._d[k] ?? null; },
  setItem(k, v) { this._d[k] = String(v); },
  removeItem(k) { delete this._d[k]; }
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
load("data/verb-tenses.js");
load("data/travel.js");
load("data/performing-arts.js");
load("profiles.js");
load("data/pronunciation.js");
load("exams.js");
load("settings.js"); // master volume for Speech and Sfx
load("speech.js");
load("sfx.js");
load("storage.js");
load("games.js");
load("pronunciation.js"); // wraps Games.render — must come after games.js
load("reports.js");
load("notes.js");
load("lang.js"); // defines Lang — cloudsync's LOGIN_ERRORS evaluates it at load
load("cloudsync.js");

const assert = (cond, msg) => { if (!cond) { console.error("FAIL:", msg); process.exitCode = 1; } else console.log("ok:", msg); };

assert(window.PHRASAL_VERBS.length >= 140, `phrasal verbs: ${window.PHRASAL_VERBS.length}`);
assert(window.CONNECTORS.length >= 65, `connectors: ${window.CONNECTORS.length}`);
assert(window.TECH_VOCAB.length >= 150, `tech vocab: ${window.TECH_VOCAB.length}`);
assert(window.MEETINGS.length >= 20, `meetings: ${window.MEETINGS.length}`);
assert(window.LISTENING.length >= 75, `listening: ${window.LISTENING.length}`);
assert(window.INTERVIEW.length >= 35, `interview: ${window.INTERVIEW.length}`);
assert(window.GRAMMAR.length >= 125, `grammar: ${window.GRAMMAR.length}`);

// ---- the say/tell + it/that/them trap cards (asked for after a YouTube clip) ----
const grTraps = window.GRAMMAR.filter(g => /^gr12[1-7]$/.test(g.id));
assert(grTraps.length === 7, "say/tell + it/that/them trap cards: " + grTraps.length);
const grTrapBad = [];
grTraps.forEach(g => {
  if (!g.options.includes(g.answer)) grTrapBad.push("answer missing from options: " + g.id);
  if (new Set(g.options).size !== g.options.length) grTrapBad.push("duplicate options: " + g.id);
  if (g.options.filter(o => o === g.answer).length !== 1) grTrapBad.push("answer not unique: " + g.id);
  if (!g.explanation || !g.es || !g.sentence) grTrapBad.push("missing text: " + g.id);
  const q = Games.qGrammar(g);
  if (q.sub && g.topic === "say-tell") grTrapBad.push("sub leaks the verb pair: " + g.id);
});
assert(grTrapBad.length === 0, "trap cards are well formed (" + grTrapBad.join(" | ") + ")");
// the daily lesson must be able to serve them (smartPick is random → run it a lot)
const dailyGrammar = Array.from({ length: 20 }, () => Games.buildDaily())
  .some(qs => qs.some(q => q.itemId && /^gr\d/.test(q.itemId)));
assert(dailyGrammar, "the daily lesson includes grammar cards");
assert(window.FALSE_FRIENDS.length >= 55, `false friends: ${window.FALSE_FRIENDS.length}`);
assert(window.IDIOMS.length >= 45, `idioms: ${window.IDIOMS.length}`);
assert(window.COLLOCATIONS.length >= 45, `collocations: ${window.COLLOCATIONS.length}`);
assert(window.BUSINESS_EMAIL.length >= 35, `business email: ${window.BUSINESS_EMAIL.length}`);
assert(window.EXAMS.length >= 5, `exams defined: ${window.EXAMS.length}`);

// ---- verb tenses lesson: when-to-use + programming/meeting examples ----
{
  const vt = window.VERB_TENSES || [];
  assert(vt.length >= 10, "verb tenses: " + vt.length);
  const bad = [];
  const ids = new Set();
  vt.forEach(t => {
    if (!t.id || !t.name || !t.form) bad.push("missing header: " + (t.id || "?"));
    if (ids.has(t.id)) bad.push("duplicate id: " + t.id);
    ids.add(t.id);
    if (!t.whenEs || t.whenEs.length < 30) bad.push("no when-to-use: " + t.id);
    if (!t.trapEs) bad.push("no trap note: " + t.id);
    if (!Array.isArray(t.examples) || t.examples.length < 4) bad.push("needs 4 examples: " + t.id);
    (Array.isArray(t.examples) ? t.examples : []).forEach(ex => {
      if (!ex.en || !ex.en.trim()) bad.push("example without English: " + t.id);
      if (!ex.es || !ex.es.trim()) bad.push("example without Spanish: " + t.id);
    });
  });
  assert(bad.length === 0, "every tense has when-to-use + 4 playable examples (" + bad.join(" | ") + ")");
  const total = vt.reduce((n, t) => n + (t.examples ? t.examples.length : 0), 0);
  assert(total >= 40, "examples to read and listen to: " + total);
  // the examples must live in programming and meetings, not textbook English
  const CTX = /(build|deploy|API|code|test|bug|sprint|meeting|standup|client|server|release|ticket|pull request|database|pipeline|deadline|retro)/i;
  const noCtx = vt.filter(t => !t.examples.some(ex => CTX.test(ex.en))).map(t => t.id);
  assert(noCtx.length === 0, "every tense has a programming/meeting example (" + noCtx.join(", ") + ")");
  // US spelling in the examples (the app teaches American English)
  const brit = vt.flatMap(t => t.examples.map(ex => ex.en)).filter(s => /\b(colour|behaviour|centre|organise|realise|analyse|licence)\b/i.test(s));
  assert(brit.length === 0, "US spelling in the examples (" + brit.join(" | ") + ")");
}

const daily = Games.buildDaily();
assert(daily.length >= 10, `daily lesson has ${daily.length} questions`);

for (const mod of ["phrasal","connectors","tech","listening","meetings","interview","flashcards","review","grammar","false-friends","idioms","collocations","business-email","travel","performing","placement"]) {
  const qs = Games.buildModule(mod, 10);
  assert(qs.length > 0, `module ${mod} builds ${qs.length} questions`);
}

// exam builders
for (const ex of window.EXAMS) {
  const qs = Games.buildExam(ex.id);
  assert(qs.length === ex.count, `exam ${ex.id} builds ${qs.length}/${ex.count} questions`);
  assert(qs.every(q => q.type), `exam ${ex.id} all questions have type`);
}

// level practice: A1–B2 only, labelled as "similar to", never official
const levelExams = window.EXAMS.filter(ex => ex.level);
assert(levelExams.length === 4, `level exams defined: ${levelExams.length}`);
assert(levelExams.map(ex => ex.level).join(",") === "A1,A2,B1,B2", `levels: ${levelExams.map(ex => ex.level).join(",")}`);
assert(!window.EXAMS.some(ex => ex.level === "C1" || ex.level === "C2"), "no C1/C2 exams (no tagged items to back them)");
for (const ex of levelExams) {
  assert(/Similar a este nivel/.test(ex.desc) && /no es un examen oficial/.test(ex.desc),
         `${ex.level} desc says "similar to", not official`);
  const qs = Games.buildExam(ex.id);
  assert(qs.length === ex.count, `level ${ex.level} builds ${qs.length}/${ex.count} questions`);
}
assert(Games.buildExam("lvl-a1").length === 15, "lvl-a1 builds 15 questions");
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

// check fill answers — only the gap-style fills (a "Type the English" fill
// legitimately has no blank; picking one at random made this flaky)
const fills = Games.buildModule("tech", 12).filter(q => q.type === "fill");
const fill = fills.find(q => /_{3,}/.test(q.sentence || ""));
if (fill) assert(!!fill.answer, "fill has blank + answer");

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
assert(Storage.studySecondsByDay()[Storage.today()] === 90,
       "study time is recorded per day: " + Storage.studySecondsByDay()[Storage.today()] + "s");

// ---------- translation helper ----------
// A machine-translation result saved in the cache before the glossary knew a
// phrase must never win over the app's own Spanish (regression: the reports).
localStorage.setItem("englishCoach.trCache", JSON.stringify({
  "en|es|Standup starts at nine thirty every morning.":
    "El stand-up empieza a las nueve y media todas las mañanas."
}));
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
                 "numbers-dates", "tech-stack", "daily-life", "travel", "performing"]) {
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
                 "numbers-dates", "tech-stack", "daily-life", "travel", "performing"]) {
  for (let i = 0; i < 25; i++) {
    Games.buildModule(m, 8).forEach(q => {
      if (q.type !== "fill") return;
      const s = q.sentence || "";
      if (!/_{3,}/.test(s) && q.prompt !== Lang.s("Type the English", "Escribe la palabra en inglés")) gaplessFill.push(m + ":" + q.itemId);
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
                 "numbers-dates", "tech-stack", "daily-life", "travel", "performing"]) {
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
                 "numbers-dates", "tech-stack", "daily-life", "travel", "performing"]) {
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

// ---------- Daily words: 5 a day + endless practice ----------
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
assert(d1.dayNum === 1 && d1.dailyIds.length === 5,
       `day 1 asks 5 words (day ${d1.dayNum}, ${d1.dailyIds.length} words)`);
assert(new Set(d1.dailyIds).size === 5, "day 1 words are unique");
assert(Storage.dwPlan("2026-03-02").dailyIds.join() === d1.dailyIds.join(),
       "the same day always shows the same words");
// 3 known (correct → dropped for good), 2 failed (noted → come back)
d1.dailyIds.forEach((id, i) => Storage.dwAnswer(id, i < 3, "2026-03-02"));
const d1done = Storage.dwPlan("2026-03-02");
assert(d1done.doneToday && d1done.pendingDaily.length === 0, "once answered, day 1 is marked done");
assert(d1done.known === 3, "a correct answer marks the word as known: " + d1done.known);
assert(d1done.failedIds.length === 2, "a wrong answer notes the word: " + d1done.failedIds.length);
assert(d1done.tomorrowFailed === 2 && d1done.tomorrowNew === 3,
       `tomorrow is ${d1done.tomorrowFailed} failed + ${d1done.tomorrowNew} fresh words`);

const knownIds = d1.dailyIds.slice(0, 3);
const failedDay1 = d1.dailyIds.slice(3);
const d2 = Storage.dwPlan("2026-03-03");
assert(d2.dayNum === 2 && d2.dailyIds.length === 5, "day 2 asks 5 words");
assert(knownIds.every(id => !d2.dailyIds.includes(id)), "day 2 never repeats a word you know");
assert(failedDay1.every(id => d2.dailyIds.includes(id)), "day 2 brings back the words you failed");
assert(d2.dailyIds.filter(id => !d1.dailyIds.includes(id)).length === 3,
       "…and tops the day up with 3 fresh words");

// fail one today → not again today, but tomorrow
const failId = d2.dailyIds[0];
Storage.dwAnswer(failId, false, "2026-03-03");
const d2b = Storage.dwPlan("2026-03-03");
assert(!d2b.pendingDaily.includes(failId), "a word failed today does not come back the same day");
assert(d2b.failedIds.includes(failId), "…but it stays in the noted list");

// ONE correct answer takes a word out for good
const gradId = d2.dailyIds[1]; // a different word of the same five
assert(gradId !== failId, "the test words are different");
Storage.dwAnswer(gradId, true, "2026-03-03");
const d2c = Storage.dwPlan("2026-03-03");
assert(!d2c.pendingDaily.includes(gradId), "a known word is done for the day");
assert(!d2c.failedIds.includes(gradId), "one correct answer forgets the word for good");

const d3 = Storage.dwPlan("2026-03-04");
assert(d3.dailyIds.includes(failId), "a failed word comes back the next day");
assert(!d3.dailyIds.includes(gradId), "the known word never comes back on later days");
assert(!Storage.dwNextBatch(50, "2026-03-04").includes(gradId),
       "…nor in the endless practice");
assert(d3.known === 4, "known counter grows: " + d3.known);

// --- questions: everything is typed, nothing is shown beforehand ---
const dwQs = Games.buildDailyWords(d3);
assert(dwQs.length === d3.pendingDaily.length,
       "the daily session holds exactly today's words (" + dwQs.length + ")");
assert(dwQs.length > 0 && dwQs.every(q => q.type === "fill"),
       "the daily session is 100% typed (no multiple choice)");
const dwFillBad = dwQs.filter(q => {
  const w = dwDeck.find(x => x.id === q.itemId) || {};
  return !q.accept || !q.accept.includes(q.answer) || !q.keepSentence ||
         !q.noTranslate || !q.placeholder || q.sentence !== w.en || !q.dw;
});
assert(dwFillBad.length === 0,
       "each question types the meaning of the shown word (" +
       dwFillBad.slice(0, 2).map(q => q.itemId).join(", ") + ")");

// every word of the deck builds a leak-free typed question
const dwAllBad = [];
dwDeck.forEach(w => {
  const q = Games.qDailyWordReview(w);
  if (!q.keepSentence || !q.noTranslate) dwAllBad.push("flags:" + w.en);
  if (!q.accept || !q.accept.includes(q.answer)) dwAllBad.push("accept:" + w.en);
  if (q.sentence !== w.en) dwAllBad.push("sentence:" + w.en);
  if (!q.dw || q.type !== "fill") dwAllBad.push("type:" + w.en);
});
assert(dwAllBad.length === 0,
       "no question can reveal its own answer (" + dwAllBad.slice(0, 3).join(" | ") + ")");
const dwFromIds = Games.buildDailyWordsFromIds([d3.dailyIds[0], d3.dailyIds[1]]);
assert(dwFromIds.length === 2 && dwFromIds.every(q => q.type === "fill"),
       "the endless practice builds typed questions from ids");

// --- ❗ repeat marker: the previous day a word was asked is remembered ---
{
  const snap = localStorage.getItem("englishCoach.dw.v1");
  const id = "dw-repeat-test"; // a word with no history of its own
  const raw = () => JSON.parse(localStorage.getItem("englishCoach.dw.v1")).words;
  Storage.dwAnswer(id, false, "2026-04-01");
  assert(!raw()[id].prevLast, "the first time a word is asked there is no earlier day");
  Storage.dwAnswer(id, true, "2026-04-02");
  assert(raw()[id].prevLast === "2026-04-01",
         "the next day remembers the earlier one: " + raw()[id].prevLast);
  Storage.dwAnswer(id, false, "2026-04-02"); // same day again must not move it
  assert(raw()[id].prevLast === "2026-04-01",
         "answering twice the same day keeps the marker");
  const merged = Storage.mergeDw({ log: {}, words: { [id]: { s: 0, f: 0, last: "2026-04-03", prevLast: "2026-04-02" } } });
  assert(merged.words[id].prevLast === "2026-04-02",
         "the merge keeps the later earlier-day: " + merged.words[id].prevLast);
  assert(merged.words[id].last === "2026-04-03", "…and the newer last day");
  localStorage.setItem("englishCoach.dw.v1", snap);
}

// --- the gloss the learner reported as a typo, plus the century note ---
{
  const recent = dwDeck.find(w => w.en === "recently");
  assert(!!recent && recent.es === "recientemente",
         "recently is spelled right in Spanish: " + (recent ? recent.es : "missing"));
  const cen = dwDeck.find(w => w.en === "century");
  const qCen = Games.qDailyWordReview(cen);
  assert(/centenario/i.test(qCen.explanationEs),
         "century explains «siglo» vs «centenario» in the feedback");
  assert(!qCen.accept.includes("centenario"),
         "…but «centenario» is still not accepted as the meaning");
}

// two more misses from yesterday → three failed words in total must come
// back MIXED with new ones, never dumped one after another
Storage.dwAnswer(d3.dailyIds[1], false, "2026-03-04");
Storage.dwAnswer(d3.dailyIds[2], false, "2026-03-04");

// --- the endless practice queue: failed words come back MIXED, known words gone ---
const idxOf = id => dwDeck.findIndex(x => x.id === id);
const dwWords = () => JSON.parse(localStorage.getItem("englishCoach.dw.v1") || '{"words":{}}').words;
const q0 = Storage.dwNextBatch(5, "2026-03-05");
assert(q0.length === 5 && new Set(q0).size === 5,
       "the endless practice fills a batch of 5: " + q0.length);
// a word counts as "already failed" only with real history — dwPlan also
// writes placeholder entries for scheduled words, and those are still new
const wasFailed = id => { const st = dwWords()[id]; return !!st && ((st.f || 0) > 0 || !!st.last); };
const back0 = q0.filter(wasFailed);
assert(back0.length >= 1 && back0.length <= 2,
       "yesterday's failures come back, at most half the batch: " + back0.length + "/5");
const fresh0 = q0.filter(id => !wasFailed(id));
assert(fresh0.length >= 3,
       "…interleaved with new words instead of dumped in a row: " + fresh0.length + "/5");
assert(fresh0.every((id, i) => i === 0 || idxOf(id) > idxOf(fresh0[i - 1])),
       "the new words keep the deck order (most used first)");
assert(!q0.some(id => knownIds.includes(id) || id === gradId),
       "known words are never in the batch");
q0.forEach(id => Storage.dwAnswer(id, true, "2026-03-05"));
const q1 = Storage.dwNextBatch(5, "2026-03-05");
assert(q1.length === 5 && new Set(q1).size === 5 && q1.every(id => !q0.includes(id)),
       "the next batch continues with fresh words");
const fresh1 = q1.filter(id => !wasFailed(id));
assert(fresh1.length >= 4,
       "the last failed word comes back alone, not as a block: " + (5 - fresh1.length) + "/5");
assert(fresh1.every((id, i) => i === 0 || idxOf(id) > idxOf(fresh1[i - 1])), "…still in deck order");
assert(q1.every(id => !knownIds.includes(id) && id !== gradId),
       "and never a word answered correctly today");

// typed answers: accents optional, every alternative accepted
assert(Games.normalize("está") === Games.normalize("esta"),
       "typed Spanish works with or without accents");
const dwAcc = Games.dwAccepts({ es: "ser/estar" });
assert(dwAcc.includes("ser") && dwAcc.includes("estar") && dwAcc.includes("ser o estar"),
       "alternatives are all accepted: " + dwAcc.join(", "));

// ---------- every meaning a learner reported is accepted (informes (2)) ----------
{
  const byEn = en => window.DAILY_WORDS.find(w => w.en === en);
  // exactly what was typed in reports [4]…[39]
  const reported = [
    ["so", "Entonces"], ["so", "entonces"], ["their", "sus"], ["her", "su"],
    ["her", "Suya"], ["report", "Reporte"], ["report", "reporte"],
    ["near", "Proximo"], ["area", "Area"], ["before", "Antes"],
    ["hold", "Mantener"], ["early", "Pronto"], ["help", "Ayuda"],
    ["change", "Cambio"], ["most", "Mas"], ["after", "Despues"],
    ["resume", "Continuar"], ["good", "Bien"], ["your", "Tuyo/vuestro"],
    ["take", "Coger"], ["me", "Mi"], ["me", "yo"],
    // reports [28]…[39]
    ["some", "algun"], ["any", "algun"], ["training", "entrenamiento"],
    ["branch", "rama"], ["issue", "incidencia"], ["left", "izquierda"],
    ["next", "siguiente"], ["company", "compañia"], ["status", "estado"],
    // reports [40]…[61] — the double-meaning audit (informes (1), 61 total)
    ["bad", "mal"], ["sit", "sentar"], ["clear", "limpiar"], ["clear", "vaciar"],
    ["law", "norma"], ["encryption", "encriptacion"], ["child", "hijo"],
    ["doctor", "doctor"], ["hit", "golpe"], ["drop", "lanzamiento"],
    ["headset", "cascos"], ["increase", "incrementar"], ["skin", "apariencia"],
    ["develop", "desarrollo"], ["glass", "vaso"], ["retro", "antiguo"],
    ["sorry", "perdon"], ["clothes", "prendas"], ["refund", "devolucion"],
    ["fight", "luchar"], ["free", "gratis"]
  ];
  const rejected = [];
  reported.forEach(([en, typed]) => {
    const w = byEn(en);
    if (!w || !Games.fillAccepts(Games.dwAccepts(w), typed)) rejected.push(en + " ← " + typed);
  });
  assert(rejected.length === 0,
         "every meaning reported by a learner is accepted (" + rejected.join(", ") + ")");

  // the two that are not bugs keep their own meaning
  assert(!Games.fillAccepts(Games.dwAccepts(byEn("customer")), "consumidor"),
         "customer keeps its own gloss (consumer is a different word)");
  assert(!Games.fillAccepts(Games.dwAccepts(byEn("manager")), "manager"),
         "the Spanish test does not take the English word");
  assert(!Games.fillAccepts(Games.dwAccepts(byEn("him")), "su"),
         "him has no possessive — \"su\" belongs to his / her / its");
  assert(!Games.fillAccepts(Games.dwAccepts(byEn("seem")), "similar"),
         "report [34]: similar is an adjective, seem is a verb (parecer)");
  assert(!Games.fillAccepts(Games.dwAccepts(byEn("issue")), "implementacion"),
         "report [32]: implementación is not what issue means (incidencia is)");

  // the matcher's own tolerances
  assert(Games.fillAccepts(["la mayoría"], "mayoria"), "a missing article is not the word");
  assert(Games.fillAccepts(["antes de"], "antes"), "the \"de\" of a preposition may be dropped");
  assert(Games.fillAccepts(["cerca de"], "cerca"), "…for \"cerca de\" too");
  assert(!Games.fillAccepts(["bueno"], ""), "an empty answer is never right");
  assert(!Games.fillAccepts(["bueno"], "mal"), "a wrong answer stays wrong");
}

// ---------- the deck gloss audit: every double meaning we added is accepted ----------
{
  const byEn = en => window.DAILY_WORDS.find(w => w.en === en);
  // reports [40]…[61] are asserted above; these are the deck-audit additions
  // (original gloss kept as the first segment, new meanings appended)
  const audit = [
    ["back", "espalda"], ["well", "pozo"], ["right", "derecha"], ["book", "reservar"],
    ["power", "energia"], ["job", "empleo"], ["head", "jefe"], ["talk", "charla"],
    ["offer", "oferta"], ["break", "descanso"], ["program", "programar"], ["hope", "esperanza"],
    ["letter", "letra"], ["plant", "plantar"], ["care", "cuidar"], ["bank", "orilla"],
    ["table", "tabla"], ["wall", "pared"], ["store", "almacenar"], ["train", "entrenar"],
    ["cross", "cruzar"], ["text", "mensaje"], ["bill", "ley"], ["bear", "soportar"],
    ["fair", "feria"], ["save", "ahorrar"], ["save", "salvar"], ["let", "permitir"],
    ["park", "estacionar"], ["love", "querer"], ["short", "bajo"], ["pretty", "bastante"],
    ["wonder", "preguntarse"], ["dream", "sonar"], ["safe", "caja fuerte"], ["sentence", "oracion"],
    ["measure", "medida"], ["control", "controlar"], ["bit", "poco"], ["raise", "aumentar"],
    ["forward", "reenviar"], ["choose", "escoger"],
    ["salary", "sueldo"], ["colleague", "companero"], ["goal", "gol"], ["update", "actualizar"],
    ["bug", "fallo"], ["code", "codificar"], ["log", "registrar"], ["process", "procesar"],
    ["file", "archivar"], ["monitor", "supervisar"], ["promotion", "promocion"], ["profit", "ganancia"],
    ["quarter", "cuarto"], ["review", "resena"], ["contact", "contactar"], ["owner", "dueno"],
    ["design", "diseno"],
    ["juice", "zumo"], ["computer", "ordenador"], ["cake", "tarta"], ["angry", "enfadado"],
    ["flat", "piso"]
  ];
  const rejected = [];
  audit.forEach(([en, typed]) => {
    const w = byEn(en);
    if (!w || !Games.fillAccepts(Games.dwAccepts(w), typed)) rejected.push(en + " <- " + typed);
  });
  assert(rejected.length === 0,
         "the deck's double meanings are all accepted (" + rejected.join(", ") + ")");
  // the original gloss must stay FIRST: the UI answers with es.split("/")[0]
  const firstSeg = { free: "libre", clear: "claro", bad: "malo", sorry: "lo siento",
                     encryption: "cifrado", headset: "auriculares", refund: "reembolso" };
  const firstBad = Object.keys(firstSeg).filter(en => {
    const w = byEn(en);
    return !w || w.es.split("/")[0] !== firstSeg[en];
  });
  assert(firstBad.length === 0, "the original gloss still leads every entry (" + firstBad.join(", ") + ")");
}

// ---------- the Slow button really asks for a slower voice (reports [46]/[52]) ----------
{
  const uNorm = Speech.speak("appear");
  const uSlow = Speech.speakSlow("appear");
  assert(!!uNorm && uNorm.rate === 1.0, "normal playback asks for rate 1.0: " + (uNorm && uNorm.rate));
  assert(!!uSlow && uSlow.rate === 0.7, "the Slow button asks for rate 0.7: " + (uSlow && uSlow.rate));
  assert(uSlow.rate < uNorm.rate, "slow is slower than normal");
}

// ---------- Speak: digits, a/an and hesitations are not pronunciation errors ----------
load("speechpractice.js");
{
  assert(SpeechPractice.PROMPTS.length >= 100,
         "Speak has plenty of sentences to practice: " + SpeechPractice.PROMPTS.length);
  assert(new Set(SpeechPractice.PROMPTS.map(p => p.text)).size === SpeechPractice.PROMPTS.length,
         "every Speak sentence is unique (each one has its own progress key)");
  assert(SpeechPractice.similarity("Seven red pens are on the desk.", "7 red pens are on the desk") === 1,
         "the recognizer writing a digit instead of the word costs nothing");
  assert(SpeechPractice.similarity("I have a hour before the meeting.", "I have an hour before the meeting.") === 1,
         "a vs an is not a mistake");
  assert(SpeechPractice.similarity("I think, um, this is right", "I think this is right") === 1,
         "a hesitation (um) costs nothing");
  assert(SpeechPractice.similarity("chose", "choose") < 1, "chose and choose stay different words");
  const d = SpeechPractice.wordDiff("Seven red pens are on the desk.", "seven red bands are on the desk");
  assert(d.missing.join() === "pens" && d.extra.join() === "bands",
         "the word diff names the missed and the invented word: " + JSON.stringify(d));
  assert(d.matched === 6 && d.total === 7, "…and counts the matched words: " + d.matched + "/" + d.total);
}

// ---------- Notas: the learner's own notepad, merged like the reports ----------
{
  localStorage.removeItem("englishCoach.notes");
  const n1 = Notes.add("though - Nota: se dice douh");
  assert(Notes.count() === 1, "a note is saved: " + Notes.count());
  Notes.update(n1.id, "though - Nota: se dice /ðoʊ/");
  assert(Notes.load()[0].text.indexOf("/ðoʊ/") !== -1, "a note is edited in place");
  Notes.add("reach out - contactar a alguien");
  assert(Notes.count() === 2, "two notes side by side: " + Notes.count());
  assert(Notes.load()[0].text.indexOf("though") === 0,
         "notes keep insertion order (oldest first)");
  // another device edited one of them and added a third → union, newest wins
  Notes.merge([
    { id: n1.id, text: "though - remate: se dice douh",
      created: n1.created, updated: "2999-01-01T00:00:00.000Z" },
    { id: "n-remote", text: "kick off - empezar",
      created: "2026-01-01T00:00:00.000Z", updated: "2026-01-01T00:00:00.000Z" }
  ]);
  assert(Notes.count() === 3, "merge keeps every note once: " + Notes.count());
  assert(Notes.load().find(x => x.id === n1.id).text.indexOf("remate") !== -1,
         "the newest edit wins when both devices changed the same note");
  Notes.remove("n-remote");
  assert(Notes.count() === 2, "a note can be deleted: " + Notes.count());
  assert(!Notes.load().some(x => x.id === "n-remote"), "…and it is really gone");
  Notes.clear();
  assert(Notes.count() === 0, "the notepad can be emptied");
}

// ---------- cloud sync: two devices merge instead of overwriting ----------
{
  const snapshot = { ...localStorage._d };
  const fresh = dev => { localStorage._d = {}; localStorage.setItem("englishCoach.deviceId", dev); };

  // device A (the phone): 10 min of study, 250 endless words, its own report
  fresh("devPhone");
  Storage.addXP(100);
  Storage.addStudyTime(600);
  Storage.addInfinite(250);
  Storage.dwAnswer(window.DAILY_WORDS[0].id, true, "2026-11-30");
  Reports.add({ id: "r-mobile", category: "ui", note: "desde el móvil" });
  Notes.add("though - Nota: se dice douh (móvil)");
  localStorage.setItem("englishCoach.examHistory",
    JSON.stringify([{ id: "ex1", date: "30/11/2026", score: 8, total: 10, ts: 1 }]));
  const phonePayload = CloudSync.buildPayload();
  assert(!!phonePayload.reports && phonePayload.reports.length === 1,
         "the payload carries the reports: " + (phonePayload.reports || []).length);
  assert(!!phonePayload.notes && phonePayload.notes.length === 1,
         "the payload carries the notes: " + (phonePayload.notes || []).length);

  // device B (the PC): its own 5 min and its own report, then pulls the phone's
  fresh("devPc");
  Storage.addXP(50);
  Storage.addStudyTime(300);
  Reports.add({ id: "r-pc", category: "audio", note: "desde la pc" });
  Notes.add("through - por medio (pc)");

  assert(CloudSync.applyPayload(phonePayload) === true, "the phone's payload applies on the PC");
  assert(Storage.load().xp === 150, "XP of both devices adds up: " + Storage.load().xp);
  assert(Storage.studySeconds() === 900,
         "study time is 10 min + 5 min, never 0: " + Storage.studySeconds() + "s");
  assert(Storage.studySecondsByDay()[Storage.today()] === 900,
         "both devices' minutes land on the same calendar day: " +
         Storage.studySecondsByDay()[Storage.today()] + "s");
  assert(Storage.infiniteCount() === 250,
         "the endless counter travels with the sync: " + Storage.infiniteCount());
  assert(Reports.count() === 2, "reports of both devices are kept: " + Reports.count());
  assert(Reports.load().some(r => r.id === "r-mobile"), "the phone's report reached the PC");
  assert(Notes.count() === 2, "notes of both devices are kept: " + Notes.count());
  assert(Notes.load().some(n => String(n.text).indexOf("móvil") !== -1),
         "the phone's note reached the PC");
  assert(JSON.parse(localStorage.getItem("englishCoach.examHistory")).length === 1,
         "exam history is kept");

  // a payload written by the OLD version (no per-device counters): its scalars
  // become the shared *Base (merged with max, so two old devices never double
  // count) and everything counted since then is added on top of it
  CloudSync.applyPayload({
    app: "english-coach",
    progress: { xp: 400, studySeconds: 1200, streak: 3, lastStudyDate: "2026-11-30",
                itemStats: {}, studyDates: ["2026-11-30"] }
  });
  assert(Storage.load().xp === 550,
         "legacy cloud progress is added, not swapped in: " + Storage.load().xp);
  assert(Storage.studySeconds() === 2100,
         "legacy study time (1200s) + both devices' new time (900s): " +
         Storage.studySeconds() + "s");
  // syncing the very same payload again must not double any day's minutes
  const dayMapBefore = JSON.stringify(Storage.studySecondsByDay());
  CloudSync.applyPayload({ app: "english-coach", progress: Storage.load() });
  assert(JSON.stringify(Storage.studySecondsByDay()) === dayMapBefore,
         "a re-sync never doubles a day's study time");

  // daily words: "known" wins, both devices' noted words survive
  fresh("devPhone2");
  Storage.dwAnswer("dw0001", true, "2026-11-30");
  const phoneDw = JSON.parse(localStorage.getItem("englishCoach.dw.v1"));
  fresh("devPc2");
  Storage.dwAnswer("dw0001", false, "2026-11-30");
  Storage.dwAnswer("dw0002", false, "2026-11-30");
  const mergedDw = Storage.mergeDw(phoneDw);
  assert(mergedDw.words.dw0001.s === 1, "one correct answer stays known after a merge");
  assert(mergedDw.words.dw0001.f === 1 && mergedDw.words.dw0002.f === 1,
         "both devices' noted words survive the merge");

  // a word already on screen is never queued again in the same session
  const queued = Storage.dwNextBatch(5, "2026-06-01");
  const next = Storage.dwNextBatch(5, "2026-06-01", queued.slice(0, 2));
  assert(queued.length === 5 && next.length === 5,
         "the endless batches stay full: " + queued.length + "/" + next.length);
  assert(!next.some(id => queued.slice(0, 2).includes(id)),
         "a word on screen is never asked twice in one session");

  localStorage._d = snapshot;
}

// ---------- "borrar informes" sticks: the cloud cannot bring them back ----------
{
  const snapshot = { ...localStorage._d };
  const fresh = dev => { localStorage._d = {}; localStorage.setItem("englishCoach.deviceId", dev); };

  // the phone still holds the old reports and pushes them to the cloud
  fresh("devPhoneOld");
  Reports.add({ id: "r-old", ts: "2020-06-01T00:00:00.000Z", category: "ui", note: "viejo" });
  const cloudPayload = CloudSync.buildPayload();
  assert(cloudPayload.reports.length === 1, "the cloud payload carries the old report");
  assert(cloudPayload.reportsClearedAt === "",
         "a device that never cleared sends no tombstone: '" + cloudPayload.reportsClearedAt + "'");

  // the PC clears its list…
  fresh("devPcClear");
  Reports.add({ id: "r-pc-old", ts: "2020-07-01T00:00:00.000Z", category: "ui", note: "también viejo" });
  Reports.clear();
  assert(Reports.count() === 0, "clear empties the list: " + Reports.count());
  const clearedCut = Reports.clearedAt();
  assert(!!clearedCut, "clear remembers when it happened: " + clearedCut);

  // …and anything written after it survives
  Reports.add({ id: "r-new", category: "audio", note: "después de borrar" });
  assert(Reports.count() === 1, "a report written after the clear is kept: " + Reports.count());

  // the phone's OLD payload arrives, exactly like the auto-sync on load does
  assert(CloudSync.applyPayload(cloudPayload) === true, "the old cloud payload applies");
  assert(!Reports.load().some(r => r.id === "r-old"),
         "the cloud's old report does NOT come back after the clear");
  assert(Reports.load().some(r => r.id === "r-new"),
         "the report made after the clear survives the merge");
  assert(Reports.count() === 1, "still exactly one report: " + Reports.count());

  // the tombstone travels too: the other device learns about the clear
  const clearedPayload = CloudSync.buildPayload();
  assert(clearedPayload.reportsClearedAt === clearedCut,
         "the payload carries the clear moment: " + clearedPayload.reportsClearedAt);
  fresh("devPhoneClear");
  Reports.add({ id: "r-phone-old", ts: "2020-08-01T00:00:00.000Z", category: "ui", note: "del móvil, viejo" });
  CloudSync.applyPayload(clearedPayload);
  assert(!Reports.load().some(r => r.id === "r-phone-old"),
         "the other device's clear also drops its own old reports");
  assert(Reports.load().some(r => r.id === "r-new"),
         "…while the report written after the clear reaches it");

  localStorage._d = snapshot;
}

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

  // ---------- a stale machine translation in the cache never beats the glossary ----------
  calls.length = 0;
  const staleOut = await window.Translate.translate(
    "Standup starts at nine thirty every morning.", { from: "en", to: "es" });
  assert(staleOut === "La reunión diaria empieza a las nueve y media.",
         "the curated Spanish wins over the cached machine result: " + staleOut);
  assert(calls.length === 0, "a glossary hit never goes to the network (" + calls.length + ")");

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

  // ---------- Conversation practice (free) and the oral exam (AI, gated) ----------
  load("data/conversations.js");
  load("data/oral-exam.js");
  {
    const cv = window.CONVERSATIONS || [];
    assert(cv.length >= 20, "conversation practice questions: " + cv.length);
    const cvIds = cv.map(c => c.id);
    assert(new Set(cvIds).size === cvIds.length, "conversation ids are unique");
    assert(new Set(cv.map(c => c.question)).size === cv.length, "conversation questions are unique");
    const cvBad = cv.filter(c => !c.id || !c.topic || !c.question || !c.answer || !c.es ||
      !Array.isArray(c.keys) || c.keys.length < 4 ||
      c.keys.some(k => String(c.answer).toLowerCase().indexOf(String(k).toLowerCase()) === -1) ||
      /e\.g\./i.test([c.question, c.answer, c.es].join(" ")));
    assert(cvBad.length === 0,
      "every conversation carries the key points it scores (" + cvBad.map(c => c.id).join(", ") + ")");

    const ex = window.ORAL_EXAM || [];
    assert(ex.length >= 6, "oral exam questions: " + ex.length);
    const exIds = ex.map(e => e.id);
    assert(new Set(exIds).size === exIds.length, "oral exam ids are unique");
    const exBad = ex.filter(e => !e.id || !e.category || !e.question || !e.modelAnswer || !e.es ||
      !Array.isArray(e.keys) || e.keys.length < 4 ||
      e.keys.some(k => String(e.modelAnswer).toLowerCase().indexOf(String(k).toLowerCase()) === -1) ||
      !/\?$/.test(String(e.question).trim()) ||
      /e\.g\./i.test([e.question, e.modelAnswer, e.es].join(" ")));
    assert(exBad.length === 0,
      "every exam question is complete and its keys sit in the model answer (" + exBad.map(e => e.id).join(", ") + ")");
    assert(!/TOEFL|Duolingo|IELTS/i.test(JSON.stringify(ex) + JSON.stringify(cv)),
      "no exam brands in the oral content");

    // the free scorer: key points + enough words to count as a real answer
    const s1 = SpeechPractice.practiceScore(["deploy", "rollback", "tests"],
      "we deploy the rollback of tests every day with care");
    assert(s1.hit.length === 3 && s1.missing.length === 0 && s1.score === 95,
      "free score: all key points and a long answer (" + s1.score + ")");
    const s2 = SpeechPractice.practiceScore(["finish"], "I am finishing the review now");
    assert(s2.hit.length === 1, "an inflected form still counts as the key point");
    const s3 = SpeechPractice.practiceScore(["alpha", "beta"], "alpha only");
    assert(s3.hit.length === 1 && s3.missing.indexOf("beta") !== -1,
      "a key point that was not said is reported as missing");
    const s4 = SpeechPractice.practiceScore(["anything"], "");
    assert(s4.score === 0 && s4.missing.length === 1, "no answer scores zero");

    // manual-stop recording API (exam/conversation answers are conversations,
    // not one-shot sentences) and prompt pools for profile theming
    assert(typeof SpeechPractice.beginRecording === "function",
           "manual-stop recording API exists");
    const mPool = SpeechPractice.PROMPTS.filter(p => p.focus !== "meetings");
    const mPicked = SpeechPractice.pickPrompts(50, mPool);
    assert(mPicked.every(p => p.focus !== "meetings") &&
           mPicked.length === Math.min(50, mPool.length),
           "pickPrompts can draw from a filtered pool (" + mPicked.length + " of " + mPool.length + ")");
  }

  // ---------- The oral exam API: passphrase gate first, AI key server-side ----------
  {
    const cryptoMod = require("crypto");
    const handler = require("./api/oral-grade.js");
    delete process.env.OPENCODE_GO_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.ORAL_EXAM_PASS_SHA256;
    const run = (method, body) => new Promise(resolve => {
      const t = setTimeout(() => resolve({ status: -1, body: {} }), 4000);
      const done = v => { clearTimeout(t); resolve(v); };
      const res = {
        code: 200,
        status(c) { this.code = c; return this; },
        json(j) { done({ status: this.code, body: j }); }
      };
      Promise.resolve(handler({ method, body }, res))
        .catch(e => done({ status: 500, body: { error: "throw: " + e.message } }));
    });
    let r = await run("GET", {});
    assert(r.status === 405, "oral-grade rejects GET (" + r.status + ")");
    r = await run("POST", { pass: "x" });
    assert(r.status === 503, "without a stored passphrase the API answers 503, not 401 (" + r.status + ")");
    process.env.ORAL_EXAM_PASS_SHA256 = cryptoMod.createHash("sha256").update("s3cret pass").digest("hex");
    r = await run("POST", { pass: "wrong", ping: true });
    assert(r.status === 401 && r.body.error === "bad-pass", "a wrong passphrase is refused (" + r.status + ")");
    r = await run("POST", { pass: "s3cret pass", ping: true });
    assert(r.status === 200 && r.body.ok === true, "the right passphrase pings OK");
    assert(r.body.configured === false, "the ping reports the AI keys are not configured yet");
    r = await run("POST", { pass: "s3cret pass" });
    assert(r.status === 400, "no question and no transcript → 400 (" + r.status + ")");
    r = await run("POST", { pass: "s3cret pass", question: "Tell me about yourself.", transcript: "I am a developer." });
    assert(r.status === 503 && r.body.error === "ai-unavailable",
      "gate open but no AI keys → 503 ai-unavailable, never a crash (" + r.status + ")");
    delete process.env.ORAL_EXAM_PASS_SHA256;
  }

  // ---------- Profiles: one app for developer, travel, general and performer ----------
  {
    const P = window.Profiles;
    assert(P && Object.keys(P.DEFS).length === 4,
      "four profiles: " + (P ? Object.keys(P.DEFS).join(",") : "missing"));
    ["dev", "travel", "general", "performing"].forEach(id => assert(!!P.DEFS[id], "profile exists: " + id));
    const known = new Set(["grammar", "tenses", "pronunciation", "false-friends",
      "reductions", "phrasal", "connectors", "tech", "tech-stack", "daily-life",
      "idioms", "collocations", "business-email", "reading", "numbers-dates",
      "hr-vocab", "listening", "speak", "conversation", "oral-exam", "meetings",
      "interview", "flashcards", "review", "travel", "performing"]);
    const badHidden = [];
    Object.keys(P.DEFS).forEach(id => (P.DEFS[id].hidden || []).forEach(m => {
      if (!known.has(m)) badHidden.push(id + ":" + m);
    }));
    assert(badHidden.length === 0, "hidden cards are real lesson cards (" + badHidden.join(", ") + ")");
    assert(P.DEFS.dev.hidden.length === 0, "the developer profile hides nothing (the current app stays the same)");
    assert(P.active() === "dev", "a fresh install starts on the developer profile: " + P.active());
    assert(P.DEFS.travel.hidden.indexOf("tech") !== -1 && P.DEFS.travel.hidden.indexOf("oral-exam") !== -1,
      "travel hides the dev-only cards");
    assert(P.allowsTopic("travel", "travel") && !P.allowsTopic("technical", "travel"),
      "travel only asks travel-appropriate questions");
    assert(P.allowsTopic("career", "general") && !P.allowsTopic("meetings", "general"),
      "general keeps the workplace, drops the dev talk");
    assert(P.DEFS.performing.hidden.indexOf("tech") !== -1 &&
           P.DEFS.performing.hidden.indexOf("oral-exam") !== -1 &&
           P.DEFS.performing.hidden.indexOf("performing") === -1,
      "the performer profile hides the dev-only cards and keeps its own");
    assert(P.allowsTopic("small talk", "performing") && !P.allowsTopic("technical", "performing"),
      "the performer profile asks only general and travel topics");
    assert(P.DEFS.travel.hidden.indexOf("performing") !== -1 &&
           P.DEFS.general.hidden.indexOf("performing") !== -1,
      "the other profiles hide the performing-arts card");

    const tv = window.TRAVEL;
    assert(tv.length >= 35, "travel vocabulary: " + tv.length);
    const tvIds = tv.map(t => t.id);
    assert(new Set(tvIds).size === tvIds.length, "travel ids are unique");
    const terms = tv.map(t => t.term);
    assert(new Set(terms).size === terms.length, "travel terms are unique");
    const cats = new Set(["airport", "hotel", "restaurant", "directions", "transport", "shopping", "emergency"]);
    const tvBad = tv.filter(t => !t.id || !t.term || !t.es || !t.example || !cats.has(t.category) ||
      t.example.toLowerCase().indexOf(t.term.toLowerCase()) === -1 ||
      /e\.g\./i.test(t.term + t.es + t.example));
    assert(tvBad.length === 0,
      "every travel term sits inside its example (" + tvBad.map(t => t.id).join(", ") + ")");

    // performing-arts vocabulary: same guarantees as the travel pool
    const pa = window.PERFORMING;
    assert(pa && pa.length >= 40, "performing vocabulary: " + (pa ? pa.length : "missing"));
    const paIds = pa.map(t => t.id);
    assert(new Set(paIds).size === paIds.length, "performing ids are unique");
    const paTerms = pa.map(t => t.term);
    assert(new Set(paTerms).size === paTerms.length, "performing terms are unique");
    const paCats = new Set(["audition", "studio", "stage", "contracts", "dance"]);
    const paBad = pa.filter(t => !t.id || !t.term || !t.es || !t.example || !paCats.has(t.category) ||
      t.example.toLowerCase().indexOf(t.term.toLowerCase()) === -1 ||
      /e\.g\./i.test(t.term + t.es + t.example));
    assert(paBad.length === 0,
      "every performing term sits inside its example (" + paBad.map(t => t.id).join(", ") + ")");

    // the daily lesson follows the active profile
    const orig = P.active();
    P.set("travel");
    const dailyT = Games.buildDaily();
    assert(dailyT.length >= 10, "travel daily lesson: " + dailyT.length + " questions");
    assert(dailyT.some(q => /^tr\d/.test(q.itemId || "")), "travel daily practises travel terms");
    assert(dailyT.some(q => /^gr\d/.test(q.itemId || "")), "travel daily still includes grammar");
    P.set("general");
    const dailyG = Games.buildDaily();
    assert(dailyG.length >= 10, "general daily lesson: " + dailyG.length + " questions");
    assert(dailyG.some(q => /^gr\d/.test(q.itemId || "")), "general daily includes grammar");
    assert(!dailyG.some(q => /^tv\d/.test(q.itemId || "")), "general daily leaves tech vocabulary out");
    P.set("performing");
    const dailyP = Games.buildDaily();
    assert(dailyP.length >= 10, "performer daily lesson: " + dailyP.length + " questions");
    assert(dailyP.some(q => /^pa\d/.test(q.itemId || "")), "performer daily practises industry terms");
    assert(dailyP.some(q => /^gr\d/.test(q.itemId || "")), "performer daily still includes grammar");
    assert(!dailyP.some(q => /^tv\d/.test(q.itemId || "")), "performer daily leaves tech vocabulary out");
    P.set(orig);
    assert(P.active() === "dev", "the profile is restored for the rest of the suite: " + P.active());

    const tqs = Games.buildModule("travel", 10);
    assert(tqs.length === 10, "travel module builds 10 questions: " + tqs.length);
    const pqs = Games.buildModule("performing", 10);
    assert(pqs.length === 10, "performing module builds 10 questions: " + pqs.length);
    assert(tqs.filter(q => q.options).every(q => q.options.filter(o => o.correct).length === 1),
      "every travel choice has exactly one correct option");

    const allowed = window.CONVERSATIONS.filter(c => P.allowsTopic(c.topic, "travel"));
    assert(allowed.length >= 10 && allowed.every(c => c.topic === "small talk" || c.topic === "travel"),
      "travel conversations are small talk + travel: " + allowed.length);
  }

  console.log("\nAll smoke tests done.");
})().catch(e => { console.error("FAIL:", e); process.exit(1); });
