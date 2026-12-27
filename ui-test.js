// UI integration test: boots index.html in jsdom and drives the real interface.
//
//   npm i --no-save jsdom
//   node ui-test.js
//
// Covers: navigation, translation (🌐) buttons, answer feedback + explanations,
// the back-to-previous-question button, the dictionary, Sounds and fill-in questions.
let JSDOM, VirtualConsole;
try {
  ({ JSDOM, VirtualConsole } = require("jsdom"));
} catch (e) {
  console.error("This test needs jsdom:  npm i --no-save jsdom");
  process.exit(2);
}
const fs = require("fs");
const path = require("path");

const root = __dirname;
let html = fs.readFileSync(path.join(root, "index.html"), "utf8");

// Fake voice recognition, installed before any app script runs, so the whole
// Speak flow (record → score → word diff → report) can be driven in jsdom.
// The stub hands back window.__heardText plus a second candidate.
html = html.replace("<body>", `<body>
<script>
window.__heardText = "seven red pens are on the desk";
window.SpeechRecognition = function () {
  var rec = { lang: "", interimResults: false, maxAlternatives: 1,
              onresult: null, onerror: null, onend: null };
  rec.start = function () {
    setTimeout(function () {
      var texts = [window.__heardText, "seven red pens on the desk"];
      var list = texts.map(function (t) { return { transcript: t, confidence: 0.9 }; });
      list.isFinal = true; // manual-stop recording waits for final segments
      if (rec.onresult) rec.onresult({ results: [list] });
    }, 0);
  };
  rec.stop = function () {};
  return rec;
};
</script>`);

// inline every script so jsdom does not have to fetch resources
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => {
  const code = fs.readFileSync(path.join(root, src), "utf8");
  return "<script>" + code.replace(/<\/script>/g, "<\\/script>") + "</script>";
});
// lazy data pools: inline them too, so DataLoad sees every global as loaded
// and every view stays synchronous under the test
html = html.replace(/<script type="text\/x-lazy" data-src="([^"]+)" data-global="[^"]+"><\/script>/g, (m, src) => {
  const code = fs.readFileSync(path.join(root, src), "utf8");
  return "<script>" + code.replace(/<\/script>/g, "<\\/script>") + "</script>";
});

const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", e => {
  const s = String((e && e.message) || e);
  if (/Not implemented/.test(s)) return; // jsdom lacks scrollTo etc.
  errors.push("jsdomError: " + ((e && e.stack) || e));
});
vc.on("error", (...a) => errors.push("console.error: " + a.join(" ")));

const dom = new JSDOM(html, {
  url: "https://local.test/",
  runScripts: "dangerously",
  pretendToBeVisual: true,
  virtualConsole: vc
});

const { window } = dom;
const { document } = window;
window.confirm = () => true; // jsdom has no dialogs
window.alert = () => {};
// the app renders its own dialogs (js/dialog.js) — auto-accept them the same
// way, so no assertion ever blocks on a popup
if (window.Dialog) {
  window.Dialog.confirm = async () => true;
  window.Dialog.alert = async () => {};
}
const $ = sel => document.querySelector(sel);
const $$ = sel => Array.from(document.querySelectorAll(sel));
const click = el => { if (!el) throw new Error("click on null"); el.dispatchEvent(new window.MouseEvent("click", { bubbles: true })); };
// the app's own dialogs (js/dialog.js) answer on a microtask — after a click
// that can ask "are you sure?" the test has to let them run first
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms));

let failed = 0;
const ok = (cond, msg) => { if (!cond) { failed++; console.log("FAIL:", msg); } else console.log("ok:", msg); };

// Does the 🔊 on the statement point at exactly one option? (mirrors the app's
// guard: audio that the statement already displays is harmless)
function audioLeak() {
  const bigSay = $("#session-body .btn-listen[data-say]");
  if (!bigSay || $("#session-body #btn-slow")) return null; // listening task
  const loose = s => (String(s || "").toLowerCase().match(/[a-záéíóúñü][a-záéíóúñü']{1,}/g) || []);
  const say = window.Games.normalize(bigSay.dataset.say);
  const hits = $$("#session-body .mc-option").filter(o => {
    const t = window.Games.normalize(o.textContent);
    return t === say || (say.length >= 3 && t.indexOf(say) !== -1);
  });
  const shownText = [$("#session-body .q-prompt"), $("#session-body .q-sent")]
    .filter(Boolean).map(e => e.textContent).join(" ");
  const shown = new Set(loose(shownText));
  const alreadyShown = loose(bigSay.dataset.say).every(w => shown.has(w));
  return { say: bigSay.dataset.say, leaks: hits.length === 1 && !alreadyShown };
}

// stub the translation endpoint (echoes the direction so tests can assert it)
window.fetch = (url) => {
  const u = String(url);
  const q = decodeURIComponent((u.match(/q=([^&]*)/) || [])[1] || "");
  const sl = (u.match(/sl=([^&]*)/) || [])[1] || "?";
  const tl = (u.match(/tl=([^&]*)/) || [])[1] || "?";
  return Promise.resolve({
    ok: true, status: 200,
    json: () => Promise.resolve([[["TRAD[" + sl + ">" + tl + "]:" + q, "", null, null, 1]], null, "en"])
  });
};

// …and the oral exam's grading endpoint (the real one lives on the server and
// needs the owner's passphrase): "wrong-pass" is rejected like the API would.
const realFetch = window.fetch;
window.fetch = (url, opts) => {
  const u = String(url);
  if (u.indexOf("oral-grade") !== -1) {
    let body = {};
    try { body = (opts && opts.body) ? JSON.parse(opts.body) : {}; } catch (e) {}
    if (body.pass === "wrong-pass") {
      return Promise.resolve({ ok: false, status: 401, json: () => Promise.resolve({ error: "bad-pass" }) });
    }
    if (body.ping) {
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ ok: true, configured: true }) });
    }
    return Promise.resolve({
      ok: true, status: 200,
      json: () => Promise.resolve({
        score: 87, grammar: 85, vocabulary: 88, fluency: 90, relevance: 92,
        cefr: "B2", feedbackEs: "Muy buena respuesta: clara y completa.",
        corrections: [{ got: "I is", fix: "I am" }],
        betterAnswer: "A clear improved version of your answer.", provider: "stub"
      })
    });
  }
  return realFetch(url, opts);
};

async function main() {
  // ---- navigation across every view ----
  ok($$(".nav-btn").length === 11, "nav has 11 buttons (Speak lives in Lessons): " + $$(".nav-btn").length);
  for (const b of $$(".nav-btn")) {
    click(b);
    if (b.dataset.view === "notes") {
      // Notas is a dialog, not a view: it must open without navigating away
      const activeBefore = $(".nav-btn.active");
      ok(!!$(".notes-modal"), "Notas opens its dialog from the nav");
      ok(activeBefore && activeBefore !== b && activeBefore.classList.contains("active"),
         "Notas keeps the current tab active (" + (activeBefore ? activeBefore.dataset.view : "?") + ")");
      click($('.notes-modal [data-act="close"]'));
      ok(!$(".notes-modal"), "Notas dialog closes");
      continue;
    }
    const len = $("#app-main").innerHTML.length;
    ok(len > 200, `view ${b.dataset.view} renders (${len} chars)`);
    if (b.dataset.view === "lessons") {
      ok(!!$('.module-card[data-mod="reductions"]'), "Lessons has the Fast speech card");
    }
  }

  // ---- Exams: level practice (honest) vs topic tests ----
  click($('.nav-btn[data-view="exams"]'));
  ok(!!$("#exams-levels"), "Exams has a Level practice section");
  const lvlCards = $$("#exams-levels [data-exam]");
  ok(lvlCards.length === 4, "…with exactly 4 levels (A1–B2): " + lvlCards.length);
  const lvlTitles = lvlCards.map(c => c.querySelector(".p-title").textContent).join(" | ");
  ok(/A1/.test(lvlTitles) && /B2/.test(lvlTitles), "level cards are labelled A1…B2: " + lvlTitles);
  const lvlTxt = $("#exams-levels").textContent;
  ok(/Similar a este nivel/.test(lvlTxt), "each level card says it is SIMILAR to the level");
  ok(/no es un examen oficial/.test(lvlTxt), "…and explicitly not an official exam");
  ok(!/C1|C2/.test(lvlTitles), "no C1/C2 levels offered (nothing tagged to back them)");
  ok(!!$("#exams-topics"), "…and the topic tests keep their own section");
  const topicCards = $$("#exams-topics [data-exam]");
  ok(topicCards.length >= 6, "topic tests are still there: " + topicCards.length);
  const exTxt = $("#app-main").textContent;
  ok(/(not official exams|no exámenes oficiales)/.test(exTxt) && /CEFR|MCER/.test(exTxt), "the section explains CEFR honestly");
  ok(/CEFR|MCER/.test(exTxt) && /(not official exams|no exámenes oficiales)/.test(exTxt), "the section explains CEFR honestly");
  ok(!/TOEFL|Duolingo/.test(exTxt), "no third-party test brands are named");
  ok(!/Similar a este nivel/.test($("#exams-topics").textContent), "topic cards don't borrow the level wording");
  // clicking a level exam asks for confirmation and starts it
  let confirmSeen = null;
  const realDlgConfirm = window.Dialog.confirm;
  window.Dialog.confirm = async opts => {
    confirmSeen = ((opts && opts.title) || "") + " " + ((opts && opts.message) || "");
    return false;
  };
  click(lvlCards[0]);
  window.Dialog.confirm = realDlgConfirm;
  ok(!!confirmSeen && /Level A1 practice/.test(confirmSeen), "starting a level exam confirms first: " + (confirmSeen || "").slice(0, 40));
  ok(!$("#session-overlay") || $("#session-overlay").classList.contains("hidden"), "…and does not start while cancelled");

  // ---- phrase of the day: whole-phrase translation ----
  click($('.nav-btn[data-view="home"]'));
  ok(!!$("#potd-tr-slot .btn-tr"), "phrase of the day has a 🌐 translate button");
  const potdBefore = $("#potd-en").textContent;
  click($("#potd-tr-slot .btn-tr"));
  await new Promise(r => setTimeout(r, 20));
  const out = $(".tr-out");
  ok(!!out && /^TRAD\[en>es\]/.test(out.textContent), "phrase of the day translation panel appears");
  ok(out.textContent.includes(potdBefore.slice(0, 20)), "it translates the whole phrase");
  click($("#potd-tr-slot .btn-tr")); // toggle off
  ok(!$(".tr-out"), "translate panel toggles off");
  // the daily phrase itself can be wrong → one tap to report it
  ok(!!$("#potd-report"), "phrase of the day has a ⚠️ Report button");
  click($("#potd-report"));
  await tick();
  const potdCtx = $(".report-ctx");
  ok(!!potdCtx && /(Phrase of the day:|Frase del día:)/.test(potdCtx.textContent),
     "the PoD report opens with the phrase attached");
  click($('.report-overlay [data-act="cancel"]'));
  await tick();
  ok(!$(".report-overlay"), "the PoD report dialog closes");

  // ---- Speak lives inside Lessons (no button in the top nav) ----
  click($('.nav-btn[data-view="lessons"]'));
  await tick();
  ok(!!$('.module-card[data-mod="speak"]'), "Lessons has the Speak card");
  ok(!$('.nav-btn[data-view="speak"]'), "Speak has no top-nav button (it lives in Lessons)");
  click($('.module-card[data-mod="speak"]'));
  await tick();
  ok(!!$("#speak-card"), "the Speak screen renders");
  const targetWords = $$("#speak-target .speak-word");
  ok(targetWords.length > 3, "every word of the target is tappable (" + targetWords.length + ")");
  ok(!!$("#speak-tr-slot .btn-tr"), "the sentence being asked has a 🌐");
  ok(!!$("#btn-speak-report"), "Speak offers a ⚠️ Report button");
  // tapping a word says just that word (how "chose" is learned from the line)
  {
    const realSpeak = window.Speech.speak;
    const said = [];
    window.Speech.speak = t => { said.push(t); };
    click(targetWords[0]);
    window.Speech.speak = realSpeak;
    ok(said.length === 1 && said[0] === targetWords[0].dataset.word,
       "tapping a word hears that word alone (" + said.join(",") + ")");
  }
  // record → score, Target and Heard (each with 🔊 + 🌐) and the missed word
  const targetText = $("#speak-target").textContent.trim();
  // the first token of the target, cut exactly the way the comparator cuts it
  const firstToken = targetText.toLowerCase().replace(/[^a-z0-9\s]/g, " ").trim().split(/\s+/)[0];
  const targetList = targetText.split(/\s+/).filter(Boolean);
  // say everything EXCEPT the first word of the target, plus an invented one
  window.__heardText = ["zzz"].concat(targetList.slice(1)).join(" ");
  click($("#btn-record"));
  await tick(40);
  const srTxt = $("#speak-result").textContent;
  ok(/\/100/.test(srTxt), "a score out of 100 is shown");
  ok(/(Target:|Objetivo:)/.test(srTxt) && /(Heard:|Oído:)/.test(srTxt), "both Target and Heard are shown");
  ok($$("#speak-result [data-say-line]").length === 2, "Target and Heard each have a 🔊");
  ok($$("#speak-result .btn-tr").length === 2, "Target and Heard each have a 🌐");
  ok(new RegExp("(Not heard:|No oído:) " + firstToken).test(srTxt),
     "the word it failed to hear is named (" + firstToken + ")");
  ok(/Extra: zzz/.test(srTxt), "…and the word it invented");
  ok(/(words matched|palabras coinciden)/.test(srTxt), "…plus how many words matched");
  ok(/(also heard|también oyó)/.test(srTxt), "the alternative transcript is shown too");
  ok(!!$("#btn-result-report"), "the result carries its own ⚠️ Report");
  // the report dialog carries the exact pair being graded
  click($("#btn-result-report"));
  await tick();
  const speakCtx = $(".report-ctx");
  ok(!!speakCtx && /(Speak — Target:|Speak — Frase objetivo:)/.test(speakCtx.textContent),
     "the report opens with the Speak target");
  ok(!!speakCtx && /(Heard:|Oído:)/.test(speakCtx.textContent), "…and with what was heard");
  click($('.report-overlay [data-act="cancel"]'));
  await tick();
  ok(!$(".report-overlay"), "the Speak report dialog closes");

  // ---- Conversation: the app asks out loud, the score counts key points ----
  click($('.nav-btn[data-view="lessons"]'));
  await tick();
  ok(!!$('.module-card[data-mod="conversation"]'), "Lessons has the Conversation card");
  click($('.module-card[data-mod="conversation"]'));
  await tick();
  ok(!!$("#conv-card"), "the Conversation screen renders");
  ok($$("#conv-question .speak-word").length > 3, "every word of the question is tappable (" + $$("#conv-question .speak-word").length + ")");
  ok(!!$("#btn-conv-record") && !!$("#btn-conv-next"), "it offers to record an answer and to move on");
  {
    const realSpeak = window.Speech.speak;
    const said = [];
    window.Speech.speak = t => { said.push(t); };
    click($("#btn-hear-question"));
    window.Speech.speak = realSpeak;
    const shownQ = $("#conv-question").textContent;
    ok(said.length === 1 && said[0] === shownQ,
       "🔊 plays the whole question (" + (said[0] || "").slice(0, 40) + "…)");
  }
  window.__heardText = "It is going well thanks I had a productive morning and I am about to finish a feature";
  click($("#btn-conv-record"));
  await tick(50);
  ok(/(Stop|Parar)/.test($("#btn-conv-record").textContent),
     "recording starts and waits for a manual stop");
  click($("#btn-conv-record")); // the learner decides when the answer ends
  await tick(700);
  const convRes = $("#conv-result").textContent;
  ok(/(Key points:|Puntos clave:)/.test(convRes), "the free score shows the key points");
  ok(/\d+\/\d+ (said|dichos)/.test(convRes), "…and how many were said (" + ((convRes.match(/\d+\/\d+ (said|dichos)/) || [])[0] || "none") + ")");
  ok(/(Model answer:|Respuesta modelo:)/.test(convRes), "the model answer is shown to compare against");
  ok(!!$("#conv-result [data-say-line]"), "the result lines can be played");
  ok(!!$("#btn-conv-result-report"), "the result has its own ⚠️ Report");
  click($("#btn-conv-next"));
  await tick();
  ok($("#conv-result").innerHTML === "", "the next question clears the previous score");
  ok(!!$("#btn-conv-record"), "…and the recorder is ready again");

  // ---- Oral exam: passphrase gate first, AI grading, summary ----
  click($('.nav-btn[data-view="lessons"]'));
  await tick();
  ok(!!$('.module-card[data-mod="oral-exam"]'), "Lessons has the Oral exam card");
  click($('.module-card[data-mod="oral-exam"]'));
  await tick();
  ok(!!$("#exam-pass"), "the exam asks for the passphrase first");
  ok(!$("#btn-exam-record"), "…and shows no question before unlocking");
  $("#exam-pass").value = "wrong-pass";
  click($("#btn-unlock"));
  await tick(40);
  ok(/(Wrong passphrase|Frase de paso incorrecta)/.test(($("#unlock-msg") || {}).textContent || ""), "a wrong passphrase is refused: " + (($("#unlock-msg") || {}).textContent || "no message"));
  $("#exam-pass").value = "my-pass";
  click($("#btn-unlock"));
  await tick(40);
  ok(!!$("#btn-exam-record"), "the right passphrase starts question 1");
  ok(/(Question 1 of 8|Pregunta 1 de 8)/.test(document.body.textContent), "the question counter is shown");
  ok(!!$("#btn-exam-hear") && !!$("#btn-exam-hear-slow"), "the question plays normal and slow");
  let examGuard = 0;
  while ($("#btn-exam-record") && examGuard++ < 40) {
    window.__heardText = "We deploy the rollback of tests every day with care and patience";
    click($("#btn-exam-record"));
    await tick(50);
    ok(/(Stop|Parar)/.test($("#btn-exam-record").textContent),
       "question " + examGuard + ": recording waits for a manual stop");
    click($("#btn-exam-record")); // manual stop — no auto-cutoff on pauses
    await tick(700);
    ok(!!$("#btn-exam-submit"), "question " + examGuard + ": the transcript is shown before grading");
    click($("#btn-exam-submit"));
    await tick(50);
    const panel = (($("#exam-answer") || {}).textContent || "");
    ok(/87\/100/.test(panel), "question " + examGuard + ": the AI grade is shown (" + ((panel.match(/\d+\/100/) || [])[0] || "none") + ")");
    ok(/Muy buena respuesta/.test(panel), "question " + examGuard + ": the feedback arrives in Spanish");
    ok(/(Model answer:|Respuesta modelo:)/.test(panel), "question " + examGuard + ": a model answer follows the grade");
    ok(/(Grammar|Gramática)/.test(panel) && /(Relevance|Relevancia)/.test(panel), "question " + examGuard + ": the four criteria are broken down");
    click($("#btn-exam-next"));
    await tick(50);
  }
  ok(examGuard === 8, "all 8 questions were graded: " + examGuard);
  const sumText = (($("#exam-body") || {}).textContent || "");
  ok(/87\/100/.test(sumText), "the summary shows the average score");
  ok(/C1 · (Ready for US interviews|Listo para entrevistas)/.test(sumText), "the summary gives a CEFR verdict: " + (sumText.match(/\d+\/100[^]*?(interviews|entrevistas)/) || ["?"])[0].slice(0, 60));
  ok(/1\. Introduction/.test(sumText), "the summary lists every question");
  const examHist = JSON.parse(window.localStorage.getItem("englishCoach.oralexam.v1") || "[]");
  ok(examHist.length === 1 && examHist[0].score === 87, "the attempt is saved on this device: " + JSON.stringify(examHist));
  ok(!!$("#btn-exam-retake") && !!$("#btn-exam-lessons"), "the summary offers a retake and a way back");

  // ---- Profiles: one app for developer, travel, general and performer learners ----
  click($('.nav-btn[data-view="lessons"]'));
  await tick();
  ok($$(".profile-chip").length === 4, "Lessons offers four profiles (" + $$(".profile-chip").map(b => b.dataset.profile).join(", ") + ")");
  ok(!!$('.module-card[data-mod="tech"]'), "the developer profile shows the tech card");
  ok(!!$('.module-card[data-mod="travel"]'), "…and every other card, travel included");
  click($$(".profile-chip").find(b => b.dataset.profile === "travel"));
  await tick();
  ok(!$('.module-card[data-mod="tech"]'), "travel hides the tech vocabulary");
  ok(!$('.module-card[data-mod="oral-exam"]'), "travel hides the AI exam");
  ok(!$('.module-card[data-mod="meetings"]'), "travel hides the meeting dialogues");
  ok(!!$('.module-card[data-mod="travel"]'), "travel shows its own lesson card");
  const chipTravel = $$(".profile-chip").find(b => b.dataset.profile === "travel");
  ok(chipTravel.getAttribute("style").indexOf("2563eb") !== -1, "the active profile chip is highlighted");
  const travelMeta = $('.module-card[data-mod="travel"] .module-meta');
  ok(!!travelMeta && /40 (items|elementos)/.test(travelMeta.textContent),
     "the travel card counts its items: " + (travelMeta ? travelMeta.textContent : "none"));
  // conversations follow the profile's topics
  click($('.module-card[data-mod="conversation"]'));
  await tick();
  {
    const asked = $("#conv-question").textContent;
    const item = window.CONVERSATIONS.find(c => c.question === asked);
    ok(!!item && (item.topic === "small talk" || item.topic === "travel"),
       "travel only asks small talk or travel: " + (item ? item.topic : "question not found"));
  }
  click($('.nav-btn[data-view="lessons"]'));
  await tick();
  click($$(".profile-chip").find(b => b.dataset.profile === "general"));
  await tick();
  ok(!$('.module-card[data-mod="meetings"]') && !!$('.module-card[data-mod="business-email"]'),
     "general drops the dev meetings but keeps the workplace");
  ok(!!$('.module-card[data-mod="travel"]'), "general keeps the travel vocabulary too");
  click($$(".profile-chip").find(b => b.dataset.profile === "performing"));
  await tick();
  ok(!!$('.module-card[data-mod="performing"]'), "the performer profile shows its own lesson card");
  ok(!$('.module-card[data-mod="tech"]') && !$('.module-card[data-mod="oral-exam"]'),
     "the performer profile drops the tech cards and the AI exam");
  const perfMeta = $('.module-card[data-mod="performing"] .module-meta');
  ok(!!perfMeta && /53 (items|elementos)/.test(perfMeta.textContent),
     "the performing card counts its items: " + (perfMeta ? perfMeta.textContent : "none"));
  click($$(".profile-chip").find(b => b.dataset.profile === "dev"));
  await tick();
  ok(!!$('.module-card[data-mod="tech"]') && !!$('.module-card[data-mod="meetings"]'),
     "switching back restores the developer view");

  // ---- Verb tenses lesson: when-to-use + programming/meeting examples ----
  click($('.nav-btn[data-view="lessons"]'));
  await tick();
  ok(!!$('.module-card[data-mod="tenses"]'), "Lessons has the Verb tenses card");
  const tensesMeta = $('.module-card[data-mod="tenses"] .module-meta');
  ok(!!tensesMeta && /(tenses|tiempos)$/.test(tensesMeta.textContent.trim()),
     "…counted in tenses, not in items (" + (tensesMeta ? tensesMeta.textContent : "none") + ")");
  click($('.module-card[data-mod="tenses"]'));
  await tick();
  const vtText = $("#app-main").textContent;
  ok(/(Verb tenses|Tiempos verbales)/.test(vtText), "the tenses view renders");
  const tenseCards = $$(".tense-card");
  ok(tenseCards.length >= 10, tenseCards.length + " tenses listed");
  ok($$(".tense-ex").length >= 40, $$(".tense-ex").length + " examples to study");
  ok(/Cuándo se usa/.test(vtText), "each tense says when to use it");
  ok(/programación y reuniones/.test(vtText), "…with programming and meeting examples");
  ok($$(".tense-ex [data-say]").length >= 40, "every example has a 🔊");
  ok($$(".tense-ex .btn-slow").length >= 40, "…and a 🐢 slow version");
  ok($$(".tense-ex .btn-tr").length >= 40, "…and a 🌐");
  {
    const realSpeak = window.Speech.speak, realSlow = window.Speech.speakSlow;
    const said = [], slow = [];
    window.Speech.speak = t => said.push(t);
    window.Speech.speakSlow = t => slow.push(t);
    click($(".tense-ex [data-say]"));
    click($(".tense-ex .btn-slow"));
    window.Speech.speak = realSpeak;
    window.Speech.speakSlow = realSlow;
    ok(said.length === 1 && / /.test(said[0]), "🔊 plays the whole example (" + said[0].slice(0, 32) + "…)");
    ok(slow.length === 1 && slow[0] === said[0], "🐢 plays the same sentence, slower");
  }
  click($(".tense-ex .btn-tr")); // 🌐 on the first example
  await new Promise(r => setTimeout(r, 20));
  const vtPanel = $(".tr-out");
  ok(!!vtPanel && /^TRAD\[en>es\]/.test(vtPanel.textContent),
     "the example translates EN→ES (" + (vtPanel ? vtPanel.textContent.slice(0, 24) : "sin panel") + ")");
  click($(".tense-ex .btn-tr")); // toggle off
  await tick();
  ok(!$(".tr-out"), "the translation panel toggles off");

  // ---- grammar session: feedback, explanations, back button ----
  click($('.nav-btn[data-view="practice"]'));
  click($('.practice-option[data-mod="grammar"]'));
  ok(!$("#session-overlay").classList.contains("hidden"), "session overlay opens");
  ok(document.body.classList.contains("no-scroll"), "background is locked during the session");
  ok($("#btn-prev").classList.contains("hidden"), "no back button on the first question");

  const answered = [];
  let guard = 0;
  while (!$("#session-overlay").classList.contains("hidden") && !$(".result-screen") && guard++ < 60) {
    const stale = !!$("#session-footer .feedback");
    const hasOptions = $$("#session-body .mc-option").length > 0;
    if (hasOptions) {
      ok(!stale, `question ${guard}: no leftover feedback in the footer`);
      const rows = $$("#session-body .mc-row");
      ok(rows.length === 4, `question ${guard}: options are wrapped in rows (${rows.length})`);
      const withAudio = rows.filter(r => r.querySelector(".btn-opt-audio")).length;
      const withTr = rows.filter(r => {
        const t = r.querySelector(".mc-option").textContent;
        // options too short to translate ("a", "-", "'m") get no 🌐
        return r.querySelector(".btn-tr") || !/[a-zA-Záéíóúñü]{2,}/.test(t);
      }).length;
      ok(withTr === 4, `question ${guard}: every translatable option has 🌐 (${withTr}/4)`);
      const withEg = rows.filter(r => /e\.g\./i.test(r.querySelector(".mc-option").textContent)).length;
      ok(withEg === 0, `question ${guard}: no "e.g." in the options`);
      ok(withAudio >= 3, `question ${guard}: options have 🔊 (${withAudio}/4)`);
      // capture what the learner sees BEFORE answering
      const preSub = ($("#session-body .q-sub") || {}).textContent || "";
      const preOpts = $$("#session-body .mc-option").map(o => o.textContent);
      // the prompt's 🌐 must translate EN → ES (it is app wording)
      const trBtn = $("#session-body .q-prompt .btn-tr");
      if (trBtn) {
        click(trBtn);
        await new Promise(r => setTimeout(r, 20));
        const panel = $("#session-body .tr-out");
        ok(!!panel && /^TRAD\[en>es\]/.test(panel.textContent),
           `question ${guard}: prompt translates EN→ES (${panel ? panel.textContent.slice(0, 30) : "sin panel"})`);
        click(trBtn); // toggle off
      }
      // English sentences get a 🌐, Spanish stems deliberately do not
      // (translating those could give the answer away)
      const sentEl = $("#session-body .q-sent");
      if (sentEl) {
        const isEn = dom.window.Translate.detect(sentEl.textContent) === "en";
        const hasBtn = !!sentEl.querySelector(".btn-tr");
        ok(hasBtn === isEn,
           `question ${guard}: sentence 🌐 matches its language (en=${isEn}, button=${hasBtn})`);
      }
      // pick the first option (right or wrong — both paths must explain)
      click(rows[0].querySelector(".mc-option"));
      click($("#btn-check"));
      const fb = $("#session-footer .feedback");
      const wasCorrect = $("#session-footer").classList.contains("correct");
      ok(!!fb, `question ${guard}: feedback shown after check`);
      ok(!!fb.querySelector(".fb-badge svg"), `question ${guard}: styled svg icon (no emoji)`);
      if (!wasCorrect) {
        ok(/(Correct answer|Respuesta correcta)/.test(fb.textContent), `question ${guard}: wrong answer shows the correct one`);
        ok(/(Your answer|Tu respuesta)/.test(fb.textContent), `question ${guard}: wrong answer shows what you picked`);
      } else {
        ok(/(Correct!|¡Correcto!)/.test(fb.textContent), `question ${guard}: correct feedback`);
      }
      ok(!!fb.querySelector(".fb-why") || !!fb.querySelector(".fb-why.fb-es"), `question ${guard}: shows an explanation`);
      ok(!/(Not quite|Casi)$/.test(fb.textContent.trim()) || fb.textContent.length > 20, `question ${guard}: feedback is more than "Not quite"`);
      // the speaker on the prompt must not play an option (would give it away)
      const audioQ = audioLeak();
      if (audioQ) ok(!audioQ.leaks, `question ${guard}: prompt audio does not reveal the answer ("${audioQ.say}")`);
      // listening questions must offer replay + slow
      if ($("#session-body #btn-play")) {
        ok(!!$("#session-body #btn-slow"), `question ${guard}: listening question has replay + slow`);
      }
      // the sub-label seen BEFORE answering must not name only the correct option
      if (preSub.trim()) {
        const correctIdx = $$("#session-body .mc-option").findIndex(o => o.classList.contains("correct"));
        const subLeak = dom.window.Games.subRevealsAnswer({
          sub: preSub,
          options: preOpts.map((t, i) => ({ text: t, correct: i === correctIdx }))
        });
        ok(!subLeak, `question ${guard}: sub-label does not reveal the answer`);
      }
      // the answer in the feedback can be translated, right or wrong
      const ansBtn = $("#session-footer .fb-line .btn-tr");
      if (ansBtn) {
        click(ansBtn);
        await new Promise(r => setTimeout(r, 20));
        ok(!!$("#session-footer .tr-out"), `question ${guard}: the answer in the feedback can be translated`);
        click(ansBtn);
      }
      answered.push({ correct: wasCorrect });

      if (guard > 1) {
        ok(!$("#btn-prev").classList.contains("hidden"), `question ${guard}: back button visible`);
      }

      click($("#btn-continue"));
      const stillOpen = !$("#session-overlay").classList.contains("hidden") && !$(".result-screen");
      if (guard > 1 && stillOpen) {
        click($("#btn-prev"));
        ok(!!$("#session-footer .feedback"), `question ${guard}: reviewing keeps the explanation`);
        ok($$("#session-body .mc-option.correct").length === 1, `question ${guard}: correct option highlighted on review`);
        ok($$("#session-body .mc-option").every(b => b.disabled), `question ${guard}: options locked while reviewing`);
        ok(/(Return to question|Volver a la pregunta)/.test($("#btn-continue").textContent), `question ${guard}: return label`);
        ok($$("#session-body .btn-opt-audio").every(b => !b.disabled), `question ${guard}: audio still usable while reviewing`);
        click($("#btn-continue"));
      }
    } else {
      const start = $("#btn-start-dialogue") || $("#btn-start-reading") || $("#btn-check");
      if (start) click(start);
      const cont = $("#btn-continue");
      if (cont) click(cont);
      else {
        const left = $$('#session-body .match-item[data-side="left"]');
        const right = $$('#session-body .match-item[data-side="right"]');
        left.forEach(l => {
          const r = right.find(x => x.dataset.id === l.dataset.id && !x.classList.contains("matched"));
          if (r) { click(l); click(r); }
        });
        const c = $("#btn-check");
        if (c && !c.disabled) click(c);
        const cc = $("#btn-continue");
        if (cc) click(cc);
      }
    }
  }
  ok(guard < 60, "session finishes (no infinite loop)");
  ok(!!$(".result-screen"), "result screen shown");
  const review = $$(".rv-item");
  ok(review.length === answered.filter(a => !a.correct).length,
     `review list shows one entry per wrong answer (${review.length})`);
  if (review.length) {
    ok(!!review[0].querySelector(".rv-fix"), "review entry includes the correct answer");
    ok(review[0].textContent.length > 20, "review entry is informative");
  }
  click($("#btn-done"));
  ok($("#session-overlay").classList.contains("hidden"), "session closes");
  ok(!document.body.classList.contains("no-scroll"), "background unlocked after the session");
  ok($("#btn-prev").classList.contains("hidden"), "back button hidden after session");

  // ---- dictionary ----
  click($('.nav-btn[data-view="dict"]'));
  const entries = $$(".dict-entry");
  ok(entries.length === 170, "dictionary lists all phrasal verbs: " + entries.length);
  ok(!!entries[0].querySelector(".btn-opt-audio"), "dictionary entry has audio");
  ok(!!entries[0].querySelector(".btn-tr"), "dictionary entry has translate");
  ok(!!$(".dict-ex .btn-tr"), "example sentence can be translated");
  const headTr = entries[0].querySelector(".dict-top .btn-tr");
  if (headTr) {
    click(headTr);
    await new Promise(r => setTimeout(r, 20));
    const panel = entries[0].querySelector(".tr-out");
    ok(!!panel && panel.textContent === "averiguar, resolver",
       "headword translation comes from the app's own data (" + (panel ? panel.textContent : "no panel") + ")");
    click(headTr);
  }
  const search = $("#dict-search");
  search.value = "wrap up";
  search.dispatchEvent(new window.Event("input", { bubbles: true }));
  ok($$(".dict-entry").length === 1, "search filters the dictionary: " + $$(".dict-entry").length);
  search.value = "";
  search.dispatchEvent(new window.Event("input", { bubbles: true }));
  const idiomsChip = $$('.dict-filters .sound-filter').find(b => b.dataset.cat === "idioms");
  click(idiomsChip);
  ok($$(".dict-entry").length === 70, "category switch works: " + $$(".dict-entry").length);

  // ---- prompt speaker must never play the answer ----
  click($('.nav-btn[data-view="practice"]'));
  click($('.practice-option[data-mod="phrasal"]'));

  // ---- report a problem ----
  ok(!!$("#btn-report"), "session header has a Report button");
  click($("#btn-report"));
  ok(!!$(".report-overlay"), "report dialog opens");
  ok(document.body.classList.contains("no-scroll-modal"), "background locked behind the dialog");
  ok(!!$(".report-ctx-wrap"), "the context is always visible, not collapsed");
  const modalKids = Array.from($(".report-modal").children).map(e => e.className.split(" ")[0]);
  ok(modalKids.indexOf("report-ctx-wrap") !== -1 &&
     modalKids.indexOf("report-ctx-wrap") < modalKids.indexOf("report-note"),
     "the context is shown above the note field: " + modalKids.join(" > "));
  const repCtx = ($(".report-ctx") || {}).textContent || "";
  ok(/Enunciado:/.test(repCtx), "context captures the statement");
  ok(/Opción:/.test(repCtx), "context captures the options");
  ok(/URL:/.test(repCtx) && /Pantalla:/.test(repCtx), "context captures url and screen");
  const note = $(".report-note");
  note.value = "el audio no coincide con lo escrito";
  click($('.report-chip[data-cat="audio"]'));
  click($('.report-btn[data-act="save"]'));
  ok(!$(".report-overlay"), "dialog closes after saving");
  ok(!document.body.classList.contains("no-scroll-modal"), "background unlocked after the dialog");
  ok(dom.window.Reports.count() === 1, "report stored locally: " + dom.window.Reports.count());
  const repMd = dom.window.Reports.toMarkdown(dom.window.Reports.load());
  ok(repMd.includes("Audio ≠ texto"), "export keeps the category");
  ok(/el audio no coincide/.test(repMd), "export keeps the note");
  ok(repMd.includes("Enunciado:"), "export includes the statement");
  ok(repMd.includes("escrito → lo que suena"), "export compares written vs spoken");

  // ---- Notas: my own notepad, a button apart from Report ----
  ok(!!$("#btn-notes"), "session header has a Notas button next to Report");
  ok(!!$("#btn-notes-top"), "the top bar always offers Notas too");
  click($("#btn-notes"));
  ok(!!$(".notes-modal"), "Notas dialog opens");
  ok(document.body.classList.contains("no-scroll-modal"), "background locked behind Notas too");
  const noteTa = $("#note-new");
  ok(!!noteTa, "the notepad opens with an empty note field");
  noteTa.value = "though - Nota: se dice douh";
  click($('.notes-modal [data-act="add"]'));
  ok($$(".note-item").length === 1, "the note is saved and listed (" + $$(".note-item").length + ")");
  ok(($(".note-text") || {}).textContent === "though - Nota: se dice douh", "…with its exact text");
  const storedNotes = JSON.parse(window.localStorage.getItem("englishCoach.notes") || "[]");
  ok(storedNotes.length === 1 && storedNotes[0].text.indexOf("though") === 0,
     "the note persists in this browser");
  // edit it in place
  click($('.note-item [data-act="edit"]'));
  ok(!!$(".note-item textarea"), "edit turns the note into a textarea");
  $(".note-item textarea").value = "though - Nota: /ðoʊ/";
  click($('.note-item [data-act="save"]'));
  ok($$(".note-item").length === 1, "saving the edit keeps a single note");
  ok(($(".note-text") || {}).textContent.indexOf("/ðoʊ/") !== -1, "the edited text replaces the old one");
  // delete it
  click($('.note-item [data-act="del"]'));
  await tick(); // the delete confirmation is the app's own dialog
  ok($$(".note-item").length === 0, "delete removes the note");
  ok(!!$(".notes-empty"), "…and the empty state shows up");
  click($('.notes-modal [data-act="close"]'));
  ok(!$(".notes-modal"), "Notas closes");
  ok(!document.body.classList.contains("no-scroll-modal"), "background unlocked after Notas");
  ok(!!$("#btn-report"), "Report is still right there next to Notas");

  let checkedAudio = 0;
  for (let i = 0; i < 8 && checkedAudio < 4; i++) {
    const audioQ = audioLeak();
    if (audioQ) {
      ok(!audioQ.leaks, `phrasal q${i}: prompt audio does not reveal the answer ("${audioQ.say}")`);
      checkedAudio++;
    }
    const opt = $("#session-body .mc-option");
    if (opt) { click(opt); click($("#btn-check")); click($("#btn-continue")); }
    else {
      const left = $$('#session-body .match-item[data-side="left"]');
      const right = $$('#session-body .match-item[data-side="right"]');
      left.forEach(l => { const r = right.find(x => x.dataset.id === l.dataset.id && !x.classList.contains("matched")); if (r) { click(l); click(r); } });
      const c = $("#btn-check"); if (c && !c.disabled) click(c);
      const cc = $("#btn-continue"); if (cc) click(cc); else break;
    }
  }
  ok(checkedAudio > 0, "found questions with a prompt speaker to verify: " + checkedAudio);
  if (!$("#session-overlay").classList.contains("hidden")) {
    click($("#btn-close-session"));
    await tick();
  }

  // ---- Sounds: options are audible ----
  click($('.nav-btn[data-view="sounds"]'));
  ok($$("#app-main .sound-card").length > 10, "sound chart renders");
  click($("#sounds-daily"));
  const soundRows = $$("#session-body .mc-row");
  ok(soundRows.length > 0, "sounds session has option rows");
  const soundAudio = soundRows.filter(r => r.querySelector(".btn-opt-audio")).length;
  ok(soundAudio >= Math.ceil(soundRows.length * 0.6), `sounds options are audible (${soundAudio}/${soundRows.length})`);
  const egOptions = soundRows.filter(r => /e\.g\./i.test(r.querySelector(".mc-option").textContent)).length;
  ok(egOptions === 0, `no "e.g." in the Sounds options (${egOptions})`);
  if ($("#session-body #btn-play")) {
    ok(!!$("#session-body #btn-slow"), "sounds listening question offers replay + slow");
  }
  click($("#btn-close-session"));
  await tick();
  ok($("#session-overlay").classList.contains("hidden"), "sounds session closed");

  // ---- meeting dialogues: every line can be translated ----
  click($('.nav-btn[data-view="lessons"]'));
  click($('.module-card[data-mod="meetings"]'));
  const dlgLines = $$("#session-body .dialogue-line");
  ok(dlgLines.length > 0, "meeting dialogue renders lines: " + dlgLines.length);
  const dlgTr = $$("#session-body .dialogue-line .btn-tr");
  ok(dlgTr.length === dlgLines.length, `every dialogue line has 🌐 (${dlgTr.length}/${dlgLines.length})`);
  if (dlgTr[0]) {
    click(dlgTr[0]);
    await new Promise(r => setTimeout(r, 20));
    ok(!!$("#session-body .tr-out"), "a dialogue line translates on its own");
    click(dlgTr[0]);
  }
  click($("#btn-close-session"));
  await tick();
  ok($("#session-overlay").classList.contains("hidden"), "dialogue session closed");

  // ---- fill-in-the-blank question ----
  click($('.nav-btn[data-view="practice"]'));
  click($('.practice-option[data-mod="tech"]'));
  let typed = false;
  for (let i = 0; i < 20 && !typed; i++) {
    const input = $("#session-body .fill-input");
    if (input) {
      typed = true;
      const fillSent = $("#session-body .q-sent");
      const fillHasTr = !!fillSent.querySelector(".btn-tr");
      // the skip escape hatch belongs to the words of the day only
      ok(!$("#session-body #btn-dw-skip"), "no skip button outside the words sessions");
      // English sentences must offer the 🌐; a pure-Spanish gloss deliberately
      // has none (there is nothing to translate — and no answer to give away)
      ok(fillHasTr || window.Translate.detect(fillSent.textContent) !== "en",
         "fill sentence has 🌐 when there is English to translate");
      input.value = "zzz-wrong";
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
      ok(!$("#btn-check").disabled, "check enabled after typing");
      click($("#btn-check"));
      const fb = $("#session-footer .feedback");
      ok(!!fb && /(Correct answer|Respuesta correcta)/.test(fb.textContent), "fill wrong answer shows the correct one");
      ok(!!$("#session-body .fill-input.wrong"), "input marked wrong");
      click($("#btn-continue"));
      ok(!$("#session-footer .feedback"), "fill feedback cleared on continue");
      click($("#btn-prev"));
      const back = $("#session-body .fill-input");
      ok(!!back && back.value === "zzz-wrong", "review keeps what you typed");
      ok(back.disabled && back.classList.contains("wrong"), "review input is locked and marked");
      ok(/(Return to question|Volver a la pregunta)/.test($("#btn-continue").textContent), "review return label");
      click($("#btn-continue"));
      break;
    }
    const opt = $("#session-body .mc-option");
    if (opt) { click(opt); click($("#btn-check")); click($("#btn-continue")); continue; }
    const c = $("#btn-check"); if (c && !c.disabled) click(c);
    const cc = $("#btn-continue"); if (cc) click(cc); else break;
  }
  ok(typed, "a fill-in-the-blank question appeared");

  // finish the rest of the session
  for (let i = 0; i < 30 && !$(".result-screen"); i++) {
    const opt = $("#session-body .mc-option");
    if (opt) { click(opt); const c = $("#btn-check"); if (c && !c.disabled) click(c); }
    else {
      const inp = $("#session-body .fill-input");
      if (inp && !inp.disabled) { inp.value = "deploy"; inp.dispatchEvent(new window.Event("input", { bubbles: true })); click($("#btn-check")); }
      else if ($("#session-body .match-item")) {
        const left = $$('#session-body .match-item[data-side="left"]');
        const right = $$('#session-body .match-item[data-side="right"]');
        left.forEach(l => {
          const r = right.find(x => x.dataset.id === l.dataset.id && !x.classList.contains("matched"));
          if (r) { click(l); click(r); }
        });
        const c = $("#btn-check"); if (c && !c.disabled) click(c);
      }
      else { const s = $("#btn-start-dialogue") || $("#btn-start-reading"); if (s) click(s); }
    }
    const cc = $("#btn-continue"); if (cc) click(cc);
  }
  ok(!!$(".result-screen"), "tech session reaches the result screen");
  if ($(".result-screen")) click($("#btn-done"));

  // ---- daily words: 5 typed a day, nothing shown beforehand, endless mode ----
  click($('.nav-btn[data-view="words"]'));
  const dwText = $("#app-main").textContent;
  ok(/(Daily words|Palabras del día)/.test(dwText), "words view renders its title");
  ok(!!$("#btn-dw-start"), "words view offers today's session");
  ok(!!$("#btn-dw-infinite"), "words view offers the endless practice");
  const dwState0 = window.localStorage.getItem("englishCoach.dw.v1");
  ok(!!dwState0, "the daily words state is persisted");
  // anti-cheat: before the test today's words are on screen but LOCKED —
  // no word, no meaning, no 🔊. Lists from earlier days may show.
  ok($("#app-main").querySelectorAll(".weak-list li:not(.dw-hidden)").length === 0, "no word list before the test");
  const lockedBefore = $$("#app-main .weak-list li.dw-hidden");
  ok(lockedBefore.length >= 5, "today's words are listed but hidden (" + lockedBefore.length + ")");
  ok(lockedBefore.every(li => !li.querySelector("b") && !li.querySelector("[data-say]")),
     "a hidden row shows neither the word nor a 🔊");
  ok(dwText.indexOf("ser/estar") === -1, "no meaning before the test");
  ok(!/el\/la|un\/una/.test(dwText), "not even the easy meanings are on screen");

  // fabricate a previous study day: 5 noted words waiting for tomorrow
  const dwKey = "englishCoach.dw.v1";
  const dwState = JSON.parse(dwState0);
  dwState.log["2000-01-01"] = dwState.log[window.Storage.today()];
  delete dwState.log[window.Storage.today()];
  Object.values(dwState.words).forEach(w => { w.last = null; w.s = 0; w.f = 1; });
  window.localStorage.setItem(dwKey, JSON.stringify(dwState));
  click($('.nav-btn[data-view="words"]')); // re-render: today's five = the noted ones
  const planRefill = window.Storage.dwPlan();
  const visRefill = $$("#app-main .weak-list li:not(.dw-hidden)");
  const hidRefill = $$("#app-main .weak-list li.dw-hidden");
  ok(visRefill.length === 0,
     "still no visible word list after the queue refills (" + visRefill.length + ")");
  ok(hidRefill.length >= planRefill.pendingDaily.length && hidRefill.length > 0,
     "the refilled words are on screen but hidden (" + hidRefill.length + " locked rows)");
  ok(hidRefill.every(li => !li.querySelector("b") && !li.querySelector("[data-say]")),
     "a locked row keeps the word and its meaning back");
  ok($("#app-main").textContent.indexOf("ser/estar") === -1,
     "no meaning leaks while the test is still pending");
  click($("#btn-dw-start"));
  ok(!$("#session-overlay").classList.contains("hidden"), "daily words session opens");
  ok(document.body.classList.contains("no-scroll"), "background locked during the daily words session");

  let dwTyped = 0, dwTypedOk = 0, dwGuard = 0;
  while (!$(".result-screen") && dwGuard++ < 40) {
    const fill = $("#session-body .fill-input");
    if (fill && !fill.disabled) {
      dwTyped++;
      const shown = $("#session-body .q-sent").textContent.trim();
      const w = window.DAILY_WORDS.find(x => x.en === shown);
      ok(!!w, "the sentence shows the word to translate (" + shown + ")");
      ok(!$("#session-body .q-sent .btn-tr"), "no 🌐 on a word (it would print the answer)");
      // the word on screen can be heard (🔊 + slow) — it reveals nothing:
      // the learner is already looking at it
      const play = $("#session-body #btn-play");
      if (dwTyped === 1) {
        ok(!!play, "the daily word offers a 🔊 to hear it");
        ok(!!$("#session-body #btn-slow"), "…and a 🐢 slow version");
        ok(play && play.dataset.say === shown, "🔊 says exactly the word on screen");
        ok(!!play.closest(".dw-line"), "🔊 sits on the same line as the word");
        ok(!!play.closest(".dw-audio"), "…with the compact (small) speaker styling");
        ok(!play.closest(".text-center"), "the big centered 🔊 is gone");
        if (play) {
          let heard = "";
          const realSpeak = window.Speech.speak;
          window.Speech.speak = t => { heard = t; };
          click(play);
          window.Speech.speak = realSpeak;
          ok(heard === shown, "pressing 🔊 speaks the word (" + heard + ")");
        }
        const skipBtn = $("#session-body #btn-dw-skip");
        ok(!!skipBtn, "a skip button is offered when the word is not known");
        ok(!!skipBtn && /Saltar/.test(skipBtn.textContent),
           "…labelled as a skip (" + ((skipBtn || {}).textContent || "missing") + ")");
        ok(!!skipBtn && /fallada/.test(skipBtn.title),
           "…and its tooltip says the word gets noted as failed");
      }
      const glosses = w ? String(w.es).split("/") : ["x"];
      // the first word is answered with its LAST gloss: every listed
      // alternative must pass through the real check(), not only the first
      fill.value = dwTyped === 1 ? glosses[glosses.length - 1] : glosses[0];
      fill.dispatchEvent(new window.Event("input", { bubbles: true }));
      ok(!$("#btn-check").disabled, "check enabled after typing the meaning");
      click($("#btn-check"));
      const good = !!$("#session-body .fill-input.correct");
      if (good) dwTypedOk++;
      ok(good, "typed meaning accepted: " + (w ? w.es : "?"));
    } else {
      const s = $("#btn-start-dialogue") || $("#btn-start-reading"); if (s) click(s);
    }
    const cc = $("#btn-continue"); if (cc) click(cc);
  }
  ok(dwTyped === 5, `the daily session asks exactly 5 words (${dwTyped})`);
  ok(dwTypedOk === dwTyped, "every typed meaning was accepted (" + dwTypedOk + "/" + dwTyped + ")");
  ok(!!$(".result-screen"), "daily words session reaches the result screen");
  if ($(".result-screen")) click($("#btn-done"));
  ok(/Las de hoy completadas/.test($("#app-main").textContent),
     "the view confirms today's session is done");
  // only NOW the lists appear, with the meanings (the test is over)
  const dwRows = $("#app-main").querySelectorAll(".weak-list li").length;
  ok(dwRows >= 5, "after the test the word lists appear (" + dwRows + " rows)");
  // every word in the lists can be heard
  const dwSay = $("#app-main").querySelectorAll(".weak-list [data-say]");
  ok(dwSay.length === dwRows, `every word row has a 🔊 (${dwSay.length}/${dwRows})`);
  if (dwSay.length) {
    let heard = "";
    const realSpeak = window.Speech.speak;
    window.Speech.speak = t => { heard = t; };
    click(dwSay[0]);
    window.Speech.speak = realSpeak;
    const firstWord = dwSay[0].closest("li").querySelector("b").textContent;
    ok(heard === firstWord, "the row's 🔊 speaks its own word (" + heard + ")");
  }
  const dwAfter = $("#app-main").textContent;
  ok(dwAfter.indexOf("ser/estar") !== -1, "meanings are shown once the test is over");
  ok(/Palabras de días anteriores/.test(dwAfter), "the noted list is there to study");

  // ---- the row tells the truth: ✅ right today, ❌ wrong today, ❗ asked before ----
  {
    const stNow = JSON.parse(window.localStorage.getItem(dwKey));
    const todayIds = stNow.log[window.Storage.today()] || [];
    if (todayIds.length >= 3) {
      const day = window.Storage.today();
      stNow.words[todayIds[0]] = { s: 1, f: 0, last: day };
      stNow.words[todayIds[1]] = { s: 0, f: 2, last: day };
      stNow.words[todayIds[2]] = { s: 1, f: 1, last: day, prevLast: "2000-01-01" };
      window.localStorage.setItem(dwKey, JSON.stringify(stNow));
      click($('.nav-btn[data-view="words"]'));
      const rows = $$("#dw-today-list li");
      const enOf = id => { const w = window.DAILY_WORDS.find(x => x.id === id); return w ? w.en : ""; };
      const rowFor = en => rows.find(r => r.querySelector("b") && r.querySelector("b").textContent === en);
      const rOk = rowFor(enOf(todayIds[0]));
      const rNo = rowFor(enOf(todayIds[1]));
      const rRep = rowFor(enOf(todayIds[2]));
      ok(!!rOk && /✅/.test(rOk.textContent), "a word answered right today shows ✅");
      ok(!!rNo && /❌/.test(rNo.textContent), "a word answered WRONG today shows ❌, not ✅");
      ok(!!rOk && !/❌/.test(rOk.textContent), "…and the right one shows no ❌");
      ok(!!rRep && /❗/.test(rRep.textContent), "a word asked on an earlier day shows ❗");
      const repTitles = rRep
        ? Array.from(rRep.querySelectorAll("span[title]")).map(s => s.getAttribute("title") || "")
        : [];
      ok(repTitles.some(t => t.indexOf("2000-01-01") !== -1),
         "the ❗ tooltip names the earlier day (" + (repTitles.join(" | ") || "none") + ")");
    } else {
      ok(false, "three of today's words to check the ✅/❌/❗ marks");
    }
  }

  // ---- PC layout: the long lists flow in columns (no endless scrolling) ----
  const cssTxt = fs.readFileSync(path.join(root, "css/styles.css"), "utf8");
  const pcMq = (cssTxt.match(/@media \(min-width: 800px\) \{[\s\S]*?\n\}/) || [""])[0];
  ok(/\.weak-list\.cols-3/.test(pcMq), "CSS: .cols-3 lists become a grid on PC");
  ok(/grid-template-columns: repeat\(3, 1fr\)/.test(pcMq), "…in exactly 3 columns");
  ok(/\.dict-list/.test(pcMq), "CSS: the dictionary lays out in columns on PC too");
  const wordCols = $$("#app-main .weak-list.cols-3");
  ok(wordCols.length >= 1, "the Words list carries the cols-3 class (" + wordCols.length + ")");
  ok(wordCols.every(ul => ul.querySelectorAll("li").length > 0), "…and it is populated");
  const appSrc = fs.readFileSync(path.join(root, "js/app.js"), "utf8");
  const marked = (appSrc.match(/weak-list cols-3/g) || []).length;
  ok(marked >= 7, "seven long lists across the app are marked for the PC layout (" + marked + ")");

  // ---- practice grids: same card layout as Lessons on PC ----
  ok(/\.practice-grid\s*\{[^}]*repeat\(auto-fill, minmax\(200px, 1fr\)\)/.test(cssTxt),
     "CSS: practice grids auto-fill like Lessons (3 cards per row on PC)");
  ok(/\.practice-option\s*\{[^}]*flex-direction: column/.test(cssTxt),
     "CSS: practice cards stack icon over text, centered");
  ok(/\.dw-pager/.test(cssTxt) && /\.btn-more/.test(cssTxt),
     "CSS: the list pager (" + ((cssTxt.match(/\.dw-pager/) || [])[0] || "missing") + ")");

  // ---- Words: the failed list pages 60 at a time, never hides the tail ----
  const dwSnap = window.localStorage.getItem("englishCoach.dw.v1"); // restore after the seed
  const deckNow = window.DAILY_WORDS || [];
  const planNow = window.Storage.dwPlan();
  const takenIds = new Set([...planNow.dailyIds, ...planNow.failedIds]);
  const seedIds = deckNow.filter(w => !takenIds.has(w.id) && !(planNow.states[w.id] && planNow.states[w.id].s >= 1))
    .slice(0, 65).map(w => w.id);
  seedIds.forEach(id => window.Storage.dwAnswer(id, false, "2026-01-05")); // past date: not answered today
  click($('.nav-btn[data-view="words"]'));
  const fl = $("#dw-failed-list");
  ok(!!fl, "the failed list is rendered after seeding " + seedIds.length + " failures");
  const seedTotal = window.Storage.dwPlan().failedIds.length;
  ok(seedTotal >= 65, "failed deck has " + seedTotal + " words (>=65)");
  // the endless batch mixes those failures with new words — never a block of them
  const infBatch = window.Storage.dwNextBatch(5);
  const infWords = JSON.parse(window.localStorage.getItem("englishCoach.dw.v1")).words;
  // real failures only — dwPlan leaves placeholder entries for scheduled words
  const infWasFailed = id => { const st = infWords[id]; return !!st && ((st.f || 0) > 0 || !!st.last); };
  const infBack = infBatch.filter(infWasFailed);
  const infFresh = infBatch.filter(id => !infWasFailed(id));
  ok(infBack.length >= 1 && infBack.length <= 2,
     `endless batch mixes ${infBack.length}/5 already-failed words with new ones`);
  ok(infFresh.length >= 3, `…and ${infFresh.length}/5 words are brand-new`);
  ok(fl.children.length === 60, "first page shows 60 rows (" + fl.children.length + ")");
  ok(!$("#dw-failed-pager").hidden, "…and the pager is visible");
  ok(/(60 of \d+ shown|60 de \d+ mostrados)/.test($("#dw-failed-shown").textContent),
     "the counter says how many are on screen: " + $("#dw-failed-shown").textContent);
  ok(!$("#dw-failed-more").hidden, "a See more button is offered");
  ok($("#dw-failed-done").style.display === "none", "…and the all-done note stays hidden");
  click($("#dw-failed-more"));
  ok(fl.children.length === seedTotal, "See more appends the rest (" + fl.children.length + "/" + seedTotal + ")");
  ok($("#dw-failed-more").hidden, "the button disappears once everything is visible");
  ok($("#dw-failed-done").style.display !== "none", "…and the all-done note takes over");
  ok($("#dw-failed-shown").textContent === "", "…the counter clears too");
  // appended rows keep their own 🔊
  const appended = fl.children[60];
  let heardAppended = "";
  const realSpeak2 = window.Speech.speak;
  window.Speech.speak = t => { heardAppended = t; };
  click(appended.querySelector("[data-say]"));
  window.Speech.speak = realSpeak2;
  const appendedWord = appended.querySelector("b").textContent;
  ok(heardAppended === appendedWord, "an appended row's 🔊 speaks its own word (" + heardAppended + ")");
  // clean up the seed so later checks see the original deck
  window.localStorage.setItem("englishCoach.dw.v1", dwSnap);
  click($('.nav-btn[data-view="words"]'));

  // ---- endless practice: keeps asking until you press ✕ ----
  click($("#btn-dw-infinite"));
  ok(!$("#session-overlay").classList.contains("hidden"), "endless practice opens");
  ok($("#progress-track").classList.contains("hidden"), "no finish line to show in endless mode");
  let dwInf = 0, dwInfOk = 0, dwInfGuard = 0;
  while (!$(".result-screen") && dwInfGuard++ < 60) {
    const fill = $("#session-body .fill-input");
    if (fill && !fill.disabled) {
      dwInf++;
      const shown = $("#session-body .q-sent").textContent.trim();
      const w = window.DAILY_WORDS.find(x => x.en === shown);
      if (dwInf === 1 && $("#session-body #btn-dw-skip")) {
        // "no la sé": skip instead of typing junk just to fail
        click($("#session-body #btn-dw-skip"));
        ok(!!$("#session-body .fill-input.wrong"),
           "skip marks the word wrong without typing anything");
        ok(/(Correct answer|Respuesta correcta)/.test(($("#session-footer") || {}).textContent || ""),
           "…and reveals the meaning straight away");
        const skipState = w ? JSON.parse(window.localStorage.getItem("englishCoach.dw.v1")).words[w.id] : null;
        ok(!!skipState && skipState.s === 0 && skipState.f >= 1,
           "the skipped word is noted as failed: " + JSON.stringify(skipState));
      } else {
        fill.value = w ? String(w.es).split("/")[0] : "x";
        fill.dispatchEvent(new window.Event("input", { bubbles: true }));
        click($("#btn-check"));
        if ($("#session-body .fill-input.correct")) dwInfOk++;
      }
      const cc = $("#btn-continue"); if (cc) click(cc);
      if (dwInf >= 8) break; // way past the first batch of 5
    } else {
      const cc = $("#btn-continue"); if (cc) click(cc); else break;
    }
  }
  ok(dwInf >= 8, `endless practice kept asking past the first batch (${dwInf} words)`);
  ok(dwInfOk > 0, "some meanings were right in endless mode (" + dwInfOk + ")");
  // press ✕ → the practice pays out with a score
  click($("#btn-close-session"));
  await tick();
  ok(!!$(".result-screen"), "✕ ends the endless practice with a score");
  const dwScore = ($(".result-sub") || {}).textContent || "";
  ok(/out of (\d+)/.test(dwScore) && Number(dwScore.match(/out of (\d+)/)[1]) >= 8,
     "the score counts every answered word: " + dwScore);
  ok(!$("#progress-track").classList.contains("hidden"), "the progress bar is back after the session");
  if ($(".result-screen")) click($("#btn-done"));
  // the ♾️ counter is a lifetime total: leaving the session must not zero it
  const infAfter = $("#app-main").textContent;
  const infMatch = infAfter.match(/Llevas\s*♾️\s*(\d+)/);
  ok(!!infMatch && Number(infMatch[1]) >= 8,
     "the endless counter survives leaving the session: " + (infMatch ? infMatch[1] : "not shown"));

  // ---- study time counter + reports card in Stats ----
  dom.window.Storage.addStudyTime(65);
  click($('.nav-btn[data-view="stats"]'));
  ok(!!$("#rep-new"), "stats has a report button");
  ok(!$("#rep-dl") && !$("#rep-count"),
     "a normal user gets just the report button (no reports toolbox)");
  ok(!!$("#btn-lang"), "the header offers the EN/ES language toggle");
  const statsText = $("#app-main").textContent;
  ok(/(Study time|Tiempo de estudio)/.test(statsText), "stats shows the study time counter");
  ok(/⏱\s*\d+m/.test(statsText),
     "study time is formatted as minutes (" + (statsText.match(/⏱[^A-Za-z]{0,4}\d+m/) || ["?"])[0] + ")");
  ok(/progreso se guarda/.test(statsText),
     "the account card says where the progress lives: " +
     (statsText.match(/progreso se guarda[^.]{0,60}/) || ["?"])[0]);

  // ---- the calendar shows the time dedicated to each day ----
  const hmCells = $$(".hm-grid .hm-cell");
  ok(hmCells.length === 140 && hmCells.every(c => /^\d{4}-\d{2}-\d{2}/.test(c.title)),
     "every calendar day carries its date on hover (" + hmCells.length + " cells)");
  const todayCell = hmCells.find(c => c.title.indexOf(dom.window.Storage.today()) === 0);
  ok(!!todayCell && /— (studied|estudiado) · \d+ min/.test(todayCell.title),
     "hovering a day shows the minutes dedicated: " + (todayCell ? todayCell.title : "no cell"));
  const todayLine = $(".hm-today-time");
  ok(!!todayLine && /(Today|Hoy): \d+ min/.test(todayLine.textContent),
     "today's time is visible without hovering: " + (todayLine ? todayLine.textContent : "missing"));

  // ---- honest lesson bars: every card counts only what it really tracks ----
  // (the old code filled the pool-less cards with `answers anywhere × 1.5`,
  //  so Speak/Flashcards read ~100% after ~67 answers anywhere in the app)
  click($('.nav-btn[data-view="lessons"]'));
  await tick();
  const progCards = $$(".module-card").map(c => ({
    mod: c.dataset.mod,
    fill: c.querySelector(".module-progress-fill"),
    meta: (c.querySelector(".module-meta") || {}).textContent || ""
  }));
  const progByMod = {};
  progCards.forEach(c => { progByMod[c.mod] = c; });
  const progWidths = progCards.filter(c => c.fill).map(c => parseInt(c.fill.style.width, 10));
  ok(progWidths.length > 0 && progWidths.every(w => w >= 0 && w <= 100),
     "every bar is a real percentage (" + progWidths.length + " bars)");
  // by now many sessions have run: the old formula would claim ~100% here
  ok(Math.max.apply(null, progWidths) <= 60,
     "no card claims more progress than exists (max " + Math.max.apply(null, progWidths) + "%)");
  ok(!!progByMod.tenses && !progByMod.tenses.fill,
     "the reference lesson (tenses) shows no bar at all");
  ok(!!progByMod.speak && /^(\d+ of \d+ said|\d+ de \d+ dichas)$/.test(progByMod.speak.meta),
     "Speak says how many sentences you've actually said (" + progByMod.speak.meta + ")");
  ok(!!progByMod.speak && progByMod.speak.fill &&
     parseInt(progByMod.speak.fill.style.width, 10) <= 10,
     "Speak's bar only counts excellent runs (" +
     (progByMod.speak.fill ? progByMod.speak.fill.style.width : "no bar") + ")");
  ok(!!progByMod.flashcards && progByMod.flashcards.fill &&
     parseInt(progByMod.flashcards.fill.style.width, 10) <= 30,
     "Flashcards counts its own decks, not the global counter (" +
     (progByMod.flashcards.fill ? progByMod.flashcards.fill.style.width : "no bar") + ")");
  ok(!!progByMod.pronunciation && /^(\d+ mastered|\d+ dominados|20\+ (sounds|sonidos))$/.test(progByMod.pronunciation.meta),
     "Pronunciation shows what you've mastered (" + progByMod.pronunciation.meta + ")");
  ok(!progByMod.pronunciation.fill, "…and no bar: its questions have no fixed denominator");

  // ---- sign-in gate: renders, refuses a bad password, signs in ----
  {
    const realBackend = window.Backend;
    let signedIn = null;
    window.Backend = {
      available: () => true,
      session: async () => ({ data: signedIn ? { session: { user: signedIn } } : null, error: null }),
      signInEmail: async (email, password) => {
        if (password === "wrong") {
          return { data: null, error: { code: "INVALID_EMAIL_OR_PASSWORD", status: 401 } };
        }
        signedIn = { id: "user-test-1", email };
        return { data: { session: { user: signedIn } }, error: null };
      },
      signUpEmail: async (email) => ({ data: { session: { user: { id: "user-test-1", email } } }, error: null }),
      signInGoogle: async () => ({ data: { url: "https://example.test/google" }, error: null }),
      signOut: async () => ({ error: null }),
      upsertProfile: async () => ({ data: null, error: null }),
      insertProfile: async () => ({ data: null, error: null }),
      getProfile: async () => ({ data: { id: "user-test-1", role: "user" }, error: null }),
      getProgressRow: async () => ({ data: null, error: null }),
      saveProgress: async () => ({ data: null, error: null }),
      listReports: async () => ({ data: [], error: null }),
      insertReport: async () => ({ data: null, error: null }),
      clearMyReportsBefore: async () => ({ data: [], error: null })
    };
    window.__gateDone = false;
    window.CloudSync.renderLoginGate(() => { window.__gateDone = true; });
    await tick();
    ok(!!$("#login-email") && !!$("#login-password"), "the gate asks for email and password");
    ok(!!$("#btn-login-google"), "the gate offers Google sign-in");
    ok($$(".nav-btn").every(b => b.style.display === "none"),
       "the nav is hidden while signed out");
    ok($("#streak-display").style.display === "none" &&
       $(".header-stats .stat.xp").style.display === "none" &&
       $("#btn-notes-top").style.display === "none" &&
       $("#btn-stats-top").style.display === "none" &&
       $("#btn-profile-top").style.display === "none",
       "no personal stats (streak, XP, notes, stats, profile) on the welcome screen");
    $("#login-email").value = "test@example.com";
    $("#login-password").value = "wrong";
    click($("#btn-login-email"));
    await tick();
    ok(/incorrectos/.test(($("#login-status") || {}).textContent || ""),
       "a wrong password is refused: " + (($("#login-status") || {}).textContent || "(no message)"));
    $("#login-password").value = "good-pass";
    click($("#btn-login-email"));
    await tick(80);
    ok(window.__gateDone === true, "a correct password completes the gate");
    ok($$(".nav-btn").every(b => b.style.display !== "none"),
       "the nav comes back after sign-in");
    ok($("#streak-display").style.display === "" &&
       $(".header-stats .stat.xp").style.display === "" &&
       $("#btn-notes-top").style.display === "" &&
       $("#btn-stats-top").style.display === "" &&
       $("#btn-profile-top").style.display === "",
       "the personal stats come back after sign-in");
    ok(!!window.CloudSync.account() && window.CloudSync.account().id === "user-test-1",
       "the signed-in account is known to the sync layer");
    window.Backend = realBackend; // back to "no backend configured"
  }

  // ---- runtime errors ----
  ok(errors.length === 0, "no runtime errors" + (errors.length ? " -> " + errors.join(" | ") : ""));

  console.log(failed ? `\n${failed} FAILURES` : "\nAll UI tests passed.");
  process.exit(failed ? 1 : 0);
}

main().catch(e => { console.error("THREW:", e); process.exit(1); });
