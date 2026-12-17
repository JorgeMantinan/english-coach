// Game/question engine. Builds questions from data, renders them, checks answers.
window.Games = (function () {

  // ---------- helpers ----------
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function pick(arr, n) {
    return shuffle(arr).slice(0, n);
  }

  function normalize(s) {
    return (s || "").toLowerCase().trim().replace(/[.,!?;:'"]/g, "").replace(/\s+/g, " ")
      // fold accents so a typed Spanish answer works with or without them
      // ("está" === "esta")
      .normalize("NFD").replace(/\p{Mn}/gu, "");
  }

  // The text that should actually be spoken for an option label.
  // Strips IPA (e.g. "thought /θɔːt/" -> "thought", "/iː/ — ..." -> "...").
  function speakLabel(t) {
    let s = String(t || "").trim();
    if (!s) return "";
    // contractions used as grammar options: "'ll" -> "will"
    const CONTRACTIONS = { "'ll": "will", "'m": "am", "'ve": "have", "'re": "are", "'d": "would", "'s": "is", "'t": "not" };
    if (CONTRACTIONS[s.toLowerCase()]) return CONTRACTIONS[s.toLowerCase()];
    const eg = s.match(/\(e\.g\.?\s*([^)]+)\)/i);
    if (eg) s = eg[1].trim();
    // sentence fragments starting with a contraction: "'ve lost" -> "have lost"
    const START = /^'(ve|ll|m|re|d|s)\b\s*/i;
    const EXP = { ve: "have", ll: "will", m: "am", re: "are", d: "would", s: "is" };
    if (START.test(s)) s = s.replace(START, (m, k) => (EXP[String(k).toLowerCase()] || "") + " ");
    // a leading sound token, whatever its symbols: "/n/ — La 'n' de… " → "La 'n' de…"
    // (plain letters like n, p, i are NOT in the IPA set below, so without this
    // rule the whole label was thrown away as unreadable and got no 🔊)
    s = s.replace(/^\s*\/[^/]{1,14}\/\s*/, "");
    // …and a bracketed note right after it: "/m/ (b silent) — …" → "…"
    s = s.replace(/^\([^)]{1,80}\)\s*/, "");
    // remove IPA between slashes: /θɔːt/ /iː/
    s = s.replace(/\s*\/[^/]*[ɪæʌɑɔʊɜəθðʃʒːˈˌ][^/]*\//g, " ");
    // remove a leading IPA token: "iː — long E" -> "long E"
    s = s.replace(/^[^\s]*[ɪæʌɑɔʊɜəθðʃʒːˈˌ][^\s]*\s*(?:[—–\-]+\s*)?/, "");
    s = s.replace(/^[\s—–\-|:,]+/, "").replace(/\s{2,}/g, " ").trim();
    // leading quotes: "'ee' y 'ea' …" → "ee y ea …" so the TTS can read it
    s = s.replace(/^['"“”«»(\[]+/, "").replace(/['"“”«»]/g, "").trim();
    return /^[A-Za-zÁÉÍÓÚÑÜáéíóúñü0-9]/.test(s) ? s : "";
  }

  const tokens = s => String(s || "").toLowerCase().match(/[a-záéíóúñü][a-záéíóúñü']{2,}/g) || [];
  const IPA_CHARS = /[θðʃʒɪæʌɑɔʊɜəːʔɫŋ]/; // letters that only exist in IPA

  // What the 🔊 on a statement will actually say. Never IPA: a browser reading
  // "/θ/ vs /t/" out loud comes out as pure gibberish.
  function spokenText(q) {
    if (!q) return "";
    let say = q.listenWord || (givesAnswerAway(q) ? "" : q.speak) ||
              (q.sentence ? q.sentence.replace(/_{3,}/g, " ") : "") || q.prompt || "";
    if (say && IPA_CHARS.test(say)) return "";
    return say;
  }
  // same, but keeping 2-letter words ("do", "off", "to") — needed to know what
  // the prompt already displays
  const tokensLoose = s => String(s || "").toLowerCase().match(/[a-záéíóúñü][a-záéíóúñü']{1,}/g) || [];

  // Which options does `hay` name in a way that no other option does?
  function namedOptionFlags(hay, options) {
    const h = new Set(tokens(hay));
    const oTok = options.map(o => tokens(o.text));
    const counts = {};
    oTok.forEach(ow => new Set(ow).forEach(w => { counts[w] = (counts[w] || 0) + 1; }));
    return oTok.map(ow => ow.some(w => h.has(w) && counts[w] === 1));
  }

  // A 🔊 on the prompt must never point at exactly one option — whether it plays
  // the whole answer ("figure out"), a phrase only one option contains ("run by"
  // vs "turn off | switch on | back up | run by") or only a word no other option
  // has ("reverse proxy" vs "proxy inverso"). Listening exercises are exempt:
  // there the audio IS the task. So is anything the prompt already displays:
  // reading out what the learner is already looking at reveals nothing new.
  function givesAnswerAway(q) {
    if (!q || !q.speak || !q.options || !q.options.length || q.listenWord) return false;
    const s = normalize(q.speak);
    if (!s) return false;
    const whole = q.options.filter(o => {
      const t = normalize(o.text);
      return t === s || (s.length >= 3 && t.indexOf(s) !== -1);
    }).length === 1;
    const byWord = tokens(q.speak).length &&
      namedOptionFlags(q.speak, q.options).filter(Boolean).length === 1;
    if (!whole && !byWord) return false;
    const shown = new Set(tokensLoose((q.prompt || "") + " " + (q.sentence || "")));
    return !tokensLoose(q.speak).every(w => shown.has(w));
  }

  // The sub-label is context, not a hint: if it uniquely names the correct
  // option — on its own ("Example: Look out for…" above "zone out | look out")
  // or among others ("deadline · Delaying for quality" above four phrases) —
  // it narrows the answer down for you.
  function subRevealsAnswer(q) {
    if (!q || !q.sub || !q.options || q.options.length < 2) return false;
    if (!tokens(q.sub).length) return false;
    const flags = namedOptionFlags(q.sub, q.options);
    const ci = q.options.findIndex(o => o.correct);
    return ci !== -1 && !!flags[ci];
  }

  const SPEAKER_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M4 9.5v5h3l5 4v-13l-5 4H4z" fill="currentColor"></path>' +
    '<path d="M15.6 9.4a3.6 3.6 0 0 1 0 5.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path>' +
    '<path d="M18.2 6.9a7.2 7.2 0 0 1 0 10.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg>';

  // Shared multiple-choice renderer: one row per option with its own
  // 🔊 (listen) and 🌐 (translate) buttons.
  function renderOptions(question, bodyEl, onAnswerReady) {
    const opts = document.createElement("div");
    opts.className = "mc-options";
    question.options.forEach((o, i) => {
      const row = document.createElement("div");
      row.className = "mc-row";

      const b = document.createElement("button");
      b.className = "mc-option";
      b.textContent = o.text;
      b.dataset.idx = i;
      b.addEventListener("click", () => {
        if (opts.dataset.locked) return;
        opts.querySelectorAll(".mc-option").forEach(x => x.classList.remove("selected"));
        b.classList.add("selected");
        onAnswerReady({ selected: i, correct: !!o.correct, answerText: question.answerText });
      });
      row.appendChild(b);

      // 🔊 hear this option
      const say = speakLabel(o.text);
      if (say) {
        const a = document.createElement("button");
        a.type = "button";
        a.className = "btn-opt-audio";
        a.title = "Escuchar / Listen";
        a.setAttribute("aria-label", Lang.s("Listen to this option", "Escuchar esta opción"));
        a.innerHTML = SPEAKER_SVG;
        a.dataset.say = say; // what it actually says — reported as-is if it differs
        a.addEventListener("click", e => {
          e.stopPropagation();
          Speech.speak(say);
        });
        row.appendChild(a);
      }

      // 🌐 translate this option (the builder states its language)
      if (window.Translate && typeof window.Translate.button === "function" &&
          /[a-zA-Záéíóúñü]{2,}/.test(o.text)) {
        const lang = question.optionsLang;
        const t = window.Translate.button(o.text, lang ? { from: lang, to: lang === "es" ? "en" : "es" } : null);
        t._trAnchor = row;
        row.appendChild(t);
      }

      opts.appendChild(row);
    });
    bodyEl.appendChild(opts);
    return opts;
  }

  // Every dialogue line can be translated on its own — the panel drops under
  // that line, so you can read several lines at once.
  function attachDialogueTranslate(lineEl, text) {
    if (!lineEl || !text) return;
    if (!window.Translate || typeof window.Translate.button !== "function") return;
    const b = window.Translate.button(text, { from: "en", to: "es" });
    b._trAnchor = lineEl;
    lineEl.appendChild(b);
  }

  // A fill must never still show what it asks for (an example can repeat the
  // term, or a Spanish gloss can be the very English word: "variable").
  function hideAnswerFromGap(sentence, answer) {
    const s = String(sentence || "");
    const a = String(answer || "");
    if (!s || a.length < 3) return s;
    const re = new RegExp("(^|[^a-z])" + a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z]|$)", "gi");
    if (!re.test(s)) return s;
    return s.replace(re, (all, pre, post) => pre + "_____" + post);
  }

  // Attach a 🌐 button to an element (translates what that element shows).
  // opts: { from, to } forces the direction, opts.onlyEnglish skips Spanish text,
  // opts.preserveQuotes leaves “quoted terms” untouched (prompts).
  function attachTranslate(el, text, opts) {
    if (!el || !text) return;
    if (!window.Translate || typeof window.Translate.button !== "function") return;
    if (opts && opts.onlyEnglish && window.Translate.detect(text) !== "en") return;
    const o = opts && opts.from
      ? { from: opts.from, to: opts.to, preserveQuotes: !!opts.preserveQuotes, blank: opts.blank || "" }
      : null;
    const b = window.Translate.button(text, o);
    b._trAnchor = el;
    el.appendChild(b);
  }

  // Smart pick: prefer unseen, due-for-review (SRS), weak items, then random
  function smartPick(pool, n) {
    let stats = {};
    try { stats = (Storage.load().itemStats) || {}; } catch { stats = {}; }
    const now = Date.now();
    const scored = pool.map(item => {
      const s = stats[item.id];
      let score = Math.random() * 10;
      if (!s) {
        score += 100; // unseen
      } else {
        const ageMs = now - (s.lastSeen || 0);
        const dueMs = (s.interval || 1) * 86400000;
        if (ageMs >= dueMs) score += 60; // due for review (SRS)
        if (s.wrong > s.correct) score += 40 + Math.min(30, s.wrong * 8); // weak
        score += Math.min(25, (ageMs / 86400000) * 3); // older = better
        if (s.correct > s.wrong * 2 && s.correct >= 3 && (s.interval || 1) >= 7) score -= 25; // mastered
      }
      return { item, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, n).map(x => x.item);
  }

  // ---------- question builders ----------

  // Multiple choice: "What does X mean?" → 4 translations (ES or EN depending)
  // The prompt quotes the headword, so an option that repeats it would give the
  // answer away ("What does 'ticket' mean?" → "ticket, incidencia").
  function stripHeadword(text, head) {
    if (!text || !head) return text;
    const esc = String(head).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const out = String(text)
      .replace(new RegExp("\\b" + esc + "\\b", "gi"), "")
      .replace(/^[\s,;:·/|–-]+/, "").replace(/[\s,;:·/|–-]+$/, "")
      .replace(/\s{2,}/g, " ").trim();
    return out || text;
  }

  function qMeaning(item, sourceName) {
    const all = poolFor(sourceName);
    const head = item.verb || item.term || item.connector || "";
    const keyOf = x => stripHeadword(x.meaning || x.es || x.connector, head);
    const correctText = keyOf(item);
    // distractors with unique texts, different from the correct one
    const seen = new Set([correctText]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      const t = keyOf(d);
      if (!t || seen.has(t)) continue;
      seen.add(t);
      distractors.push({ text: t, correct: false });
      if (distractors.length === 3) break;
    }
    const options = shuffle([{ text: correctText, correct: true }, ...distractors]);
    return {
      type: "mc",
      prompt: Lang.s(`What does “${item.verb || item.term || item.connector}” mean?`,
                     `¿Qué significa “${item.verb || item.term || item.connector}”?`),
      optionsLang: "es",
      sub: sourceName === "connectors" ? Lang.s(`Function: ${item.function || ""}`, `Función: ${item.function || ""}`) : "",
      options,
      answerText: correctText,
      explanation: item.example ? `“${item.example}”` : "",
      itemId: item.id,
      speak: item.verb || item.term || item.connector
    };
  }

  // Reverse MC: given meaning, pick the English term
  function qReverse(item, sourceName) {
    const all = poolFor(sourceName);
    const keyOf = x => x.verb || x.term || x.connector;
    const correct = keyOf(item);
    const seen = new Set([correct]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      const t = keyOf(d);
      if (!t || seen.has(t)) continue;
      seen.add(t);
      distractors.push({ text: t, correct: false });
      if (distractors.length === 3) break;
    }
    const options = shuffle([{ text: correct, correct: true }, ...distractors]);
    return {
      type: "mc",
      // strip the term itself out of the meaning: "MVP, producto mínimo viable"
      // would name the option "MVP"
      prompt: Lang.s(`Which one means: “${stripHeadword(item.meaning || item.es, correct)}”?`,
                     `¿Cuál significa: “${stripHeadword(item.meaning || item.es, correct)}”?`),
      optionsLang: "en",
      // no example here: the sentence contains the very phrase to be chosen
      options,
      answerText: correct,
      explanation: item.example ? `“${item.example}”` : "",
      explanationEs: item.meaning || item.es || "",
      itemId: item.id,
      speak: correct
    };
  }

  // Fill in the blank using the example — blanks the FULL phrase (e.g. "figure out", not just "figure")
  function qFill(item, sourceName) {
    const phrase = item.verb || item.term || item.connector || "";
    const full = item.example || "";
    if (!full || !phrase) return qMeaning(item, sourceName);
    const words = phrase.trim().split(/\s+/);
    // try full phrase first (handles multi-word phrasal verbs)
    const escFull = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+");
    let re = new RegExp("\\b" + escFull + "\\b", "i");
    if (!re.test(full) && words.length > 1) {
      // fallback: just the last word (the particle for phrasal verbs)
      const last = words[words.length - 1];
      re = new RegExp("\\b" + last.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
      if (!re.test(full)) return qMeaning(item, sourceName);
      const blanked = full.replace(re, "_____");
      return {
        type: "fill",
        prompt: Lang.s("Fill in the blank", "Completa el espacio en blanco"),
        sentence: blanked,
        answer: last,
        accept: [last, phrase],
        itemId: item.id,
        explanation: full,
        explanationEs: item.meaning || item.es || "",
        hint: item.meaning || item.es || ""
      };
    }
    if (!re.test(full)) return qMeaning(item, sourceName);
    const blanked = full.replace(re, "_____");
    return {
      type: "fill",
      prompt: Lang.s("Fill in the blank", "Completa el espacio en blanco"),
      sentence: blanked,
      answer: phrase,
      accept: [phrase, ...words],
      itemId: item.id,
      explanation: full,
      explanationEs: item.meaning || item.es || "",
      hint: item.meaning || item.es || ""
    };
  }

  // Active recall: given Spanish (or definition), TYPE the English term
  function qTypeEN(item, sourceName) {
    const en = item.verb || item.term || item.connector;
    const es = item.es || item.meaning || "";
    if (!en || !es) return qMeaning(item, sourceName);
    const esc = en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("\\b" + esc + "\\w*", "gi");
    const blanked = item.example ? item.example.replace(re, "_____") : "";
    // only show the example when the term was really removed from it —
    // otherwise the example would display the very answer to type
    const examplePart = blanked.indexOf("_____") !== -1
      ? Lang.s(`\n\nExample: “${blanked}”`, `\n\nEjemplo: “${blanked}”`)
      : "";
    // the Spanish hint itself can BE the answer (cognates: "variable", "SSO",
    // "postmortem") → ask for it in context, where the term is gapped out
    if (normalize(en).length >= 3 && normalize(es).indexOf(normalize(en)) !== -1) {
      const fill = qFill(item, sourceName);
      if (fill && fill.type === "fill" && /_{3,}/.test(fill.sentence || "")) return fill;
      return qMeaning(item, sourceName);
    }
    return {
      type: "fill",
      prompt: Lang.s("Type the English", "Escribe la palabra en inglés"),
      sentence: es + examplePart,
      answer: en,
      accept: [en],
      itemId: item.id,
      explanation: item.example || "",
      explanationEs: item.es || item.meaning || "",
      hint: en.split(" ").length > 1
        ? Lang.s(`${en.split(" ").length} words`, `${en.split(" ").length} palabras`)
        : Lang.s(`${en.length} letters`, `${en.length} letras`)
    };
  }

  // Listening: play a phrase, choose or type what you hear
  function qListening(phrase) {
    const seen = new Set([phrase.text]);
    const distractors = [];
    for (const p of shuffle(window.LISTENING.filter(x => x.id !== phrase.id))) {
      if (!p.text || seen.has(p.text)) continue;
      seen.add(p.text);
      distractors.push({ text: p.text, correct: false });
      if (distractors.length === 3) break;
    }
    return {
      type: "listen-mc",
      prompt: Lang.s("What do you hear?", "¿Qué oyes?"),
      optionsLang: "en",
      text: phrase.text,
      options: shuffle([{ text: phrase.text, correct: true }, ...distractors]),
      itemId: phrase.id,
      answerText: phrase.text,
      explanationEs: phrase.es || ""
    };
  }

  function qListenType(phrase) {
    return {
      type: "listen-type",
      prompt: Lang.s("Type what you hear", "Escribe lo que oyes"),
      text: phrase.text,
      answer: phrase.text,
      itemId: phrase.id,
      explanationEs: phrase.es || "",
      hint: phrase.es || ""
    };
  }

  // Match pairs (5 pairs)
  function qMatch(items, sourceName) {
    const five = pick(items, 5);
    const left = five.map(i => ({ id: i.id, text: i.verb || i.term || i.connector }));
    const right = shuffle(five.map(i => ({ id: i.id, text: i.meaning || i.es })));
    return {
      type: "match",
      prompt: Lang.s("Match the pairs", "Empareja las parejas"),
      left: shuffle(left),
      right,
      itemId: "match-" + sourceName + "-" + Date.now()
    };
  }

  // Flashcard
  function qFlash(item) {
    return {
      type: "flash",
      term: item.verb || item.term || item.connector,
      meaning: item.meaning || item.es,
      example: item.example || "",
      itemId: item.id,
      data: item
    };
  }

  // Interview: show question, user picks best answer from options (or reads model)
  function qInterview(iv) {
    return {
      type: "interview",
      prompt: iv.question,
      answer: iv.answer,
      tips: iv.tips,
      es: iv.es,
      itemId: iv.id
    };
  }

  // Dialogue comprehension
  function qDialogue(dialogue, qi) {
    const q = dialogue.quiz[qi];
    return {
      type: "mc",
      prompt: q.q,
      sub: Lang.s(`Scenario: ${dialogue.title}`, `Escenario: ${dialogue.title}`),
      optionsLang: "en",
      options: shuffle(q.options.map((t, i) => ({ text: t, correct: i === q.answer }))),
      answerText: q.options[q.answer],
      itemId: dialogue.id + "-q" + qi,
      dialogue: dialogue // so app can render dialogue above
    };
  }

  // ---------- pools ----------
  function poolFor(name) {
    switch (name) {
      case "phrasal": return window.PHRASAL_VERBS;
      case "connectors": return window.CONNECTORS;
      case "tech": return window.TECH_VOCAB;
      case "travel": return window.TRAVEL;
      case "performing": return window.PERFORMING;
      default: return [];
    }
  }

  // ---------- session builders ----------

  // Daily lesson: mix of everything, ~14 questions — uses smartPick to avoid repeats
  function buildDaily() {
    const qs = [];
    // The daily lesson follows the active profile: travel drills travel terms
    // and getting around, general drops the dev-specific pools, developer
    // keeps the original mix. (Profiles is optional: tests may run without it.)
    const prof = (window.Profiles && Profiles.active()) || "dev";
    if (prof === "travel") {
      smartPick(window.TRAVEL, 3).forEach((it, i) => {
        const roll = i % 4;
        qs.push(roll === 0 ? qMeaning(it, "travel") : roll === 1 ? qReverse(it, "travel") : roll === 2 ? qFill(it, "travel") : qTypeEN(it, "travel"));
      });
      smartPick(window.GRAMMAR, 2).forEach(it => qs.push(qGrammar(it)));
      smartPick(window.DAILY_LIFE, 2).forEach((it, i) => qs.push(i === 0 ? qDailyMeaning(it) : qDailyReverse(it)));
      smartPick(window.CONNECTORS, 2).forEach((it, i) => qs.push(i === 0 ? qMeaning(it, "connectors") : qFill(it, "connectors")));
      smartPick(window.NUMBERS_DATES, 2).forEach((it, i) => qs.push(i === 0 ? qNumberDate(it) : qNumberDateReverse(it)));
      smartPick(window.IDIOMS, 1).forEach(it => qs.push(qIdiomMeaning(it)));
      qs.push(qMatch(smartPick(window.TRAVEL, 10), "travel"));
      qs.push(qMatch(smartPick(window.PHRASAL_VERBS, 10), "phrasal"));
      return shuffle(qs);
    }
    if (prof === "general") {
      smartPick(window.PHRASAL_VERBS, 4).forEach((it, i) => {
        const roll = i % 4;
        qs.push(roll === 0 ? qMeaning(it, "phrasal") : roll === 1 ? qReverse(it, "phrasal") : roll === 2 ? qTypeEN(it, "phrasal") : qFill(it, "phrasal"));
      });
      smartPick(window.CONNECTORS, 2).forEach((it, i) => qs.push(i === 0 ? qMeaning(it, "connectors") : qFill(it, "connectors")));
      smartPick(window.GRAMMAR, 2).forEach(it => qs.push(qGrammar(it)));
      smartPick(window.DAILY_LIFE, 2).forEach((it, i) => qs.push(i === 0 ? qDailyMeaning(it) : qDailyReverse(it)));
      smartPick(window.FALSE_FRIENDS, 2).forEach((it, i) => qs.push(i === 0 ? qFalseFriendMeaning(it) : qFalseFriendUsage(it)));
      smartPick(window.IDIOMS, 1).forEach(it => qs.push(qIdiomMeaning(it)));
      qs.push(qMatch(smartPick(window.PHRASAL_VERBS, 10), "phrasal"));
      return shuffle(qs);
    }
    if (prof === "performing") {
      // industry vocabulary for singers and dancers + the universal core
      smartPick(window.PERFORMING, 3).forEach((it, i) => {
        const roll = i % 4;
        qs.push(roll === 0 ? qMeaning(it, "performing") : roll === 1 ? qReverse(it, "performing") : roll === 2 ? qFill(it, "performing") : qTypeEN(it, "performing"));
      });
      smartPick(window.GRAMMAR, 2).forEach(it => qs.push(qGrammar(it)));
      smartPick(window.DAILY_LIFE, 2).forEach((it, i) => qs.push(i === 0 ? qDailyMeaning(it) : qDailyReverse(it)));
      smartPick(window.CONNECTORS, 2).forEach((it, i) => qs.push(i === 0 ? qMeaning(it, "connectors") : qFill(it, "connectors")));
      smartPick(window.NUMBERS_DATES, 2).forEach((it, i) => qs.push(i === 0 ? qNumberDate(it) : qNumberDateReverse(it)));
      smartPick(window.IDIOMS, 1).forEach(it => qs.push(qIdiomMeaning(it)));
      qs.push(qMatch(smartPick(window.PERFORMING, 10), "performing"));
      qs.push(qMatch(smartPick(window.PHRASAL_VERBS, 10), "phrasal"));
      return shuffle(qs);
    }
    // developer: the original mix
    // 3 phrasal (mix meaning / reverse / type)
    smartPick(window.PHRASAL_VERBS, 3).forEach((it, i) => {
      const roll = i % 3;
      qs.push(roll === 0 ? qMeaning(it, "phrasal") : roll === 1 ? qReverse(it, "phrasal") : qTypeEN(it, "phrasal"));
    });
    // 2 connectors
    smartPick(window.CONNECTORS, 2).forEach((it, i) => {
      qs.push(i % 2 === 0 ? qMeaning(it, "connectors") : qFill(it, "connectors"));
    });
    // 3 tech vocab
    smartPick(window.TECH_VOCAB, 3).forEach((it, i) => {
      qs.push(i === 0 ? qMeaning(it, "tech") : i === 1 ? qReverse(it, "tech") : qTypeEN(it, "tech"));
    });
    // 2 listening
    smartPick(window.LISTENING, 2).forEach(p => qs.push(qListening(p)));
    // 2 grammar — including the say/tell and it/that/them traps
    smartPick(window.GRAMMAR, 2).forEach(it => qs.push(qGrammar(it)));
    // 2 match (1 phrasal + 1 tech)
    qs.push(qMatch(smartPick(window.PHRASAL_VERBS, 10), "phrasal"));
    qs.push(qMatch(smartPick(window.TECH_VOCAB, 10), "tech"));
    return shuffle(qs);
  }

  // Module practice
  function buildModule(moduleId, count) {
    count = count || 10;
    const qs = [];
    if (moduleId === "phrasal") {
      const items = smartPick(window.PHRASAL_VERBS, count - 1);
      items.forEach((it, i) => {
        const roll = i % 4;
        qs.push(roll === 0 ? qMeaning(it, "phrasal") : roll === 1 ? qReverse(it, "phrasal") : roll === 2 ? qFill(it, "phrasal") : qTypeEN(it, "phrasal"));
      });
      qs.push(qMatch(window.PHRASAL_VERBS, "phrasal"));
    } else if (moduleId === "connectors") {
      smartPick(window.CONNECTORS, count).forEach((it, i) => {
        qs.push(i % 3 === 0 ? qMeaning(it, "connectors") : i % 3 === 1 ? qReverse(it, "connectors") : qFill(it, "connectors"));
      });
    } else if (moduleId === "tech") {
      const items = smartPick(window.TECH_VOCAB, count - 1);
      items.forEach((it, i) => {
        const roll = i % 4;
        qs.push(roll === 0 ? qMeaning(it, "tech") : roll === 1 ? qReverse(it, "tech") : roll === 2 ? qFill(it, "tech") : qTypeEN(it, "tech"));
      });
      qs.push(qMatch(window.TECH_VOCAB, "tech"));
    } else if (moduleId === "travel") {
      const items = smartPick(window.TRAVEL, count - 1);
      items.forEach((it, i) => {
        const roll = i % 4;
        qs.push(roll === 0 ? qMeaning(it, "travel") : roll === 1 ? qReverse(it, "travel") : roll === 2 ? qFill(it, "travel") : qTypeEN(it, "travel"));
      });
      qs.push(qMatch(window.TRAVEL, "travel"));
    } else if (moduleId === "performing") {
      const items = smartPick(window.PERFORMING, count - 1);
      items.forEach((it, i) => {
        const roll = i % 4;
        qs.push(roll === 0 ? qMeaning(it, "performing") : roll === 1 ? qReverse(it, "performing") : roll === 2 ? qFill(it, "performing") : qTypeEN(it, "performing"));
      });
      qs.push(qMatch(window.PERFORMING, "performing"));
    } else if (moduleId === "listening") {
      smartPick(window.LISTENING, count).forEach((p, i) => {
        qs.push(i % 3 === 0 ? qListenType(p) : qListening(p));
      });
    } else if (moduleId === "meetings") {
      const dlg = pick(window.MEETINGS, 1)[0];
      qs.push({ type: "dialogue-intro", dialogue: dlg, itemId: dlg.id });
      dlg.quiz.forEach((_, i) => qs.push(qDialogue(dlg, i)));
    } else if (moduleId === "interview") {
      pick(window.INTERVIEW, Math.min(count, window.INTERVIEW.length)).forEach(iv => qs.push(qInterview(iv)));
    } else if (moduleId === "flashcards") {
      // the decks follow the profile: travel swaps tech for travel terms,
      // general drops tech (grammar, phrasal and connectors are universal)
      const prof = (window.Profiles && Profiles.active()) || "dev";
      const themed = prof === "travel"
        ? window.TRAVEL.map(i => ({ ...i, _src: "travel" }))
        : prof === "general" ? []
        : prof === "performing"
        ? window.PERFORMING.map(i => ({ ...i, _src: "performing" }))
        : window.TECH_VOCAB.map(i => ({ ...i, _src: "tech" }));
      const all = [
        ...window.PHRASAL_VERBS.map(i => ({ ...i, _src: "phrasal" })),
        ...themed,
        ...window.CONNECTORS.map(i => ({ ...i, _src: "connectors" })),
        ...window.GRAMMAR.map(i => ({ ...i, _src: "grammar" })),
        ...window.FALSE_FRIENDS.map(i => ({ ...i, _src: "ff" }))
      ];
      smartPick(all, count).forEach(it => qs.push(qFlash(it)));
    } else if (moduleId === "grammar") {
      return buildGrammar(count);
    } else if (moduleId === "false-friends") {
      return buildFalseFriends(count);
    } else if (moduleId === "idioms") {
      return buildIdioms(count);
    } else if (moduleId === "collocations") {
      return buildCollocations(count);
    } else if (moduleId === "business-email") {
      return buildBusinessEmail(count);
    } else if (moduleId === "reading") {
      return buildReading(count);
    } else if (moduleId === "hr-vocab") {
      return buildHRVocab(count);
    } else if (moduleId === "numbers-dates") {
      return buildNumbersDates(count);
    } else if (moduleId === "tech-stack") {
      return buildTechStack(count);
    } else if (moduleId === "daily-life") {
      return buildDailyLife(count);
    } else if (moduleId === "reductions") {
      return buildReductions(count);
    } else if (moduleId === "placement") {
      return buildPlacement();
    } else if (moduleId === "review") {
      return buildReview(count);
    }
    return qs;
  }

  // Review weak items
  function buildReview(count) {
    const weakIds = Storage.weakItems(count || 20);
    const all = [
      ...window.PHRASAL_VERBS,
      ...window.TECH_VOCAB,
      ...window.CONNECTORS,
      ...window.TRAVEL,
      ...window.PERFORMING,
      ...window.LISTENING.map(p => ({ id: p.id, verb: p.text, meaning: p.es, example: p.text }))
    ];
    const items = weakIds.map(id => all.find(x => x.id === id)).filter(Boolean);
    if (items.length === 0) {
      // fallback: pick random hard-ish items
      return buildModule("phrasal", 8);
    }
    const qs = [];
    items.slice(0, count || 12).forEach((it, i) => {
      qs.push(i % 2 === 0 ? qMeaning(it, "phrasal") : qReverse(it, "phrasal"));
    });
    return qs;
  }

  // ---------- Grammar ----------
  // The instruction must never name a candidate ("Complete with used to" while
  // "used to" is one of the options) — that gives the answer away.
  function promptNamesOption(prompt, options) {
    const p = String(prompt || "").toLowerCase();
    // "Complete with X" always enumerates candidates -> too helpful
    if (/\bcomplete\s+with\b/.test(p)) return true;
    // "... with X", "X or Y", "X, Y or Z"
    return (options || []).some(o => {
      const w = String(o || "").toLowerCase().trim();
      if (w.length < 2 || w.length > 24) return false;
      const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp("(\\bwith\\s+" + esc + "\\b)|(\\b" + esc + "\\s*(?:,|/|or)\\b)|((?:,|/)\\s*" + esc + "\\b)|(\\bor\\s+" + esc + "\\b)").test(p);
    });
  }

  // A sub-label like the topic "used-to" must not repeat the answer either
  function subNamesOption(sub, options) {
    const s = String(sub || "").toLowerCase();
    if (!s) return false;
    return (options || []).some(o => {
      const w = String(o || "").toLowerCase().trim();
      if (w.length < 2) return false;
      const esc = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp("(^|[^a-z])" + esc + "([^a-z]|$)").test(s);
    });
  }

  function qGrammar(item) {
    const options = shuffle(item.options.map(o => ({ text: o, correct: o === item.answer })));
    let prompt = item.prompt;
    let sub = item.topic ? item.topic.replace(/-/g, " ") : "";
    if (promptNamesOption(prompt, item.options)) prompt = Lang.s("Complete the sentence", "Completa la frase");
    if (subNamesOption(sub, item.options)) sub = "";
    return {
      type: "mc",
      prompt,
      optionsLang: "en",
      sub,
      sentence: item.sentence,
      options,
      answer: item.answer,
      answerText: item.answer,
      explanation: item.explanation || "",
      explanationEs: item.es || "",
      itemId: item.id
    };
  }

  function buildGrammar(count) {
    count = count || 12;
    const items = smartPick(window.GRAMMAR, count);
    return items.map(it => qGrammar(it));
  }

  // ---------- False friends ----------
  function qFalseFriendMeaning(item) {
    // given the English word, pick the correct Spanish meaning (trap: the Spanish false friend)
    const all = window.FALSE_FRIENDS;
    // the prompt quotes the English word: options written as "actualmente =
    // currently" must not repeat it, or they answer themselves
    const asked = new Set(tokens(item.en));
    const esText = it => {
      const s = String(it.es || "");
      if (s.indexOf("=") === -1) return s;
      const parts = s.split("=").map(x => x.trim()).filter(Boolean);
      const kept = parts.filter(p => !tokens(p).some(w => asked.has(w)));
      return (kept.length ? kept : parts).join(" — ");
    };
    const seen = new Set([esText(item)]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      const t = esText(d);
      if (!t || seen.has(t)) continue;
      seen.add(t);
      distractors.push({ text: t, correct: false });
      if (distractors.length === 3) break;
    }
    const options = shuffle([{ text: esText(item), correct: true }, ...distractors]);
    return {
      type: "mc",
      prompt: Lang.s(`What does “${item.en}” really mean?`, `¿Qué significa realmente “${item.en}”?`),
      sub: Lang.s(`Beware: in Spanish you might think “${item.commonMistake}”`,
                  `Ojo: en español podrías pensar “${item.commonMistake}”`),
      optionsLang: "es",
      options,
      answerText: Lang.s(`${item.en} = ${esText(item)} (NOT ${item.commonMistake})`,
                         `${item.en} = ${esText(item)} (NO ${item.commonMistake})`),
      explanation: item.explanation || "",
      itemId: item.id,
      speak: item.en
    };
  }

  // Blank the false-friend word itself inside its example. The old version
  // blanked the FIRST word of `en` ("to complain" → "to"), which corrupted the
  // example ("Customers complain" → "Cus_____mers") or left a sentence with no
  // gap at all whenever the example did not contain that word.
  function qFalseFriendUsage(item) {
    const example = item.example || "";
    const cands = [];
    String(item.en || "").split(/\s*(?:\/|vs)\s*/).forEach(p => {
      const w = p.trim().replace(/^to\s+/i, "");
      if (!w) return;
      if (w.indexOf(" ") !== -1) cands.push(w);   // "make sense"
      cands.push(w.split(" ")[0]);               // "make"
    });
    const esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    let matched = "";
    cands.forEach(c => {
      const m = new RegExp("\\b" + esc(c) + "\\w*", "i").exec(example);
      if (m && m[0].length > matched.length) matched = m[0]; // longest wins
    });
    // nothing to gap → ask for the meaning instead of an unanswerable sentence
    if (!matched) return qFalseFriendMeaning(item);
    return {
      type: "fill",
      prompt: Lang.s("Type the correct word", "Escribe la palabra correcta"),
      sentence: example.replace(new RegExp("\\b" + esc(matched), "i"), "_____"),
      answer: matched,
      accept: [matched],
      itemId: item.id,
      explanation: item.explanation || "",
      explanationEs: item.es || "",
      hint: item.es
    };
  }

  function buildFalseFriends(count) {
    count = count || 10;
    const items = smartPick(window.FALSE_FRIENDS, count);
    return items.map((it, i) => i % 2 === 0 ? qFalseFriendMeaning(it) : qFalseFriendUsage(it));
  }

  // ---------- Idioms ----------
  function qIdiomMeaning(item) {
    const all = window.IDIOMS;
    const seen = new Set([item.es]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      if (!d.es || seen.has(d.es)) continue;
      seen.add(d.es);
      distractors.push({ text: d.es, correct: false });
      if (distractors.length === 3) break;
    }
    return {
      type: "mc",
      prompt: Lang.s(`What does the idiom “${item.idiom}” mean?`,
                     `¿Qué significa la expresión “${item.idiom}”?`),
      optionsLang: "es",
      options: shuffle([{ text: item.es, correct: true }, ...distractors]),
      answerText: item.idiom + " = " + item.es,
      explanation: item.example ? `“${item.example}”` : "",
      itemId: item.id,
      speak: item.idiom
    };
  }

  function qIdiomFill(item) {
    const words = item.idiom.split(" ");
    const last = words[words.length - 1];
    const esc = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+");
    let blanked = item.example;
    const re = new RegExp("\\b" + esc + "\\b", "i");
    if (re.test(blanked)) {
      blanked = blanked.replace(re, "_____");
    } else {
      const reLast = new RegExp("\\b" + last.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
      if (!reLast.test(blanked)) return qIdiomMeaning(item);
      blanked = blanked.replace(reLast, "_____");
    }
    return {
      type: "fill",
      prompt: Lang.s("Complete the idiom", "Completa la expresión"),
      sentence: blanked,
      answer: item.idiom,
      accept: [item.idiom, ...words],
      itemId: item.id,
      explanationEs: item.es || "",
      hint: item.es
    };
  }

  function buildIdioms(count) {
    count = count || 10;
    const items = smartPick(window.IDIOMS, count);
    return items.map((it, i) => i % 3 === 0 ? qIdiomFill(it) : qIdiomMeaning(it));
  }

  // ---------- Collocations ----------
  function qCollocation(item) {
    const all = window.COLLOCATIONS;
    const otherFirst = new Set([item.first]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      if (!d.first || otherFirst.has(d.first)) continue;
      otherFirst.add(d.first);
      distractors.push({ text: d.first + " " + item.second, correct: false });
      if (distractors.length === 3) break;
    }
    return {
      type: "mc",
      prompt: Lang.s(`Complete the collocation: “${item.second}”`,
                     `Completa la colocación: “${item.second}”`),
      optionsLang: "en",
      sub: item.es,
      sentence: item.example.replace(new RegExp("\\b" + item.first.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\w*", "i"), "_____"),
      options: shuffle([{ text: item.first + " " + item.second, correct: true }, ...distractors]),
      answerText: item.first + " " + item.second + " — " + item.example,
      explanationEs: item.es || "",
      itemId: item.id
    };
  }

  function buildCollocations(count) {
    count = count || 10;
    const items = smartPick(window.COLLOCATIONS, count);
    return items.map(it => qCollocation(it));
  }

  // ---------- Business email ----------
  function qEmailPhrase(item) {
    const all = window.BUSINESS_EMAIL;
    const seen = new Set([item.phrase]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      if (!d.phrase || seen.has(d.phrase)) continue;
      seen.add(d.phrase);
      distractors.push({ text: d.phrase, correct: false });
      if (distractors.length === 3) break;
    }
    return {
      type: "mc",
      prompt: Lang.s(`Which phrase fits: ${item.es}?`, `¿Qué frase encaja con ${item.es}?`),
      optionsLang: "en",
      sub: item.category + " · " + item.when,
      options: shuffle([{ text: item.phrase, correct: true }, ...distractors]),
      answerText: item.phrase + " — " + item.es,
      explanation: item.category + " · " + item.when,
      itemId: item.id,
      speak: item.phrase
    };
  }

  function qEmailFill(item) {
    const words = item.phrase.split(" ");
    const keyWord = words[Math.floor(words.length / 2)];
    const esc = keyWord.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("\\b" + esc + "\\b", "i");
    if (!re.test(item.phrase)) return qEmailPhrase(item);
    return {
      type: "fill",
      prompt: Lang.s("Complete the phrase", "Completa la frase"),
      sentence: item.phrase.replace(re, "_____") + "\n\n(" + item.es + ")",
      answer: keyWord,
      accept: [keyWord],
      itemId: item.id,
      explanationEs: item.es || "",
      hint: item.when
    };
  }

  function buildBusinessEmail(count) {
    count = count || 10;
    const items = smartPick(window.BUSINESS_EMAIL, count);
    return items.map((it, i) => i % 3 === 0 ? qEmailFill(it) : qEmailPhrase(it));
  }

  // ---------- Reading comprehension ----------
  function qReading(text, qi) {
    const q = text.questions[qi];
    return {
      type: "reading",
      prompt: q.q,
      passage: text.text,
      optionsLang: "en",
      passageTitle: text.title + " (" + text.type + ")",
      options: shuffle(q.options.map((t, i) => ({ text: t, correct: i === q.answer }))),
      answerText: q.options[q.answer],
      itemId: text.id + "-q" + qi
    };
  }

  function buildReading(count) {
    count = count || 1; // number of texts (each yields 3-4 questions)
    const texts = smartPick(window.READING, count);
    const qs = [];
    texts.forEach(t => {
      qs.push({ type: "reading-intro", passage: t.text, passageTitle: t.title + " (" + t.type + ")", itemId: t.id });
      t.questions.forEach((_, i) => qs.push(qReading(t, i)));
    });
    return qs;
  }

  // ---------- HR vocabulary ----------
  function qHRMeaning(item) {
    const all = window.HR_VOCAB;
    const seen = new Set([item.es]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      if (!d.es || seen.has(d.es)) continue;
      seen.add(d.es);
      distractors.push({ text: d.es, correct: false });
      if (distractors.length === 3) break;
    }
    return {
      type: "mc",
      prompt: Lang.s(`What does “${item.term}” mean?`, `¿Qué significa “${item.term}”?`),
      sub: item.when,
      optionsLang: "es",
      sentence: item.example,
      options: shuffle([{ text: item.es, correct: true }, ...distractors]),
      answerText: item.term + " = " + item.es + " · " + item.example,
      itemId: item.id,
      speak: item.term
    };
  }

  function qHRFill(item) {
    const words = item.term.replace(/\(.*?\)/g, "").trim().split(/\s+/);
    const key = words[words.length - 1];
    const esc = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("\\b" + esc + "\\b", "i");
    if (!re.test(item.example)) return qHRMeaning(item);
    return {
      type: "fill",
      prompt: Lang.s("Complete the term", "Completa el término"),
      sentence: item.example.replace(re, "_____"),
      answer: key,
      accept: [key],
      itemId: item.id,
      explanationEs: item.es || "",
      hint: item.term + " — " + item.es
    };
  }

  function buildHRVocab(count) {
    count = count || 10;
    const items = smartPick(window.HR_VOCAB, count);
    return items.map((it, i) => i % 3 === 0 ? qHRFill(it) : qHRMeaning(it));
  }

  // ---------- Numbers / dates / times ----------
  function qNumberDate(item) {
    const all = window.NUMBERS_DATES;
    const sameKind = all.filter(x => x.kind === item.kind && x.id !== item.id);
    const distractors = pick(sameKind.length >= 3 ? sameKind : all.filter(x => x.id !== item.id), 3);
    return {
      type: "mc",
      prompt: Lang.s(`How do you say “${item.written}” out loud?`,
                     `¿Cómo se dice “${item.written}” en voz alta?`),
      sub: item.kind === "number" ? Lang.s("Number", "Número")
        : item.kind === "time" ? Lang.s("Time", "Hora")
        : item.kind === "date" ? Lang.s("Date", "Fecha")
        : Lang.s("Other", "Otro"),
      optionsLang: "en",
      options: shuffle([
        { text: item.spoken, correct: true },
        ...distractors.map(d => ({ text: d.spoken, correct: false }))
      ]),
      answerText: item.written + " = " + item.spoken + " (" + item.es + "). " + item.trap,
      itemId: item.id,
      speak: item.spoken
    };
  }

  function qNumberDateReverse(item) {
    const all = window.NUMBERS_DATES;
    const distractors = pick(all.filter(x => x.id !== item.id && x.written !== item.written), 3);
    return {
      type: "mc",
      prompt: Lang.s(`Which number is: “${item.spoken}”?`, `¿Qué número es: “${item.spoken}”?`),
      optionsLang: "en",
      sub: item.es,
      options: shuffle([
        { text: item.written, correct: true },
        ...distractors.map(d => ({ text: d.written, correct: false }))
      ]),
      answerText: item.spoken + " = " + item.written + " · " + item.trap,
      itemId: item.id,
      speak: item.spoken
    };
  }

  function qNumberDateListen(item) {
    return {
      type: "mc",
      prompt: Lang.s("Listen and pick what you hear", "Escucha y elige lo que oyes"),
      sub: Lang.s("Say it out loud first, then check", "Primero dilo en voz alta y luego comprueba"),
      optionsLang: "en",
      options: shuffle([
        { text: item.written + " — " + item.spoken, correct: true },
        ...pick(window.NUMBERS_DATES.filter(x => x.id !== item.id), 3).map(d => ({ text: d.written + " — " + d.spoken, correct: false }))
      ]),
      answerText: item.spoken + " = " + item.written + " · " + item.trap,
      itemId: item.id,
      listenWord: item.spoken,
      speak: item.spoken
    };
  }

  function buildNumbersDates(count) {
    count = count || 10;
    const items = smartPick(window.NUMBERS_DATES, count);
    return items.map((it, i) => {
      const roll = i % 3;
      return roll === 0 ? qNumberDate(it) : roll === 1 ? qNumberDateReverse(it) : qNumberDateListen(it);
    });
  }

  // ---------- Tech stack (your stack: Next/NestJS/Prisma/Redis/Stripe) ----------
  function qTechStackMeaning(item) {
    const all = window.TECH_STACK;
    const seen = new Set([item.es]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      if (!d.es || seen.has(d.es)) continue;
      seen.add(d.es);
      distractors.push({ text: d.es, correct: false });
      if (distractors.length === 3) break;
    }
    return {
      type: "mc",
      prompt: Lang.s(`What does “${item.term}” mean?`, `¿Qué significa “${item.term}”?`),
      sub: item.cat + " · " + item.why,
      optionsLang: "es",
      sentence: item.example,
      options: shuffle([{ text: item.es, correct: true }, ...distractors]),
      answerText: item.term + " = " + item.es + " · " + item.example,
      itemId: item.id,
      speak: item.term
    };
  }

  function qTechStackReverse(item) {
    const all = window.TECH_STACK;
    const seen = new Set([item.term]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      if (!d.term || seen.has(d.term)) continue;
      seen.add(d.term);
      distractors.push({ text: d.term, correct: false });
      if (distractors.length === 3) break;
    }
    return {
      type: "mc",
      prompt: Lang.s(`Which term means: “${item.es}”?`, `¿Qué término significa: “${item.es}”?`),
      sub: item.cat,
      optionsLang: "en",
      sentence: item.example,
      options: shuffle([{ text: item.term, correct: true }, ...distractors]),
      answerText: item.es + " = " + item.term + " · " + item.example,
      itemId: item.id,
      speak: item.term
    };
  }

  function qTechStackFill(item) {
    const words = item.term.split(/[\s/(]+/).filter(w => w && w.length > 2);
    const key = words[0] || item.term;
    const esc = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("\\b" + esc + "\\b", "i");
    if (!re.test(item.example)) return qTechStackMeaning(item);
    return {
      type: "fill",
      prompt: Lang.s("Complete the term in context", "Completa el término en contexto"),
      sentence: item.example.replace(re, "_____"),
      answer: key,
      accept: [key],
      itemId: item.id,
      explanationEs: item.es || "",
      hint: item.term + " — " + item.es
    };
  }

  function buildTechStack(count) {
    count = count || 10;
    const items = smartPick(window.TECH_STACK, count);
    return items.map((it, i) => {
      const roll = i % 3;
      return roll === 0 ? qTechStackMeaning(it) : roll === 1 ? qTechStackReverse(it) : qTechStackFill(it);
    });
  }

  // ---------- Daily life (US everyday) ----------
  function qDailyMeaning(item) {
    const all = window.DAILY_LIFE;
    const seen = new Set([item.es]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      if (!d.es || seen.has(d.es)) continue;
      seen.add(d.es);
      distractors.push({ text: d.es, correct: false });
      if (distractors.length === 3) break;
    }
    return {
      type: "mc",
      prompt: Lang.s(`How do you say this in English?`, `¿Cómo se dice esto en inglés?`),
      optionsLang: "en",
      sub: item.topic + " · " + item.when,
      sentence: item.es,
      options: shuffle([{ text: item.phrase, correct: true }, ...distractors]),
      answerText: item.phrase + " — " + item.es,
      itemId: item.id,
      speak: item.phrase
    };
  }

  function qDailyReverse(item) {
    const all = window.DAILY_LIFE;
    const seen = new Set([item.phrase]);
    const distractors = [];
    for (const d of shuffle(all.filter(x => x.id !== item.id))) {
      if (!d.phrase || seen.has(d.phrase)) continue;
      seen.add(d.phrase);
      distractors.push({ text: d.phrase, correct: false });
      if (distractors.length === 3) break;
    }
    return {
      type: "mc",
      prompt: Lang.s(`What does this mean?`, `¿Qué significa esto?`),
      optionsLang: "es",
      sub: item.topic + " · " + item.when,
      sentence: item.phrase,
      options: shuffle([{ text: item.es, correct: true }, ...distractors]),
      answerText: item.phrase + " = " + item.es,
      itemId: item.id,
      speak: item.phrase
    };
  }

  function qDailyListen(item) {
    return {
      type: "mc",
      prompt: Lang.s("Listen and pick what you hear", "Escucha y elige lo que oyes"),
      sub: item.topic + " · " + item.when,
      optionsLang: "en",
      options: shuffle([
        { text: item.phrase, correct: true },
        ...pick(window.DAILY_LIFE.filter(x => x.id !== item.id), 3).map(d => ({ text: d.phrase, correct: false }))
      ]),
      answerText: item.phrase + " — " + item.es,
      itemId: item.id,
      listenWord: item.phrase,
      speak: item.phrase
    };
  }

  function buildDailyLife(count) {
    count = count || 10;
    const items = smartPick(window.DAILY_LIFE, count);
    return items.map((it, i) => {
      const roll = i % 3;
      return roll === 0 ? qDailyMeaning(it) : roll === 1 ? qDailyReverse(it) : qDailyListen(it);
    });
  }

  // ---------- Fast speech (gonna, wanna, lemme …) ----------
  function qReductionPick(item) {
    const others = window.REDUCTIONS.filter(r => r.id !== item.id && r.informal !== item.informal);
    const distractors = pick(others, 3).map(r => ({ text: r.informal, correct: false }));
    return {
      type: "mc",
      prompt: Lang.s(`In fast speech, how do Americans say “${item.formal}”?`,
                     `En habla rápida, ¿cómo dicen los estadounidenses “${item.formal}”?`),
      optionsLang: "en",
      options: shuffle([{ text: item.informal, correct: true }, ...distractors]),
      answerText: item.informal,
      explanation: item.example ? `“${item.example}”` : "",
      explanationEs: item.es || "",
      itemId: item.id,
      speak: item.formal // the prompt already shows it → never gives the answer away
    };
  }

  function qReductionReverse(item) {
    const others = window.REDUCTIONS.filter(r => r.id !== item.id && r.formal !== item.formal);
    const distractors = pick(others, 3).map(r => ({ text: r.formal, correct: false }));
    return {
      type: "mc",
      prompt: Lang.s(`Which one is the written form of “${item.informal}”?`,
                     `¿Cuál es la forma escrita de “${item.informal}”?`),
      optionsLang: "en",
      options: shuffle([{ text: item.formal, correct: true }, ...distractors]),
      answerText: item.formal,
      explanation: item.example ? `“${item.example}”` : "",
      explanationEs: item.es || "",
      itemId: item.id,
      speak: item.informal // also in the prompt → harmless
    };
  }

  function qReductionFill(item) {
    const ex = item.example || "";
    const esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp("(^|[^a-z])" + esc(item.informal) + "([^a-z]|$)", "i");
    if (!re.test(ex)) return qReductionPick(item); // nothing to gap
    return {
      type: "fill",
      prompt: Lang.s("Complete the informal version", "Completa la versión informal"),
      sentence: ex.replace(re, (all, pre, post) => pre + "_____" + post),
      answer: item.informal,
      accept: [item.informal],
      itemId: item.id,
      explanation: item.example || "",
      explanationEs: item.es || "",
      hint: item.es
    };
  }

  function buildReductions(count) {
    count = count || 10;
    const items = smartPick(window.REDUCTIONS, count);
    return items.map((it, i) => {
      const roll = i % 3;
      return roll === 0 ? qReductionPick(it) : roll === 1 ? qReductionReverse(it) : qReductionFill(it);
    });
  }

  // ---------- Daily words: 5 a day + endless practice ----------
  // Every acceptable typed answer: "ser/estar" → ser, estar, "ser o estar"…
  function dwAccepts(item) {
    const es = String(item.es || "");
    const parts = es.split(/[\/,]/).map(s => s.trim()).filter(Boolean);
    const out = new Set([es, ...parts]);
    if (parts.length > 1) {
      out.add(parts.join(" o "));
      out.add(es.replace(/\s*\/\s*/g, " o "));
    }
    // parenthetical notes are not part of the answer: "banco (orilla)" → "banco"
    [...out].forEach(v => {
      const m = String(v).match(/^[^(]+/);
      if (m && m[0].trim()) out.add(m[0].trim());
    });
    return [...out].filter(Boolean);
  }

  // What a Spanish learner may type and still be right. Accents are already
  // folded by normalize(); on top of that:
  //   · "tuyo/vuestro" → each alternative counts on its own;
  //   · "mayoria" = "la mayoría" (the article is not the word);
  //   · "antes" = "antes de", "cerca" = "cerca de" (the "de" is the preposition
  //     doing its job, not part of the meaning).
  function stripTail(s) {
    const out = String(s || "").trim()
      .replace(/^(el|la|los|las|un|una|unos|unas)\s+/, "")
      .replace(/\s+de$/, "");
    return out;
  }

  function fillAccepts(accepts, raw) {
    const typed = normalize(raw);
    if (!typed) return false;
    const list = (accepts && accepts.length ? accepts : [raw]).map(normalize).filter(Boolean);
    const variants = [typed];
    typed.split(/[\/,]/).forEach(p => {
      const n = normalize(p);
      if (n) variants.push(n);
    });
    return variants.some(v => list.some(a =>
      v === a || (stripTail(v) && stripTail(v) === stripTail(a))));
  }

  // Spanish notes the compact gloss cannot carry (report [11]: "un siglo y un
  // centenario no es lo mismo"). Shown with the feedback only — never as an
  // accepted answer, so "centenario" stays wrong for "century".
  const DW_NOTES = {
    century: "«century» es «siglo» (100 años). «Centenario» es el aniversario de 100 años, no el siglo.",
    pension: "Se dice «PEN-shun» /ˈpenʃən/ (la «s» suena «sh»), no «pen-sión»."
  };

  // A word of the day → type its Spanish meaning by hand.
  function qDailyWordReview(item) {
    const note = DW_NOTES[item.en] || "";
    return {
      type: "fill",
      prompt: Lang.s("Type the meaning in Spanish", "Escribe el significado en español"),
      sentence: item.en, // keepSentence: blanking it would hide the word itself
      keepSentence: true,
      noTranslate: true, // a 🌐 on the word would print the very answer
      answer: item.es,
      accept: dwAccepts(item),
      placeholder: Lang.s("Type the meaning in Spanish…", "Escribe el significado en español…"),
      hint: Lang.s(`${item.posEs} · ${item.en.length} ${item.en.length === 1 ? "letter" : "letters"} · starts with “${item.en.charAt(0)}”`,
                   `${item.posEs} · ${item.en.length} ${item.en.length === 1 ? "letra" : "letras"} · empieza por “${item.en.charAt(0)}”`),
      explanation: "",
      explanationEs: item.posEs + (item.work ? " · palabra de trabajo" : "") + (note ? " — " + note : ""),
      itemId: item.id,
      dw: true
    };
  }

  // Today's five → the typed session (one word, one meaning, no peeking).
  function buildDailyWords(plan) {
    if (!plan) return [];
    return buildDailyWordsFromIds(plan.pendingDaily);
  }

  // The endless practice pulls its words straight from the queue.
  function buildDailyWordsFromIds(ids) {
    const byId = id => (window.DAILY_WORDS || []).find(x => x.id === id);
    return (ids || []).map(id => {
      const w = byId(id);
      return w ? qDailyWordReview(w) : null;
    }).filter(Boolean);
  }

  // ---------- Exams ----------
  // Each pool item carries the CEFR tag (`ce`) of its source data so level
  // exams can build questions of genuinely similar difficulty.
  function poolItemsForExam(source) {
    switch (source) {
      case "grammar": return window.GRAMMAR.map(it => ({ q: qGrammar(it), cat: "grammar", ce: it.ce }));
      case "false-friends": return window.FALSE_FRIENDS.map(it => ({ q: qFalseFriendMeaning(it), cat: "false-friends", ce: it.ce }));
      case "phrasal": return window.PHRASAL_VERBS.flatMap(it => [
        { q: qMeaning(it, "phrasal"), cat: "phrasal", ce: it.ce },
        { q: qReverse(it, "phrasal"), cat: "phrasal", ce: it.ce }
      ]);
      case "connectors": return window.CONNECTORS.map(it => ({ q: qMeaning(it, "connectors"), cat: "connectors", ce: it.ce }));
      case "tech": return window.TECH_VOCAB.flatMap(it => [
        { q: qMeaning(it, "tech"), cat: "tech", ce: it.ce },
        { q: qReverse(it, "tech"), cat: "tech", ce: it.ce }
      ]);
      case "listening": return window.LISTENING.map(p => ({ q: qListening(p), cat: "listening", ce: p.ce }));
      case "idioms": return window.IDIOMS.map(it => ({ q: qIdiomMeaning(it), cat: "idioms", ce: it.ce }));
      case "collocations": return window.COLLOCATIONS.map(it => ({ q: qCollocation(it), cat: "collocations", ce: it.ce }));
      case "business-email": return window.BUSINESS_EMAIL.map(it => ({ q: qEmailPhrase(it), cat: "business-email", ce: it.ce }));
      case "meetings-quiz": return window.MEETINGS.flatMap(d => d.quiz.map((_, i) => ({ q: qDialogue(d, i), cat: "meetings", ce: d.ce })));
      default: return [];
    }
  }

  // All taggable pools, for level exams
  const LEVEL_SOURCES = ["grammar", "false-friends", "phrasal", "connectors", "tech",
                         "listening", "idioms", "collocations", "business-email"];
  const CE_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const ceDistance = (a, b) => Math.abs(CE_ORDER.indexOf(a) - CE_ORDER.indexOf(b));

  // Level practice exam: questions really tagged with that CEFR level first,
  // then topped up from the nearest level (A1 has only ~24 tagged items, so
  // 15 questions may need a few A2 neighbours — never C1/C2 filler).
  function buildLevelExam(exam) {
    const want = exam.level;
    const total = exam.count;
    const all = LEVEL_SOURCES.flatMap(poolItemsForExam).filter(p => p.ce && CE_ORDER.includes(p.ce));
    const exact = shuffle(all.filter(p => p.ce === want));
    let picked = pick(exact, total);
    if (picked.length < total) {
      const near = shuffle(all.filter(p => p.ce !== want)
        .sort((a, b) => ceDistance(a.ce, want) - ceDistance(b.ce, want)));
      picked = picked.concat(pick(near, total - picked.length));
    }
    picked.forEach(p => { p.q._examCat = p.cat; });
    return picked.map(p => p.q);
  }

  function buildExam(examId) {
    const exam = (window.EXAMS || []).find(e => e.id === examId);
    if (!exam) return [];
    if (exam.level) return buildLevelExam(exam);
    const total = exam.count;
    const perSource = Math.max(1, Math.floor(total / exam.sources.length));
    let picked = [];
    exam.sources.forEach(src => {
      const pool = poolItemsForExam(src);
      picked = picked.concat(pick(pool, perSource));
    });
    // top up if short
    while (picked.length < total) {
      const src = exam.sources[Math.floor(Math.random() * exam.sources.length)];
      const pool = poolItemsForExam(src);
      const extra = pick(pool, 1)[0];
      if (extra) picked.push(extra);
      else break;
    }
    picked = shuffle(picked).slice(0, total);
    // tag each question with category for the results breakdown
    picked.forEach(p => { p.q._examCat = p.cat; });
    return picked.map(p => p.q);
  }

  function examResult(score, total, pass) {
    const pct = total ? Math.round((score / total) * 100) : 0;
    const passed = score >= pass;
    let grade;
    if (pct >= 90) grade = "A";
    else if (pct >= 80) grade = "B";
    else if (pct >= 70) grade = "C";
    else if (pct >= 60) grade = "D";
    else grade = "F";
    return { score, total, pass, pct, passed, grade };
  }

  // ---------- Placement test (15 questions → CEFR estimate) ----------
  function buildPlacement() {
    // sample across difficulty using `ce` tags where available
    const easy = [
      ...window.PHRASAL_VERBS.filter(x => x.ce === "A2").map(x => ({ ...x, _src: "phrasal" })),
      ...window.TECH_VOCAB.filter(x => x.ce === "A2").map(x => ({ ...x, _src: "tech" })),
      ...window.GRAMMAR.filter(x => x.ce === "A1" || x.ce === "A2").map(x => ({ ...x, _src: "grammar" }))
    ];
    const medium = [
      ...window.PHRASAL_VERBS.filter(x => x.ce === "B1").map(x => ({ ...x, _src: "phrasal" })),
      ...window.CONNECTORS.filter(x => x.ce === "B1").map(x => ({ ...x, _src: "connectors" })),
      ...window.TECH_VOCAB.filter(x => x.ce === "B1").map(x => ({ ...x, _src: "tech" })),
      ...window.GRAMMAR.filter(x => x.ce === "B1").map(x => ({ ...x, _src: "grammar" })),
      ...window.FALSE_FRIENDS.map(x => ({ ...x, _src: "ff" }))
    ];
    const hard = [
      ...window.CONNECTORS.filter(x => x.ce === "B2").map(x => ({ ...x, _src: "connectors" })),
      ...window.TECH_VOCAB.filter(x => x.ce === "B2").map(x => ({ ...x, _src: "tech" })),
      ...window.PHRASAL_VERBS.filter(x => x.ce === "B2").map(x => ({ ...x, _src: "phrasal" })),
      ...window.GRAMMAR.filter(x => x.ce === "B1").map(x => ({ ...x, _src: "grammar" }))
    ];
    const qs = [];
    const ePick = pick(easy, 5);
    const mPick = pick(medium, 6);
    const hPick = pick(hard, 4);
    ePick.forEach(it => {
      if (it._src === "grammar") qs.push(qGrammar(it));
      else qs.push(qMeaning(it, it._src));
      qs[qs.length - 1].level = "A";
    });
    mPick.forEach(it => {
      if (it._src === "grammar") qs.push(qGrammar(it));
      else if (it._src === "ff") qs.push(qFalseFriendMeaning(it));
      else qs.push(qMeaning(it, it._src));
      qs[qs.length - 1].level = "B1";
    });
    hPick.forEach(it => {
      if (it._src === "grammar") qs.push(qGrammar(it));
      else qs.push(qReverse(it, it._src));
      qs[qs.length - 1].level = "B2";
    });
    return shuffle(qs);
  }

  function placementResult(score, total) {
    const pct = total ? (score / total) * 100 : 0;
    if (pct < 40) return { level: "A2", label: Lang.s("Elementary", "Elemental"), advice: Lang.s("Focus on basic grammar, articles, and everyday vocabulary. Your foundation needs work before B1.", "Concéntrate en la gramática básica, los artículos y el vocabulario cotidiano. Necesitas reforzar las bases antes de B1.") };
    if (pct < 60) return { level: "B1", label: Lang.s("Intermediate", "Intermedio"), advice: Lang.s("You can handle everyday situations. Now strengthen grammar precision and expand idiomatic vocabulary.", "Puedes manejar situaciones cotidianas. Ahora refuerza la precisión gramatical y amplía el vocabulario idiomático.") };
    if (pct < 80) return { level: "B2", label: Lang.s("Upper-Intermediate", "Intermedio alto"), advice: Lang.s("Good level! Work on nuances, phrasal verbs in depth, and professional communication.", "¡Buen nivel! Trabaja los matices, los phrasal verbs a fondo y la comunicación profesional.") };
    return { level: "C1", label: Lang.s("Advanced", "Avanzado"), advice: Lang.s("Excellent! Focus on idioms, advanced grammar, and near-native fluency.", "¡Excelente! Concéntrate en los modismos, la gramática avanzada y la fluidez casi nativa.") };
  }

  // ---------- rendering ----------
  // render a question into session-body; calls back via UI actions
  function render(question, bodyEl, onAnswerReady) {
    bodyEl.innerHTML = "";

    if (question.type === "dialogue-intro") {
      const d = question.dialogue;
      const wrap = document.createElement("div");
      wrap.innerHTML = `
        <div class="q-prompt">📖 ${d.title}</div>
        <div class="q-sub">${d.context}</div>
        <div class="dialogue-box" id="dialogue-box"></div>
        <button class="btn-check" id="btn-start-dialogue" style="margin-top:16px">${Lang.s("Start dialogue", "Empezar el diálogo")}</button>
      `;
      bodyEl.appendChild(wrap);
      const box = wrap.querySelector("#dialogue-box");
      d.lines.forEach(line => {
        const div = document.createElement("div");
        div.className = "dialogue-line";
        div.innerHTML = `
          <span class="dialogue-speaker">${line.speaker}</span>
          <span class="dialogue-text">${line.text}</span>
          <button class="btn-play-line" data-say="${line.text.replace(/"/g, "&quot;")}" title="${Lang.s("Listen", "Escuchar")}">🔊</button>
        `;
        box.appendChild(div);
        attachDialogueTranslate(div, line.text);
      });
      box.querySelectorAll(".btn-play-line").forEach(b => {
        b.addEventListener("click", () => Speech.speak(b.dataset.say));
      });
      attachTranslate(wrap.querySelector(".q-sub"), d.context, { from: "en", to: "es" });
      wrap.querySelector("#btn-start-dialogue").addEventListener("click", () => {
        onAnswerReady({ correct: true, noFeedback: true });
      });
      return;
    }

    if (question.type === "reading-intro") {
      const wrap = document.createElement("div");
      wrap.innerHTML = `
        <div class="q-prompt">📄 ${question.passageTitle}</div>
        <div class="dialogue-box" style="white-space:pre-wrap;font-size:15px;line-height:1.6;max-height:340px;overflow-y:auto">${question.passage}</div>
        <button class="btn-check" id="btn-start-reading" style="margin-top:16px">${Lang.s("I've read it — ask me questions", "Ya lo leí, hazme preguntas")}</button>
      `;
      bodyEl.appendChild(wrap);
      const playBtn = document.createElement("button");
      playBtn.className = "btn-play-line";
      playBtn.style.cssText = "margin-top:10px";
      playBtn.textContent = Lang.s("🔊 Read it aloud", "🔊 Léelo en voz alta");
      playBtn.addEventListener("click", () => Speech.speak(question.passage.replace(/\n+/g, ". ")));
      if (window.Translate && typeof window.Translate.button === "function") {
        const tr = window.Translate.button(question.passage, { from: "en", to: "es" });
        const pbox = wrap.querySelector(".dialogue-box");
        tr._trAnchor = pbox;
        tr.classList.add("btn-tr-lg");
        pbox.insertAdjacentElement("afterend", tr);
      }
      wrap.appendChild(playBtn);
      wrap.querySelector("#btn-start-reading").addEventListener("click", () => {
        onAnswerReady({ correct: true, noFeedback: true });
      });
      return;
    }

    if (question.type === "reading") {
      // passage above, question below
      const pbox = document.createElement("div");
      pbox.className = "dialogue-box";
      pbox.style.cssText = "white-space:pre-wrap;font-size:14px;line-height:1.55;max-height:200px;overflow-y:auto;margin-bottom:16px;opacity:.9";
      pbox.textContent = question.passage;
      bodyEl.appendChild(pbox);
      const playBtn = document.createElement("button");
      playBtn.className = "btn-play-line";
      playBtn.style.cssText = "margin-bottom:12px";
      playBtn.textContent = Lang.s("🔊 Read passage aloud", "🔊 Lee el texto en voz alta");
      playBtn.addEventListener("click", () => Speech.speak(question.passage.replace(/\n+/g, ". ")));
      if (window.Translate && typeof window.Translate.button === "function") {
        const tr = window.Translate.button(question.passage, { from: "en", to: "es" });
        tr._trAnchor = pbox;
        tr.classList.add("btn-tr-lg");
        playBtn.insertAdjacentElement("afterend", tr);
      }
      bodyEl.appendChild(playBtn);
      const p = document.createElement("div");
      p.className = "q-prompt";
      p.textContent = question.prompt;
      attachTranslate(p, question.prompt, { from: "en", to: "es", preserveQuotes: true });
      bodyEl.appendChild(p);
      renderOptions(question, bodyEl, onAnswerReady);
      return;
    }

    if (question.type === "mc") {
      // optional dialogue preview
      if (question.dialogue) {
        const dbox = document.createElement("div");
        dbox.className = "dialogue-box";
        dbox.style.marginBottom = "16px";
        question.dialogue.lines.forEach(line => {
          const div = document.createElement("div");
          div.className = "dialogue-line";
          div.innerHTML = `
            <span class="dialogue-speaker">${line.speaker}</span>
            <span class="dialogue-text">${line.text}</span>
            <button class="btn-play-line" data-say="${line.text.replace(/"/g, "&quot;")}">🔊</button>
          `;
          dbox.appendChild(div);
          attachDialogueTranslate(div, line.text);
        });
        bodyEl.appendChild(dbox);
        dbox.querySelectorAll(".btn-play-line").forEach(b => {
          b.addEventListener("click", () => Speech.speak(b.dataset.say));
        });
      }
      const p = document.createElement("div");
      p.className = "q-prompt";
      p.textContent = question.prompt;
      // prompts are app wording (English) even when they quote a Spanish phrase
      attachTranslate(p, question.prompt, { from: "en", to: "es", preserveQuotes: true });
      bodyEl.appendChild(p);
      if (question.sentence) {
        const sent = document.createElement("div");
        sent.className = "q-sent";
        sent.style.cssText = "font-size:18px;line-height:1.8;margin:16px 0;font-weight:600;white-space:pre-line";
        sent.textContent = question.sentence;
        attachTranslate(sent, question.sentence, { from: "en", to: "es", onlyEnglish: true, blank: question.answer });
        bodyEl.appendChild(sent);
      }
      if (question.sub && !subRevealsAnswer(question)) {
        const s = document.createElement("div");
        s.className = "q-sub";
        s.textContent = question.sub;
        bodyEl.appendChild(s);
      }
      // audio for the statement: listening replay > the question's own speaker >
      // the sentence > the prompt itself (reading what is already on screen can
      // never give the answer away) — and never IPA
      const playSay = spokenText(question);
      if (playSay) {
        const wrap = document.createElement("div");
        wrap.className = "text-center mb-2";
        if (question.listenWord) {
          wrap.innerHTML = `<button class="btn-listen" id="btn-play" title="${Lang.s("Listen again", "Escuchar de nuevo")}">🔊</button>
            <button class="btn-slow" id="btn-slow">${Lang.s("🐢 Slow", "🐢 Lento")}</button>`;
          wrap.querySelector("#btn-play").addEventListener("click", () => Speech.speak(playSay));
          wrap.querySelector("#btn-slow").addEventListener("click", () => Speech.speakSlow(playSay));
        } else {
          wrap.innerHTML = `<button class="btn-listen" style="width:56px;height:56px;font-size:22px" title="${Lang.s("Listen", "Escuchar")}">🔊</button>`;
          wrap.querySelector("button").addEventListener("click", () => Speech.speak(playSay));
        }
        wrap.querySelector(".btn-listen").dataset.say = playSay;
        bodyEl.appendChild(wrap);
      }
      renderOptions(question, bodyEl, onAnswerReady);
      return;
    }

    if (question.type === "fill") {
      const p = document.createElement("div");
      p.className = "q-prompt";
      p.textContent = question.prompt;
      attachTranslate(p, question.prompt, { from: "en", to: "es", preserveQuotes: true });
      bodyEl.appendChild(p);
      const sent = document.createElement("div");
      sent.className = "q-sent";
      sent.style.cssText = "font-size:18px;line-height:1.8;margin:16px 0;font-weight:600;white-space:pre-line";
      sent.textContent = question.keepSentence
        ? question.sentence // the sentence IS the prompt itself (daily words)
        : hideAnswerFromGap(question.sentence, question.answer);
      // noTranslate: a 🌐 here would just print the answer it asks for
      if (!question.noTranslate) {
        attachTranslate(sent, question.sentence, { from: "en", to: "es", onlyEnglish: true, blank: question.answer });
      }
      // Daily words: the word itself is already on screen, so saying it aloud
      // can never give the answer away — tiny 🔊 + 🐢 share its line.
      if (question.keepSentence && question.sentence) {
        sent.style.cssText = "font-size:18px;line-height:1.8;font-weight:600;white-space:pre-line";
        const line = document.createElement("div");
        line.className = "dw-line";
        const audio = document.createElement("div");
        audio.className = "dw-audio";
        audio.innerHTML = `<button class="btn-listen" id="btn-play" title="${Lang.s("Listen", "Escuchar")}">🔊</button>
          <button class="btn-slow" id="btn-slow">${Lang.s("🐢 Slow", "🐢 Lento")}</button>`;
        audio.querySelector("#btn-play").addEventListener("click", () => Speech.speak(question.sentence));
        audio.querySelector("#btn-slow").addEventListener("click", () => Speech.speakSlow(question.sentence));
        audio.querySelector(".btn-listen").dataset.say = question.sentence;
        line.appendChild(sent);
        line.appendChild(audio);
        bodyEl.appendChild(line);
      } else {
        bodyEl.appendChild(sent);
      }
      const input = document.createElement("input");
      input.className = "fill-input";
      input.placeholder = question.placeholder || Lang.s("Type the missing word...", "Escribe la palabra que falta…");
      input.autocomplete = "off";
      input.autocapitalize = "off";
      input.spellcheck = false;
      bodyEl.appendChild(input);
      if (question.hint) {
        const h = document.createElement("div");
        h.className = "q-sub";
        h.style.marginTop = "10px";
        h.textContent = Lang.s("Hint: " + question.hint, "Pista: " + question.hint);
        bodyEl.appendChild(h);
      }
      // Daily words: "I don't know it" — skips without typing junk just to
      // fail. app.js binds it (#btn-dw-skip) and treats it as a wrong answer.
      if (question.dw) {
        const skip = document.createElement("button");
        skip.type = "button";
        skip.id = "btn-dw-skip";
        skip.className = "dw-skip";
        skip.textContent = Lang.s("⏭ Skip word", "⏭ Saltar palabra");
        skip.title = Lang.s("I don't know it: it counts as wrong and shows you the meaning",
                            "No la sé: se anota como fallada y te enseña el significado");
        bodyEl.appendChild(skip);
      }
      setTimeout(() => input.focus(), 100);
      // enable check on typing via callback pattern: app polls value on Check click
      onAnswerReady({
        input,
        getAnswer: () => input.value,
        isAnswered: () => input.value.trim().length > 0,
        check: () => {
          const ok = fillAccepts(question.accept || [question.answer], input.value);
          return { correct: ok, answerText: question.answer };
        }
      });
      return;
    }

    if (question.type === "listen-mc") {
      const p = document.createElement("div");
      p.className = "q-prompt text-center";
      p.textContent = question.prompt;
      attachTranslate(p, question.prompt, { from: "en", to: "es", preserveQuotes: true });
      bodyEl.appendChild(p);
      const wrap = document.createElement("div");
      wrap.className = "listen-btn-wrap";
      wrap.innerHTML = `
        <button class="btn-listen" id="btn-play">🔊</button>
        <button class="btn-slow" id="btn-slow">${Lang.s("🐢 Slow", "🐢 Lento")}</button>
      `;
      bodyEl.appendChild(wrap);
      wrap.querySelector("#btn-play").addEventListener("click", () => Speech.speak(question.text));
      wrap.querySelector("#btn-slow").addEventListener("click", () => Speech.speakSlow(question.text));
      // auto-play once
      setTimeout(() => Speech.speak(question.text), 300);
      renderOptions(question, bodyEl, onAnswerReady);
      return;
    }

    if (question.type === "listen-type") {
      const p = document.createElement("div");
      p.className = "q-prompt text-center";
      p.textContent = question.prompt;
      attachTranslate(p, question.prompt, { from: "en", to: "es", preserveQuotes: true });
      bodyEl.appendChild(p);
      const wrap = document.createElement("div");
      wrap.className = "listen-btn-wrap";
      wrap.innerHTML = `
        <button class="btn-listen" id="btn-play">🔊</button>
        <button class="btn-slow" id="btn-slow">${Lang.s("🐢 Slow", "🐢 Lento")}</button>
      `;
      bodyEl.appendChild(wrap);
      wrap.querySelector("#btn-play").addEventListener("click", () => Speech.speak(question.text));
      wrap.querySelector("#btn-slow").addEventListener("click", () => Speech.speakSlow(question.text));
      setTimeout(() => Speech.speak(question.text), 300);
      const input = document.createElement("input");
      input.className = "fill-input";
      input.placeholder = Lang.s("Type what you hear...", "Escribe lo que oyes…");
      input.autocomplete = "off";
      input.spellcheck = false;
      bodyEl.appendChild(input);
      setTimeout(() => input.focus(), 100);
      onAnswerReady({
        input,
        getAnswer: () => input.value,
        isAnswered: () => input.value.trim().length > 0,
        check: () => {
          const ok = normalize(input.value) === normalize(question.answer);
          return { correct: ok, answerText: question.answer };
        }
      });
      return;
    }

    if (question.type === "match") {
      const p = document.createElement("div");
      p.className = "q-prompt";
      p.textContent = question.prompt;
      attachTranslate(p, question.prompt, { from: "en", to: "es", preserveQuotes: true });
      bodyEl.appendChild(p);
      const grid = document.createElement("div");
      grid.className = "match-grid";
      let selLeft = null, selRight = null, matched = 0;
      const total = question.left.length;
      question.left.forEach(item => {
        const b = document.createElement("button");
        b.className = "match-item";
        b.textContent = item.text;
        b.dataset.side = "left";
        b.dataset.id = item.id;
        grid.appendChild(b);
      });
      question.right.forEach(item => {
        const b = document.createElement("button");
        b.className = "match-item";
        b.textContent = item.text;
        b.dataset.side = "right";
        b.dataset.id = item.id;
        grid.appendChild(b);
      });
      bodyEl.appendChild(grid);
      grid.addEventListener("click", e => {
        const b = e.target.closest(".match-item");
        if (!b || b.classList.contains("matched")) return;
        const side = b.dataset.side;
        if (side === "left") {
          grid.querySelectorAll('[data-side="left"]').forEach(x => x.classList.remove("selected"));
          b.classList.add("selected");
          selLeft = b;
        } else {
          grid.querySelectorAll('[data-side="right"]').forEach(x => x.classList.remove("selected"));
          b.classList.add("selected");
          selRight = b;
        }
        if (selLeft && selRight) {
          if (selLeft.dataset.id === selRight.dataset.id) {
            selLeft.classList.remove("selected");
            selRight.classList.remove("selected");
            selLeft.classList.add("matched");
            selRight.classList.add("matched");
            matched++;
            selLeft = selRight = null;
            if (matched === total) {
              onAnswerReady({ correct: true, answerText: Lang.s("All pairs matched!", "¡Has emparejado todas las parejas!") });
            }
          } else {
            const l = selLeft, r = selRight;
            l.classList.add("shake"); r.classList.add("shake");
            setTimeout(() => {
              l.classList.remove("shake", "selected");
              r.classList.remove("shake", "selected");
            }, 450);
            selLeft = selRight = null;
          }
        }
      });
      // for match, "correct" is handled incrementally; provide no check button logic
      onAnswerReady({ isMatch: true, isAnswered: () => matched === total, check: () => ({ correct: matched === total, answerText: "" }) });
      return;
    }

    if (question.type === "flash") {
      const scene = document.createElement("div");
      scene.className = "flashcard-scene";
      scene.innerHTML = `
        <div class="flashcard" id="flashcard">
          <div class="flashcard-face">
            <div class="flashcard-term">${question.term}</div>
            <button class="btn-listen" style="width:48px;height:48px;font-size:18px;margin-top:8px" id="flash-say">🔊</button>
            <div class="flashcard-hint">${Lang.s("Tap the card to flip", "Toca la tarjeta para girarla")}</div>
          </div>
          <div class="flashcard-face flashcard-back">
            <div class="flashcard-meaning">${question.meaning}</div>
            ${question.example ? `<div class="flashcard-example">“${question.example}”</div>` : ""}
          </div>
        </div>
      `;
      bodyEl.appendChild(scene);
      const card = scene.querySelector("#flashcard");
      scene.querySelector("#flash-say").addEventListener("click", e => {
        e.stopPropagation();
        Speech.speak(question.term);
      });
      card.addEventListener("click", () => card.classList.toggle("flipped"));
      setTimeout(() => Speech.speak(question.term), 200);
      const actions = document.createElement("div");
      actions.className = "flash-actions";
      actions.innerHTML = `
        <button class="btn-dunno" id="flash-no">${Lang.s("❌ Still learning", "❌ Lo estoy aprendiendo")}</button>
        <button class="btn-know" id="flash-yes">${Lang.s("✅ Got it", "✅ ¡Ya lo sé!")}</button>
      `;
      bodyEl.appendChild(actions);
      actions.querySelector("#flash-yes").addEventListener("click", () => {
        onAnswerReady({ correct: true, answerText: question.meaning });
      });
      actions.querySelector("#flash-no").addEventListener("click", () => {
        onAnswerReady({ correct: false, answerText: question.meaning });
      });
      return;
    }

    if (question.type === "interview") {
      const p = document.createElement("div");
      p.className = "q-prompt";
      p.textContent = "🎤 " + question.prompt;
      bodyEl.appendChild(p);
      const es = document.createElement("div");
      es.className = "q-sub";
      es.textContent = question.es || "";
      bodyEl.appendChild(es);
      const btn = document.createElement("button");
      btn.className = "btn-check";
      btn.textContent = Lang.s("Show model answer", "Ver respuesta modelo");
      btn.style.marginTop = "16px";
      bodyEl.appendChild(btn);
      btn.addEventListener("click", () => {
        btn.remove();
        const ans = document.createElement("div");
        ans.className = "card";
        ans.style.marginTop = "12px";
        ans.innerHTML = `
          <div style="font-weight:800;margin-bottom:8px;color:var(--green-dark)">${Lang.s("Model answer", "Respuesta modelo")}</div>
          <p style="line-height:1.6;margin-bottom:12px">${question.answer}</p>
          <div style="font-weight:800;margin-bottom:4px;color:var(--blue-dark)">${Lang.s("💡 Tip", "💡 Consejo")}</div>
          <p style="font-size:14px;color:var(--gray-text)">${question.tips}</p>
        `;
        bodyEl.appendChild(ans);
        Speech.speak(question.answer);
        // mark as reviewed
        onAnswerReady({ correct: true, isInterview: true, answerText: question.answer });
      });
      return;
    }
  }

  return { shuffle, pick, normalize, smartPick, speakLabel, promptNamesOption, givesAnswerAway, subRevealsAnswer, stripHeadword, spokenText, hideAnswerFromGap, SPEAKER_SVG, buildDaily, buildModule, buildReview, buildGrammar, buildFalseFriends, buildIdioms, buildCollocations, buildBusinessEmail, buildReading, buildHRVocab, buildNumbersDates, buildTechStack, buildDailyLife, buildReductions, qReductionPick, buildDailyWords, buildDailyWordsFromIds, qDailyWordReview, dwAccepts, fillAccepts, buildPlacement, buildExam, examResult, placementResult, render, poolFor, qTypeEN, qMeaning, qReverse, qFill, qGrammar, qFalseFriendMeaning, qIdiomMeaning, qCollocation, qEmailPhrase };
})();
