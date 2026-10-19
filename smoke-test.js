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

console.log("\nAll smoke tests done.");
