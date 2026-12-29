// Pronunciation game engine — builders + render for sound exercises
window.Pron = (function () {
  const D = () => window.PRON;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function pick(arr, n) { return shuffle(arr).slice(0, n); }

  // word helpers: words can be "string" or {w, ipa}
  function wordText(x) { return typeof x === "string" ? x : (x && x.w) || ""; }
  function wordIpa(x) { return typeof x === "string" ? "" : (x && x.ipa) || ""; }
  function wordsText(arr) { return (arr || []).map(wordText); }
  function wordsJoined(arr, sep) { return wordsText(arr).join(sep || ", "); }

  // ---------- question builders ----------

  // 1. Which vowel map: given a Spanish description, pick the English vowel
  function qVowelMap() {
    const map = D().vowelMap;
    const correct = pick(map, 1)[0];
    const distractors = pick(map.filter(m => m.eng !== correct.eng), 3);
    return {
      type: "mc",
      prompt: Lang.s(`Which English vowel sounds like: “${correct.spanish}”?`,
                     `¿Qué vocal inglesa suena como: “${correct.spanish}”?`),
      // neutral hint: the old one listed the CORRECT vowel's example words and
      // each option shows its own example, so it answered the question
      sub: Lang.s("Each option shows a word that uses that vowel — tap 🔊 to hear it",
                  "Cada opción muestra una palabra con esa vocal — toca 🔊 para escucharla"),
      optionsLang: "en",
      options: shuffle([
        { text: correct.eng + " — " + correct.example.split(",")[0].trim(), correct: true },
        ...distractors.map(d => ({ text: d.eng + " — " + d.example.split(",")[0].trim(), correct: false }))
      ]),
      answerText: correct.eng + " = " + correct.spanish + " · " + correct.example + (correct.warning ? " ⚠ " + Lang.s(correct.warningEn || correct.warning, correct.warning) : ""),
      itemId: "pv-map-" + correct.eng.replace(/\//g, "")
      // no `speak`: playing only the correct vowel's words would reveal it —
      // every option has its own 🔊 instead
    };
  }

  // 2. Sound of a vowel in a word (highlighted)
  function qSoundInWord() {
    const v = pick(D().vowels, 1)[0];
    const wObj = pick(v.words, 1)[0];
    const w = wordText(wObj);
    const allSounds = D().vowels;
    const distractors = pick(allSounds.filter(x => x.id !== v.id), 3);
    // The prompt shows the word, so an option that names it ("father → PALM
    // (father)") or a sub-label with its IPA would answer the question.
    const collide = [v, ...distractors]
      .some(x => String(x.name || "").toLowerCase().indexOf(w.toLowerCase()) !== -1);
    const label = x => collide ? x.ipa : (x.name ? x.ipa + " — " + x.name : x.ipa);
    return {
      type: "mc",
      prompt: Lang.s(`What sound does the vowel make in “${w}”?`,
                     `¿Qué sonido hace la vocal en “${w}”?`),
      sub: Lang.s("The main vowel sound in this word", "El sonido principal de la vocal en esta palabra"),
      optionsLang: "en",
      options: shuffle([
        { text: label(v), correct: true },
        ...distractors.map(d => ({ text: label(d), correct: false }))
      ]),
      answerText: w + " " + wordIpa(wObj) + " = " + v.ipa + " (" + v.name + "). " + Lang.s(v.en || v.es, v.es),
      explanation: Lang.s(v.en || v.es, v.es),
      itemId: "pv-sound-" + w,
      speak: w
    };
  }

  // 3. Minimal pair listening: hear one, pick which word it was
  function qMinimalPairListen() {
    const mp = pick(D().minimalPairs, 1)[0];
    // randomize whether audio plays a or b
    const playA = Math.random() < 0.5;
    const target = playA ? mp.a : mp.b;
    const other = playA ? mp.b : mp.a;
    return {
      type: "mc",
      prompt: Lang.s("Listen and pick the word you hear", "Escucha y elige la palabra que oyes"),
      optionsLang: "en",
      sub: Lang.s("Focus: ", "Enfoque: ") + mp.focus + " · " + Lang.s(mp.en || mp.es, mp.es),
      options: shuffle([
        { text: mp.a, correct: !playA },
        { text: mp.b, correct: playA }
      ]),
      answerText: Lang.s(`You heard: “${target}” (${mp.focus}). ${mp.enTip || mp.tip}`,
                         `Escuchaste: “${target}” (${mp.focus}). ${mp.tip}`),
      itemId: "pv-mp-" + mp.id,
      listenWord: target, // render will speak this
      speak: target
    };
  }

  // 4. Odd one out: which word has a different vowel sound
  function qOddOne() {
    const g = pick(D().oddGroups, 1)[0];
    return {
      type: "mc",
      prompt: Lang.s("Which word has a DIFFERENT vowel sound?",
                     "¿Qué palabra tiene un sonido de vocal DIFERENTE?"),
      optionsLang: "en",
      sub: Lang.s("Focus: ", "Enfoque: ") + g.focus,
      options: shuffle(g.words.map((w, i) => ({ text: w, correct: i === g.odd }))),
      answerText: Lang.s(`${g.words[g.odd]} is different. ${g.explainEn || g.explain}`,
                         `${g.words[g.odd]} es diferente. ${g.explain}`),
      itemId: "pv-odd-" + g.id
    };
  }

  // Some rules carry variant example arrays ("-ed" has one per sound, "oo" has
  // long and short): every variant belongs to the rule, so show them all.
  const RULE_KEYS = ["examples", "examples_long", "examples_short", "examples_cute",
                     "examples_blue", "examples_t", "examples_d", "examples_id",
                     "examples_au", "examples_ow"];
  function ruleExamples(r) {
    const out = [];
    RULE_KEYS.forEach(k => (r[k] || []).forEach(w => out.push(w)));
    return out;
  }

  // 5. Letter rule: how does this letter sound in this context
  function qLetterRule() {
    const r = pick(D().letterRules, 1)[0];
    const ex = ruleExamples(r);
    const distractorRules = pick(D().letterRules.filter(x => x.id !== r.id && (x.examples || x.examples_long)), 3);
    return {
      type: "mc",
      prompt: Lang.s(`How does the letter “${r.letter}” sound ${r.when}?`,
                     `¿Cómo suena la letra “${r.letter}” ${r.when}?`),
      optionsLang: Lang.s("en", "es"),
      sub: Lang.s("Examples: ", "Ejemplos: ") + ex.slice(0, 3).join(", "),
      options: shuffle([
        { text: r.sound + " — " + Lang.s(r.en || r.es, r.es), correct: true },
        ...distractorRules.map(x => ({
          text: x.sound + " — " + Lang.s(x.en || x.es, x.es), correct: false
        }))
      ]),
      answerText: r.letter + " " + r.when + " → " + r.sound + ". " + Lang.s(r.en || r.es, r.es) + (r.trap ? " ⚠ " + Lang.s(r.trapEn || r.trap, r.trap) : ""),
      itemId: "pv-rule-" + r.id,
      speak: ex.join(", ")
    };
  }

  // 6. Spelling from sound: hear a word, pick the correct spelling
  function qSpellingFromSound() {
    const v = pick(D().vowels, 1)[0];
    const correctObj = pick(v.words, 1)[0];
    const correct = wordText(correctObj);
    // make distractors: words with the same length from other sounds
    const allWords = D().vowels.flatMap(x => x.words).map(wordText);
    const distractors = pick(allWords.filter(w => w !== correct && w.length === correct.length), 3);
    if (distractors.length < 3) return qSoundInWord();
    return {
      type: "mc",
      prompt: Lang.s("Listen and pick the correct spelling", "Escucha y elige la ortografía correcta"),
      optionsLang: "en",
      sub: Lang.s(`The word uses the sound ${v.ipa} (${v.name})`,
                  `La palabra usa el sonido ${v.ipa} (${v.name})`),
      options: shuffle([
        { text: correct, correct: true },
        ...distractors.map(d => ({ text: d, correct: false }))
      ]),
      answerText: correct + " " + wordIpa(correctObj) + " — " + Lang.s(v.en || v.es, v.es),
      itemId: "pv-spell-" + correct,
      listenWord: correct,
      speak: correct
    };
  }

  // 7. Which Spanish vowel is closest (reverse of qVowelMap)
  function qSpanishForEnglish() {
    const map = D().vowelMap;
    const correct = pick(map, 1)[0];
    return {
      type: "mc",
      prompt: Lang.s(`The vowel ${correct.eng} is closest to which Spanish sound?`,
                     `¿A qué sonido español se parece más la vocal ${correct.eng}?`),
      optionsLang: "es",
      sub: Lang.s("Example words: ", "Palabras de ejemplo: ") + correct.example.split(",").slice(0, 3).join(", "),
      options: shuffle([
        { text: correct.spanish, correct: true },
        ...pick(map.filter(m => m.eng !== correct.eng), 3).map(m => ({ text: m.spanish, correct: false }))
      ]),
      answerText: correct.eng + " ≈ " + correct.spanish + " · " + correct.example + (correct.warning ? " ⚠ " + Lang.s(correct.warningEn || correct.warning, correct.warning) : ""),
      itemId: "pv-es-" + correct.eng.replace(/\//g, ""),
      speak: correct.example
    };
  }

  // 8. Consonant trap: which is the correct sound
  function qConsonantTrap() {
    const c = pick(D().consonants, 1)[0];
    const distractors = pick(D().consonants.filter(x => x.id !== c.id), 3);
    return {
      type: "mc",
      prompt: Lang.s(`How is the sound ${c.name} pronounced?`,
                     `¿Cómo se pronuncia el sonido ${c.name}?`),
      optionsLang: Lang.s("en", "es"),
      sub: Lang.s("Examples: ", "Ejemplos: ") + wordsJoined(c.words.slice(0, 4)),
      options: shuffle([
        { text: c.ipa + " — " + Lang.s(c.en || c.es, c.es), correct: true },
        ...distractors.map(d => ({ text: d.ipa + " — " + Lang.s(d.en || d.es, d.es), correct: false }))
      ]),
      answerText: c.ipa + " = " + Lang.s(c.en || c.es, c.es) + (c.tip ? " 💡 " + Lang.s(c.enTip || c.tip, c.tip) : ""),
      itemId: "pv-c-" + c.id,
      speak: wordText(c.words[0])
    };
  }

  // 9. Which minimal pair matches the description
  function qMinimalPairMeaning() {
    const mp = pick(D().minimalPairs, 1)[0];
    const others = pick(D().minimalPairs.filter(x => x.id !== mp.id), 3);
    return {
      type: "mc",
      prompt: Lang.s(`Which pair shows: “${mp.focus}”?`, `¿Qué par muestra: “${mp.focus}”?`),
      optionsLang: "en",
      sub: Lang.s(mp.en || mp.es, mp.es),
      options: shuffle([
        { text: mp.a + " / " + mp.b, correct: true },
        ...others.map(o => ({ text: o.a + " / " + o.b, correct: false }))
      ]),
      answerText: mp.a + " / " + mp.b + " — " + Lang.s(mp.enTip || mp.tip, mp.tip),
      itemId: "pv-mpm-" + mp.id,
      speak: mp.a
    };
  }

  // 10. Vowel map explorer — pick the vowel for a given example word
  function qVowelForWord() {
    const v = pick(D().vowels, 1)[0];
    const wObj = pick(v.words, 1)[0];
    const w = wordText(wObj);
    const others = pick(D().vowels.filter(x => x.id !== v.id), 3);
    return {
      type: "mc",
      prompt: Lang.s(`Which vowel sound is in “${w}”?`, `¿Qué sonido de vocal hay en “${w}”?`),
      optionsLang: Lang.s("en", "es"),
      sub: wordIpa(wObj) || undefined,
      options: shuffle([
        { text: v.ipa + " — " + Lang.s((v.en || v.es).split(".")[0], v.es.split(".")[0]), correct: true },
        ...others.map(o => ({ text: o.ipa + " — " + Lang.s((o.en || o.es).split(".")[0], o.es.split(".")[0]), correct: false }))
      ]),
      answerText: w + " " + wordIpa(wObj) + " → " + v.ipa + " (" + v.name + "). " + Lang.s(v.enTip || v.tip, v.tip),
      itemId: "pv-vw-" + w,
      speak: w
    };
  }

  // ---------- module builder ----------
  function buildPronunciation(count) {
    count = count || 10;
    const builders = [
      qVowelMap, qSoundInWord, qMinimalPairListen, qOddOne,
      qLetterRule, qSpellingFromSound, qSpanishForEnglish,
      qConsonantTrap, qMinimalPairMeaning, qVowelForWord
    ];
    const qs = [];
    for (let i = 0; i < count; i++) {
      const b = builders[i % builders.length];
      qs.push(b());
    }
    return qs;
  }

  // ---------- render hook (adds audio for listen-type questions) ----------
  // Wrap Games.render to auto-play listenWord questions
  const origRender = Games.render;
  Games.render = function (question, bodyEl, onAnswerReady) {
    origRender(question, bodyEl, onAnswerReady);
    if (question.listenWord) {
      setTimeout(() => Speech.speak(question.listenWord), 350);
    }
    if (question.speak && question.type === "mc" && !question.listenWord && !Games.givesAnswerAway(question)) {
      // add a small speaker button near the prompt for sound questions
      const promptEl = bodyEl.querySelector(".q-prompt");
      if (promptEl && /vowel|sound|hear|pronounc|letter|sonido|vocal|escuch|letra/i.test(question.prompt)) {
        const btn = document.createElement("button");
        btn.className = "btn-play-line";
        btn.style.marginLeft = "8px";
        btn.textContent = "🔊";
        btn.addEventListener("click", () => {
          const t = question.speak;
          if (t.includes(",")) Speech.speakExamples(t);
          else Speech.speak(t);
        });
        promptEl.appendChild(btn);
      }
    }
  };

  // ---------- reference view data ----------
  // Big card grid: one card per sound, IPA under each word, "+" expands the list
  const VISIBLE_WORDS = 4;

  function soundCardHTML(item, kind) {
    // item is a full vowel or consonant object with words:[{w,ipa}]
    const ipa = item.ipa;
    const label = kind === "vowel" ? Lang.s("Vowel", "Vocal") : Lang.s("Consonant", "Consonante");
    const spanish = Lang.s(item.en || item.es, item.es);
    const warning = item.tip ? Lang.s(item.enTip || item.tip, item.tip) : "";
    const name = item.name || "";
    const words = item.words || [];
    const color = kind === "vowel" ? "var(--green)" : "var(--blue)";
    const visible = words.slice(0, VISIBLE_WORDS);
    const hidden = words.slice(VISIBLE_WORDS);
    const cardId = "sc-" + item.id;
    const allText = words.map(x => wordText(x)).join(", ");
    const wordBtn = (x, extraClass) => {
      const t = wordText(x);
      const ip = wordIpa(x);
      return `<button class="sound-word ${extraClass || ""}" data-say="${t}" title="${t} ${ip}">
        <span class="sw-w">${t}</span>${ip ? `<span class="sw-ipa">${ip}</span>` : ""}
      </button>`;
    };
    return `
      <div class="sound-card" data-ipa="${ipa}" data-kind="${kind}">
        <div class="sound-card-top">
          <button class="sound-ipa-btn" data-say="${wordText(words[0])}" title="${Lang.s("Hear this sound", "Escuchar este sonido")}">
            <span class="sound-ipa" style="color:${color}">${ipa}</span>
            <span class="ipa-play">🔊</span>
          </button>
          <span class="sound-kind">${label}${name ? " · " + name : ""}</span>
        </div>
        <div class="sound-es">${spanish}</div>
        ${warning ? `<div class="sound-warn">💡 ${warning}</div>` : ""}
        <div class="sound-words">
          ${visible.map(x => wordBtn(x)).join("")}
          ${hidden.length ? `<button class="sound-more" data-more="${cardId}">${Lang.s(`+ ${hidden.length} more`, `+ ${hidden.length} más`)}</button>` : ""}
        </div>
        <div class="sound-words hidden" id="${cardId}-hidden">
          ${hidden.map(x => wordBtn(x)).join("")}
        </div>
        <button class="sound-all" data-say="${allText}">${Lang.s("🔊 Play all", "🔊 Reproducir todo")}</button>
      </div>`;
  }

  function soundChartHTML() {
    const v = D().vowels;
    const c = D().consonants;
    const mp = D().minimalPairs;
    const vowelFirst = v.map(x => wordText(x.words[0])).join(", ");
    const consFirst = c.map(x => wordText(x.words[0])).join(", ");
    return `
      <div class="sound-chart" id="sound-chart">
        <div class="sound-filters">
          <button class="sound-filter active" data-cat="all">${Lang.s(`All sounds (${v.length + c.length})`, `Todos los sonidos (${v.length + c.length})`)}</button>
          <button class="sound-filter" data-cat="vowel">${Lang.s(`Vowels (${v.length})`, `Vocales (${v.length})`)}</button>
          <button class="sound-filter" data-cat="consonant">${Lang.s(`Consonants (${c.length})`, `Consonantes (${c.length})`)}</button>
          <button class="sound-filter" data-cat="minimal">${Lang.s(`Minimal pairs (${mp.length})`, `Pares mínimos (${mp.length})`)}</button>
        </div>
        <div class="card" style="padding:12px 14px;margin-bottom:12px">
          <div style="font-weight:800;font-size:13px;margin-bottom:8px">${Lang.s("🎧 Quick listen — one example word per sound, in order", "🎧 Escucha rápida — una palabra de ejemplo por sonido, en orden")}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-play-line" data-say="${vowelFirst}" style="background:var(--green);color:#fff;border-color:var(--green-dark)">${Lang.s(`▶ Hear all ${v.length} vowels`, `▶ Escuchar todas las ${v.length} vocales`)}</button>
            <button class="btn-play-line" data-say="${consFirst}" style="background:var(--blue);color:#fff;border-color:var(--blue-dark)">${Lang.s(`▶ Hear all ${c.length} consonants`, `▶ Escuchar todas las ${c.length} consonantes`)}</button>
          </div>
        </div>
        <div class="sound-grid" id="sound-grid">
          ${v.map(x => soundCardHTML(x, "vowel")).join("")}
          ${c.map(x => soundCardHTML(x, "consonant")).join("")}
        </div>
        <div class="sound-grid hidden" id="sound-minimal-grid">
          ${mp.map(p => `
            <div class="sound-card" style="border-color:var(--orange)">
              <div class="sound-card-top">
                <span class="sound-ipa" style="color:var(--orange);font-size:20px">${p.focus}</span>
              </div>
              <div class="sound-es">${Lang.s(p.en || p.es, p.es)}</div>
              ${p.tip ? `<div class="sound-warn">💡 ${Lang.s(p.enTip || p.tip, p.tip)}</div>` : ""}
              <div class="sound-words">
                <button class="sound-word" data-say="${p.a}"><span class="sw-w">${p.a}</span></button>
                <button class="sound-word" data-say="${p.b}"><span class="sw-w">${p.b}</span></button>
              </div>
              <button class="sound-all" data-say="${p.a}, ${p.b}" style="background:var(--orange);border-color:#cc7700">${Lang.s("🔊 Hear both", "🔊 Escuchar ambos")}</button>
            </div>`).join("")}
        </div>
      </div>`;
  }

  function vowelReferenceHTML() {
    return soundChartHTML();
  }

  return { buildPronunciation, qVowelMap, qSoundInWord, qMinimalPairListen, qOddOne, qLetterRule, qSpellingFromSound, qSpanishForEnglish, qConsonantTrap, qMinimalPairMeaning, qVowelForWord, soundChartHTML, soundCardHTML, vowelReferenceHTML, wordText, wordIpa, shuffle, pick, ruleExamples };
})();
