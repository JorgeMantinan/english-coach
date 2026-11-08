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
load("exams.js");
load("speech.js");
load("sfx.js");
load("storage.js");
load("games.js");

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

// ---------- option labels get spoken ----------
assert(Games.speakLabel("thought /θɔːt/") === "thought", "speakLabel strips IPA");
assert(Games.speakLabel("iː  (e.g. see)") === "see", "speakLabel prefers the e.g. example");
assert(Games.speakLabel("-") === "", "speakLabel skips empty labels");
assert(Games.speakLabel("ship / sheep") === "ship / sheep", "speakLabel keeps real word pairs");

// ---------- the 🔊 on a prompt must never play the answer ----------
load("data/pronunciation.js");
load("pronunciation.js");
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
                 "numbers-dates", "tech-stack", "daily-life", "meetings"]) {
  Games.buildModule(m, 12).forEach(checkLang);
}
window.EXAMS.forEach(ex => Games.buildExam(ex.id).forEach(checkLang));
Games.buildDaily().forEach(checkLang);
Pron.buildPronunciation(14).forEach(checkLang);
assert(noLang.length === 0, "every option set declares its language (" + noLang.slice(0, 3).join(" | ") + ")");

console.log("\nAll smoke tests done.");
