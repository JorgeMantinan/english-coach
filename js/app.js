// Main app: views, navigation, session runner
(function () {
  const main = document.getElementById("app-main");
  const overlay = document.getElementById("session-overlay");
  const sessionBody = document.getElementById("session-body");
  const sessionFooter = document.getElementById("session-footer");
  const progressFill = document.getElementById("progress-fill");
  const progressTrack = document.getElementById("progress-track");
  const heartsEl = document.getElementById("session-hearts");
  const btnPrev = document.getElementById("btn-prev");

  // buttons that must stay usable while a question is locked (audio + translate)
  const TOOL_CLASSES = ["btn-play-line", "btn-opt-audio", "btn-tr", "btn-listen", "btn-slow"];

  // Long lists show this many rows first; "See more" appends the next page.
  const LIST_PAGE = 60;

  // ---------- nav bar labels (emoji, English, Spanish) ----------
  const NAV_LABELS = {
    home: ["🏠", "Home", "Inicio"],
    lessons: ["📚", "Lessons", "Lecciones"],
    dict: ["📖", "Dict", "Diccionario"],
    practice: ["🎯", "Practice", "Práctica"],
    words: ["📆", "Words", "Palabras"],
    sounds: ["🔊", "Sounds", "Sonidos"],
    exams: ["📝", "Exams", "Exámenes"],
    level: ["📈", "Level", "Nivel"],
    review: ["🔁", "Review", "Repaso"],
    stats: ["📊", "Stats", "Estadísticas"],
    notes: ["🗒️", "Notes", "Notas"]
  };

  // short month labels for the heatmap, following the app language
  // (toLocaleString("en") always printed "Aug", also in Spanish)
  const MONTHS_SHORT = {
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
  };

  function applyNavLabels() {
    document.querySelectorAll(".nav-btn").forEach(b => {
      const d = NAV_LABELS[b.dataset.view];
      if (d) b.textContent = d[0] + " " + Lang.s(d[1], d[2]);
    });
    // session-header labels (static in index.html)
    const rep = document.querySelector("#btn-report .rep-label");
    if (rep) rep.textContent = Lang.s("Report", "Reportar");
    const nt = document.querySelector("#btn-notes .rep-label");
    if (nt) nt.textContent = Lang.s("Notes", "Notas");
    const quit = document.getElementById("btn-close-session");
    if (quit) quit.title = Lang.s("Quit session", "Salir de la sesión");
    const prev = document.getElementById("btn-prev");
    if (prev) {
      prev.title = Lang.s("Previous question", "Pregunta anterior");
      prev.setAttribute("aria-label", prev.title);
    }
    // top-bar titles
    const notesTop = document.getElementById("btn-notes-top");
    if (notesTop) notesTop.title = Lang.s("Notes — your notes", "Notas — tus apuntes");
    const statsTop = document.getElementById("btn-stats-top");
    if (statsTop) statsTop.title = Lang.s("Stats — your progress", "Estadísticas — tu progreso");
    const setTop = document.getElementById("btn-settings-top");
    if (setTop) setTop.title = Lang.s("Settings", "Ajustes");
    const themeTop = document.getElementById("btn-theme");
    if (themeTop) themeTop.title = Lang.s("Toggle dark mode", "Cambiar modo oscuro");
    const streakEl = document.getElementById("streak-display");
    if (streakEl) streakEl.title = Lang.s("Daily streak", "Racha diaria");
    const xpEl = document.querySelector(".header-stats .stat.xp");
    if (xpEl) xpEl.title = Lang.s("Total XP", "XP total");
    // the document language follows the app language (SEO + screen readers)
    document.documentElement.lang = Lang.current();
    updateHeaderProfile();
  }

  // ---------- top-bar profile switcher (ringed icon left of the streak) ----------
  let profileMenu = null;

  function updateHeaderProfile() {
    const btn = document.getElementById("btn-profile-top");
    if (!btn || !window.Profiles) return;
    const d = Profiles.DEFS[Profiles.active()] || Profiles.DEFS.dev;
    btn.textContent = d.icon;
    const es = d.nameEs || d.name;
    btn.title = Lang.s(`Profile: ${d.name} — click to change`, `Perfil: ${es} — pulsa para cambiar`);
  }

  function closeProfileMenu() {
    if (profileMenu) { profileMenu.remove(); profileMenu = null; }
  }

  function openProfileMenu() {
    if (!window.Profiles) return;
    closeProfileMenu();
    const btn = document.getElementById("btn-profile-top");
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menu = document.createElement("div");
    menu.className = "profile-menu";
    menu.style.top = (rect.bottom + 8) + "px";
    menu.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - 210)) + "px";
    const cur = Profiles.active();
    menu.innerHTML = Object.keys(Profiles.DEFS).map(id => {
      const d = Profiles.DEFS[id];
      const on = id === cur;
      const name = Lang.s(d.name, d.nameEs || d.name);
      return `<button type="button" data-profile="${id}" class="${on ? "active" : ""}">
        <span>${d.icon}</span>
        <span>
          <span>${esc(name)}${on ? " ✓" : ""}</span>
          <span class="pm-desc">${esc(Lang.s(d.desc, d.descEs || d.desc))}</span>
        </span>
      </button>`;
    }).join("");
    document.body.appendChild(menu);
    profileMenu = menu;
    menu.querySelectorAll("[data-profile]").forEach(b => {
      b.addEventListener("click", () => {
        Profiles.set(b.dataset.profile);
        closeProfileMenu();
        if (window.Analytics) Analytics.event("profile_set", { profile: b.dataset.profile });
        updateHeaderProfile();
        const active = document.querySelector(".nav-btn.active");
        navigate(active && active.dataset ? active.dataset.view : "home");
      });
    });
  }

  const profileTop = document.getElementById("btn-profile-top");
  if (profileTop) {
    profileTop.addEventListener("click", e => {
      e.stopPropagation();
      if (profileMenu) closeProfileMenu(); else openProfileMenu();
    });
  }
  document.addEventListener("click", e => {
    if (profileMenu && !profileMenu.contains(e.target)) closeProfileMenu();
  });

  // English names for the part-of-speech codes of the daily words deck
  const POS_EN = {
    art: "article", det: "determiner", pron: "pronoun", prep: "preposition",
    conj: "conjunction", n: "noun", v: "verb", adj: "adjective",
    adv: "adverb", num: "number", interj: "interjection"
  };

  // Append-only pagination: rows are never re-rendered, so the scroll
  // position and the already-bound 🔊 buttons stay where the reader left them.
  // opts: { list, listId, shownId, moreId, doneId, pagerId, total, start, render, onAppend }
  function bindPager(opts) {
    const { list, listId, shownId, moreId, doneId, pagerId, total, start, render, onAppend } = opts;
    const pager = pagerId ? document.getElementById(pagerId) : null;
    const more = document.getElementById(moreId);
    const shown = document.getElementById(shownId);
    const done = document.getElementById(doneId);
    let shownCount = list.children.length;
    const sync = () => {
      if (pager) pager.hidden = shownCount >= total;
      if (shown) shown.textContent = shownCount < total
        ? Lang.s(`${shownCount} of ${total} shown`, `${shownCount} de ${total} mostrados`) : "";
      if (done) done.style.display = shownCount >= total ? "" : "none";
      if (more) more.hidden = shownCount >= total;
    };
    if (more) more.onclick = () => {
      const html = render(shownCount);
      const tmp = document.createElement("div");
      tmp.innerHTML = html;
      const frag = document.createDocumentFragment();
      while (tmp.firstChild) frag.appendChild(tmp.firstChild);
      list.appendChild(frag);
      shownCount = list.children.length;
      if (onAppend) onAppend(list);
      sync();
    };
    sync();
  }

  let session = null; // { questions, idx, live, correct, xp, isDaily, answerState, wrongItems, results }

  // ---------- dark mode ----------
  function applyTheme() {
    const dark = localStorage.getItem("englishCoach.theme") === "dark";
    document.body.classList.toggle("dark", dark);
    // also toggle on <html> so its background doesn't stay white when scrolling
    document.documentElement.classList.toggle("dark", dark);
    const btn = document.getElementById("btn-theme");
    if (btn) btn.textContent = dark ? "☀️" : "🌙";
  }
  function toggleTheme() {
    const dark = localStorage.getItem("englishCoach.theme") === "dark";
    localStorage.setItem("englishCoach.theme", dark ? "light" : "dark");
    applyTheme();
  }

  // ---------- phrase of the day ----------
  function phraseOfTheDay() {
    const all = [
      ...window.LISTENING.map(p => ({ en: p.text, es: p.es, type: "listening", speak: p.text })),
      ...window.PHRASAL_VERBS.map(p => ({ en: p.verb + " — " + p.example, es: p.es, type: "phrasal", speak: p.example })),
      ...window.CONNECTORS.map(c => ({ en: c.connector + " — " + c.example, es: c.es, type: "connector", speak: c.example })),
      ...window.IDIOMS.map(i => ({ en: i.idiom + " — " + i.example, es: i.es, type: "idiom", speak: i.example })),
      ...window.COLLOCATIONS.map(c => ({ en: c.first + " " + c.second + " — " + c.example, es: c.es, type: "collocation", speak: c.example }))
    ];
    const day = Math.floor(Date.now() / 86400000);
    return all[day % all.length];
  }

  // ---------- header ----------
  function refreshHeader() {
    const data = Storage.load();
    document.getElementById("streak-count").textContent = data.streak || 0;
    document.getElementById("xp-count").textContent = data.xp || 0;
  }

  // ---------- views ----------
  function viewHome() {
    const done = Storage.dailyLessonDone();
    const potd = phraseOfTheDay();
    const data = Storage.load();
    main.innerHTML = `
      <div class="daily-card" id="daily-card">
        <h2>${done ? Lang.s("🎉 Daily lesson complete!", "🎉 ¡Lección diaria completada!") : Lang.s("Daily Lesson", "Lección diaria")}</h2>
        <p>${done
          ? Lang.s("You already finished today's lesson. Practice more below or review your weak spots.",
                   "Ya terminaste la lección de hoy. Practica más abajo o repasa tus puntos flojos.")
          : Lang.s("A short mixed session: phrasal verbs, connectors, tech vocab, listening & matching.",
                   "Una sesión corta y variada: verbos frasales, conectores, vocabulario técnico, listening y emparejar.")}</p>
        <button class="btn-start">${done ? Lang.s("Practice extra", "Practicar más") : Lang.s("Start lesson", "Empezar lección")}</button>
        ${data.streak > 0 ? `<div style="margin-top:12px;font-weight:700;opacity:.9">🔥 ${Lang.s(`${data.streak}-day streak — keep it up!`, `Racha de ${data.streak} días — ¡sigue así!`)}</div>` : ""}
        ${data.streak > 0 && !Storage.getStudyDates().includes(Storage.today()) && !(Storage.studySecondsByDay()[Storage.today()] > 0)
          ? `<div style="margin-top:8px;font-weight:800;color:var(--gold,#e2a400)">⚠️ ${Lang.s(`Your ${data.streak}-day streak is at risk — a short session today keeps it alive.`, `Tu racha de ${data.streak} días está en peligro — una sesión corta hoy la mantiene viva.`)}</div>`
          : ""}
        ${Storage.studySeconds() > 0 ? `<div style="margin-top:8px;font-weight:700;opacity:.9">⏱ ${Storage.formatStudyTime(Storage.studySeconds())} ${Lang.s("studying", "estudiando")}</div>` : ""}
      </div>
      <div class="card" id="potd-card" style="border-color:var(--gold);cursor:default">
        <div style="font-weight:800;margin-bottom:8px;color:var(--orange)">✨ ${Lang.s("Phrase of the day", "Frase del día")}</div>
        <div style="font-size:17px;font-weight:700;line-height:1.5;margin-bottom:6px" id="potd-en">${potd.en}</div>
        <div style="color:var(--gray-text);margin-bottom:10px" id="potd-es">${potd.es}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <button class="btn-slow" id="potd-listen" style="margin:0">🔊 ${Lang.s("Listen", "Escuchar")}</button>
          <span id="potd-tr-slot"></span>
          <button class="report-btn ghost" id="potd-report" style="margin-left:auto" title="${Lang.s("Report an error in the phrase of the day", "Reportar un error en la frase del día")}">⚠️ ${Lang.s("Report", "Avisar")}</button>
        </div>
      </div>
      <a class="card" href="guia.html" style="display:block;text-decoration:none;margin-top:16px;padding:14px 16px;cursor:pointer">
        <span style="font-weight:800">📚 ${Lang.s("English learning guide", "Guía de aprendizaje de inglés")}</span>
        <span style="color:var(--gray-text);font-size:13.5px"> — ${Lang.s("practical articles in Spanish: vocabulary, interviews, pronunciation and fluency",
                                                                       "artículos prácticos en español: vocabulario, entrevistas, pronunciación y fluidez")}</span>
      </a>
      <div class="section-title">${Lang.s("Quick practice", "Práctica rápida")}</div>
      <div class="practice-grid">
        <button class="practice-option" data-mod="grammar">
          <span class="p-icon">📐</span>
          <span><span class="p-title">Grammar</span><span class="p-desc">${Lang.s("Exercises · tenses, articles, prepositions...", "Ejercicios · tiempos, artículos, preposiciones...")}</span></span>
        </button>
        <button class="practice-option" data-mod="false-friends">
          <span class="p-icon">⚠️</span>
          <span><span class="p-title">False Friends</span><span class="p-desc">${Lang.s("Traps · actually, realize, sensible...", "Trampas · actually, realize, sensible...")}</span></span>
        </button>
        <button class="practice-option" data-mod="reductions">
          <span class="p-icon">🗣️</span>
          <span><span class="p-title">Fast speech</span><span class="p-desc">${Lang.s("Changes · gonna, wanna, lemme, workin'...", "Cambios · gonna, wanna, lemme, workin'...")}</span></span>
        </button>
        <button class="practice-option" data-mod="phrasal">
          <span class="p-icon">🔗</span>
          <span><span class="p-title">Phrasal Verbs</span><span class="p-desc">${Lang.s("Verbs · figure out, wrap up...", "Verbos · figure out, wrap up...")}</span></span>
        </button>
        <button class="practice-option" data-mod="tech">
          <span class="p-icon">💻</span>
          <span><span class="p-title">Tech Vocabulary</span><span class="p-desc">${Lang.s("Terms · deploy, sprint, API...", "Términos · deploy, sprint, API...")}</span></span>
        </button>
        <button class="practice-option" data-mod="tech-stack">
          <span class="p-icon">⚙️</span>
          <span><span class="p-title">Your Stack</span><span class="p-desc">${Lang.s("Terms · Next.js, NestJS, Prisma, Redis, Stripe...", "Términos · Next.js, NestJS, Prisma, Redis, Stripe...")}</span></span>
        </button>
        <button class="practice-option" data-mod="daily-life">
          <span class="p-icon">🏙️</span>
          <span><span class="p-title">Daily Life US</span><span class="p-desc">${Lang.s("Phrases · renting, banking, small talk...", "Frases · alquiler, banca, small talk...")}</span></span>
        </button>
        <button class="practice-option" data-mod="listening">
          <span class="p-icon">🎧</span>
          <span><span class="p-title">Listening</span><span class="p-desc">${Lang.s("Phrases · US workplace English", "Frases · inglés laboral de EE. UU.")}</span></span>
        </button>
        <button class="practice-option" data-mod="meetings">
          <span class="p-icon">🗣️</span>
          <span><span class="p-title">Meeting Dialogues</span><span class="p-desc">${Lang.s("Scenarios · standup, 1:1, retro...", "Escenarios · standup, 1:1, retro...")}</span></span>
        </button>
        <button class="practice-option" data-mod="interview">
          <span class="p-icon">🎤</span>
          <span><span class="p-title">Interview Prep</span><span class="p-desc">${Lang.s("Questions · model answers", "Preguntas · respuestas modelo")}</span></span>
        </button>
        <button class="practice-option" data-mod="idioms">
          <span class="p-icon">💬</span>
          <span><span class="p-title">Idioms</span><span class="p-desc">${Lang.s("Idioms · bite the bullet, hit the nail...", "Modismos · bite the bullet, hit the nail...")}</span></span>
        </button>
        <button class="practice-option" data-mod="collocations">
          <span class="p-icon">🧱</span>
          <span><span class="p-title">Collocations</span><span class="p-desc">${Lang.s("Pairs · make a decision, do homework...", "Combinaciones · make a decision, do homework...")}</span></span>
        </button>
        <button class="practice-option" data-mod="pronunciation">
          <span class="p-icon">🔊</span>
          <span><span class="p-title">Sounds</span><span class="p-desc">${Lang.s("Vowels, consonants, minimal pairs · US pronunciation", "Vocales, consonantes, pares mínimos · pronunciación de EE. UU.")}</span></span>
        </button>
        <button class="practice-option" data-mod="business-email">
          <span class="p-icon">📧</span>
          <span><span class="p-title">Business Email</span><span class="p-desc">${Lang.s("Phrases · professional writing", "Frases · redacción profesional")}</span></span>
        </button>
        <button class="practice-option" data-mod="reading">
          <span class="p-icon">📄</span>
          <span><span class="p-title">Reading</span><span class="p-desc">${Lang.s("Workplace texts · emails, Slack, tickets", "Textos laborales · correos, Slack, tickets")}</span></span>
        </button>
        <button class="practice-option" data-mod="numbers-dates">
          <span class="p-icon">🔢</span>
          <span><span class="p-title">Numbers & Dates</span><span class="p-desc">${Lang.s("Numbers · how Americans say them", "Números · cómo los dicen los estadounidenses")}</span></span>
        </button>
        <button class="practice-option" data-mod="hr-vocab">
          <span class="p-icon">💼</span>
          <span><span class="p-title">HR Vocabulary</span><span class="p-desc">${Lang.s("PTO, 401k, benefits, vesting", "PTO, 401k, prestaciones, antigüedad")}</span></span>
        </button>
        <button class="practice-option" data-mod="flashcards">
          <span class="p-icon">🃏</span>
          <span><span class="p-title">Flashcards</span><span class="p-desc">${Lang.s("All vocabulary · flip & learn", "Todo el vocabulario · gira y aprende")}</span></span>
        </button>
      </div>
    `;
    document.getElementById("daily-card").addEventListener("click", withData(() => {
      startSession(Games.buildDaily(), true);
    }));
    document.getElementById("potd-listen").addEventListener("click", () => {
      Speech.speak(potd.speak || potd.en);
    });
    // 🌐 translate the WHOLE phrase (the ES line only covers the headword)
    if (window.Translate && typeof window.Translate.button === "function") {
      const tr = window.Translate.button(potd.en, { from: "en", to: "es" });
      tr._trAnchor = document.getElementById("potd-en");
      tr.classList.add("btn-tr-lg");
      document.getElementById("potd-tr-slot").appendChild(tr);
    }
    // ⚠️ the daily phrase itself can be wrong: one tap to report it with the text
    const potdReport = document.getElementById("potd-report");
    if (potdReport) potdReport.addEventListener("click", () => {
      const ctx = Reports.capture();
      ctx.prompt = Lang.s("Phrase of the day: ", "Frase del día: ") + potd.en;
      ctx.sentence = potd.es;
      ctx.feedback = "";
      ctx.options = [];
      Reports.open({ ctx });
    });
    main.querySelectorAll(".practice-option").forEach(b => {
      b.addEventListener("click", withData(() => {
        const mod = b.dataset.mod;
        if (mod === "pronunciation") startSession(Pron.buildPronunciation(10), false);
        else if (mod === "reading") startSession(Games.buildModule("reading", 1), false);
        else startSession(Games.buildModule(b.dataset.mod, 10), false);
      }));
    });
  }

  // ---------- honest progress per lesson card ----------
  // Every bar counts only what that lesson really tracks. The old code filled
  // the cards without a pool with `answers anywhere × 1.5`, so Speak and
  // Flashcards showed ~100% after ~67 answers anywhere in the app — even if
  // the learner had never opened them (report from the learner: "veo muy
  // avanzada la barra de Speak cuando no he avanzado tantas").
  function moduleProgress(id, stats) {
    const mastered = k => { const s = stats[k]; return !!s && (s.correct || 0) > (s.wrong || 0); };
    // one item = several recorded questions (a dialogue, a reading text):
    // count it when its questions, as a whole, went better than not.
    // Only the "-qN" keys count: reading and reductions share ids (rd01…),
    // so the bare id would mix two different lessons together.
    const grouped = pool => {
      if (!pool || !pool.length) return null;
      const good = pool.filter(it => {
        let c = 0, w = 0;
        Object.keys(stats).forEach(k => {
          if (k.indexOf(it.id + "-q") === 0) {
            c += stats[k].correct || 0; w += stats[k].wrong || 0;
          }
        });
        return c > 0 && c > w;
      }).length;
      return Math.round((good / pool.length) * 100);
    };
    const ofPool = pool => {
      if (!pool || !pool.length) return null;
      return Math.round((pool.filter(it => mastered(it.id)).length / pool.length) * 100);
    };
    const pools = {
      grammar: window.GRAMMAR, "false-friends": window.FALSE_FRIENDS, idioms: window.IDIOMS,
      collocations: window.COLLOCATIONS, "business-email": window.BUSINESS_EMAIL,
      "hr-vocab": window.HR_VOCAB, "numbers-dates": window.NUMBERS_DATES,
      "tech-stack": window.TECH_STACK, "daily-life": window.DAILY_LIFE,
      phrasal: window.PHRASAL_VERBS, connectors: window.CONNECTORS, tech: window.TECH_VOCAB,
      listening: window.LISTENING, reductions: window.REDUCTIONS, interview: window.INTERVIEW,
      travel: window.TRAVEL, performing: window.PERFORMING
    };
    switch (id) {
      case "meetings": return { pct: grouped(window.MEETINGS) };
      case "reading": return { pct: grouped(window.READING) };
      // flashcards are dealt from these five decks: knowing them IS progress here
      case "flashcards": return { pct: ofPool([
        ...window.PHRASAL_VERBS, ...window.TECH_VOCAB, ...window.CONNECTORS,
        ...window.GRAMMAR, ...window.FALSE_FRIENDS]) };
      case "review": {
        const weak = Object.keys(stats)
          .filter(k => stats[k].wrong > stats[k].correct && stats[k].wrong >= 2).length;
        return {
          pct: ofPool([...window.PHRASAL_VERBS, ...window.TECH_VOCAB,
            ...window.CONNECTORS, ...window.LISTENING]),
          meta: weak ? Lang.s(`${weak} weak spots`, `${weak} puntos flojos`) : null
        };
      }
      case "speak": {
        // one stable key per sentence: how many you've actually said it out loud
        const keys = ((window.SpeechPractice && window.SpeechPractice.PROMPTS) || [])
          .map(p => "speak:" + p.text);
        const said = keys.filter(k => stats[k] && (stats[k].correct + stats[k].wrong) > 0).length;
        return {
          pct: keys.length ? Math.round((keys.filter(mastered).length / keys.length) * 100) : null,
          meta: Lang.s(`${said} of ${keys.length} said`, `${said} de ${keys.length} dichas`)
        };
      }
      case "pronunciation": {
        // its questions are generated on the fly (pv-*): there is no fixed
        // denominator to divide by, so no bar — only what you've mastered
        const done = Object.keys(stats)
          .filter(k => k.indexOf("pv-") === 0 && stats[k].correct > stats[k].wrong).length;
        return { pct: null, meta: done ? Lang.s(`${done} mastered`, `${done} dominados`) : null };
      }
      case "tenses": return { pct: null }; // reference view: nothing to answer
      default: return { pct: pools[id] ? ofPool(pools[id]) : null };
    }
  }

  function viewLessons() {
    const modules = [
      { id: "grammar", icon: "📐", name: "Grammar", count: window.GRAMMAR.length, color: "#58cc02" },
      { id: "tenses", icon: "⏰", name: "Verb tenses", count: Lang.s(`${(window.VERB_TENSES || []).length} tenses`, `${(window.VERB_TENSES || []).length} tiempos`), color: "#58cc02" },
      { id: "pronunciation", icon: "🔊", name: "Sounds", count: Lang.s("20+ sounds", "20+ sonidos"), color: "#1cb0f6" },
      { id: "false-friends", icon: "⚠️", name: "False Friends", count: window.FALSE_FRIENDS.length, color: "#ff4b4b" },
      { id: "reductions", icon: "🗣️", name: "Fast speech", count: window.REDUCTIONS.length, color: "#ce82ff" },
      { id: "phrasal", icon: "🔗", name: "Phrasal Verbs", count: window.PHRASAL_VERBS.length, color: "#58cc02" },
      { id: "connectors", icon: "🧩", name: "Connectors", count: window.CONNECTORS.length, color: "#1cb0f6" },
      { id: "tech", icon: "💻", name: "Tech Vocabulary", count: window.TECH_VOCAB.length, color: "#ce82ff" },
      { id: "tech-stack", icon: "⚙️", name: "Your Stack", count: window.TECH_STACK.length, color: "#1cb0f6" },
      { id: "daily-life", icon: "🏙️", name: "Daily Life US", count: window.DAILY_LIFE.length, color: "#ff9600" },
      { id: "travel", icon: "✈️", name: "Travel", count: window.TRAVEL.length, color: "#1cb0f6" },
      { id: "performing", icon: "🎭", name: "Performing Arts", count: (window.PERFORMING || []).length, color: "#ff6fae" },
      { id: "idioms", icon: "💬", name: "Idioms", count: window.IDIOMS.length, color: "#ffc800" },
      { id: "collocations", icon: "🧱", name: "Collocations", count: window.COLLOCATIONS.length, color: "#ff9600" },
      { id: "business-email", icon: "📧", name: "Business Email", count: window.BUSINESS_EMAIL.length, color: "#1cb0f6" },
      { id: "reading", icon: "📄", name: "Reading", count: window.READING.length, color: "#58cc02" },
      { id: "numbers-dates", icon: "🔢", name: "Numbers & Dates", count: window.NUMBERS_DATES.length, color: "#ff9600" },
      { id: "hr-vocab", icon: "💼", name: "HR Vocabulary", count: window.HR_VOCAB.length, color: "#ce82ff" },
      { id: "listening", icon: "🎧", name: "Listening", count: window.LISTENING.length, color: "#ff9600" },
      { id: "speak", icon: "🎙️", name: "Speak", count: Lang.s(`${SpeechPractice.PROMPTS.length} sentences`, `${SpeechPractice.PROMPTS.length} frases`), color: "#ce82ff" },
      { id: "conversation", icon: "🗣️", name: "Conversation", count: Lang.s(`${(window.CONVERSATIONS || []).length} topics`, `${(window.CONVERSATIONS || []).length} temas`), color: "#1cb0f6" },
      { id: "oral-exam", icon: "🎤", name: "Oral exam", count: Lang.s(`${(window.ORAL_EXAM || []).length} questions · AI`, `${(window.ORAL_EXAM || []).length} preguntas · IA`), color: "#ff4b4b" },
      { id: "meetings", icon: "🗣️", name: "Meeting Dialogues", count: window.MEETINGS.length, color: "#ff4b4b" },
      { id: "interview", icon: "🎤", name: "Interview Prep", count: window.INTERVIEW.length, color: "#ffc800" },
      { id: "flashcards", icon: "🃏", name: "Flashcards", count: "∞", color: "#1cb0f6" },
      { id: "review", icon: "🔁", name: "Weak Spots Review", count: "", color: "#ff4b4b" }
    ];
    const data = Storage.load();
    const stats = data.itemStats || {};
    // one app, four audiences: the active profile hides the cards that
    // do not fit (the original developer view hides nothing)
    const prof = (window.Profiles && Profiles.active()) || "dev";
    const hidden = (window.Profiles && Profiles.hiddenSet(prof)) || new Set();
    const visible = modules.filter(m => !hidden.has(m.id));
    const profDef = (window.Profiles && Profiles.DEFS[prof]) || null;
    const chips = window.Profiles ? `
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:2px 0 8px">
        <span style="font-size:13px;color:var(--gray-text);font-weight:700">${Lang.s("Profile:", "Perfil:")}</span>
        ${Object.keys(Profiles.DEFS).map(id => {
          const d = Profiles.DEFS[id];
          const on = id === prof;
          return `<button type="button" class="profile-chip" data-profile="${id}" style="padding:6px 12px;border-radius:999px;font-size:13px;font-weight:700;cursor:pointer;border:1.5px solid ${on ? "var(--blue,#2563eb)" : "var(--border,#ddd)"};background:${on ? "var(--blue,#2563eb)" : "transparent"};color:${on ? "#fff" : "inherit"}">${d.icon} ${esc(Lang.s(d.name, d.nameEs || d.name))}</button>`;
        }).join("")}
      </div>
      ${profDef ? `<div style="font-size:12.5px;color:var(--gray-text);margin:-2px 0 10px">${esc(Lang.s(profDef.desc, profDef.descEs || profDef.desc))}</div>` : ""}` : "";
    main.innerHTML = `<div class="section-title">${Lang.s("Lessons", "Lecciones")}</div>${chips}<div class="module-grid">
      ${visible.map(m => {
        const prog = moduleProgress(m.id, stats);
        const meta = prog.meta ||
          (m.count ? (typeof m.count === "string" ? m.count : Lang.s(`${m.count} items`, `${m.count} elementos`)) : Lang.s("Adaptive", "Adaptativo"));
        return `
        <div class="module-card" data-mod="${m.id}">
          <span class="module-icon">${m.icon}</span>
          <div class="module-name">${m.name}</div>
          <div class="module-meta">${meta}</div>
          ${prog.pct == null ? "" : `<div class="module-progress-bar"><div class="module-progress-fill" style="width:${prog.pct}%;background:${m.color}"></div></div>`}
        </div>`;
      }).join("")}
    </div>`;
    main.querySelectorAll(".profile-chip").forEach(b => {
      b.addEventListener("click", () => {
        Profiles.set(b.dataset.profile);
        if (window.Analytics) Analytics.event("profile_set", { profile: b.dataset.profile });
        updateHeaderProfile();
        viewLessons();
      });
    });
    main.querySelectorAll(".module-card").forEach(c => {
      c.addEventListener("click", () => {
        const mod = c.dataset.mod;
        if (mod === "speak") viewSpeak(); // not a question bank: its own screen
        else if (mod === "conversation") viewConversation(); // asks out loud, free score
        else if (mod === "oral-exam") viewOralExam(); // AI-graded, passphrase-gated
        else if (mod === "tenses") viewTenses(); // reference view: when to use each tense
        else if (mod === "pronunciation") startSession(Pron.buildPronunciation(12), false);
        else if (mod === "reading") startSession(Games.buildModule("reading", 1), false);
        else startSession(Games.buildModule(mod, mod === "meetings" ? 5 : 12), false);
      });
    });
  }

  // ---------- Verb tenses: WHEN to use each one (programming + meetings) ----------
  // A reference view, not a question bank: every example is playable (🔊/🐢)
  // and translatable (🌐), same tools as the dictionary.
  function viewTenses() {
    const list = window.VERB_TENSES || [];
    const globe = window.Translate ? window.Translate.GLOBE_SVG : "";
    main.innerHTML = `
      <div class="section-title">⏰ ${Lang.s("Verb tenses", "Tiempos verbales")}</div>
      <div class="card" style="padding:14px">
        <div style="font-weight:800;margin-bottom:6px">${Lang.s("When do I use each one?", "¿Cuándo uso cada uno?")}</div>
        <p style="color:var(--gray-text);font-size:14px;line-height:1.6;margin:0">
          ${Lang.s(
            `${list.length} tenses, each with its form, <b>when to use it</b>, the usual trap and 4 examples from <b>programming and meetings</b>. Tap 🔊 to listen, 🐢 for slower and 🌐 to translate.`,
            `${list.length} tiempos, cada uno con su forma, <b>cuándo se usa</b>, la trampa
          típica y 4 ejemplos de <b>programación y reuniones</b>.
          Toca 🔊 para escuchar, 🐢 más despacio y 🌐 para traducir.`)}
        </p>
      </div>
      ${list.map(t => `
        <div class="card tense-card" data-tense="${esc(t.id)}">
          <div class="tense-head">
            <span class="tense-name">${esc(t.name)}</span>
            <span class="tense-form">${esc(t.form)}</span>
          </div>
          <div class="tense-when"><b>${Lang.s("When to use it:", "Cuándo se usa:")}</b> ${esc(t.whenEs)}</div>
          <div class="tense-trap">⚠️ ${esc(t.trapEs)}</div>
          <div class="tense-exs">
            ${(t.examples || []).map(ex => `
              <div class="tense-ex">
                <div class="tense-ex-en">${esc(ex.en)}</div>
                <div class="tense-ex-es">${esc(ex.es)}</div>
                <div class="tense-ex-tools">
                  <button type="button" class="btn-opt-audio" data-say="${esc(ex.en)}" title="Escuchar / Listen">${Games.SPEAKER_SVG}</button>
                  <button type="button" class="btn-slow" data-slow="${esc(ex.en)}" title="Slow">🐢 Slow</button>
                  <button type="button" class="btn-tr" data-tr-text="${esc(ex.en)}" data-tr-anchor-sel=".tense-ex" title="Traducir / Translate">${globe}</button>
                </div>
              </div>`).join("")}
          </div>
        </div>`).join("")}
    `;
    main.querySelectorAll("[data-say]").forEach(b => {
      b.addEventListener("click", () => Speech.speak(b.dataset.say));
    });
    main.querySelectorAll("[data-slow]").forEach(b => {
      b.addEventListener("click", () => Speech.speakSlow(b.dataset.slow));
    });
    bindTranslateButtons(main, { from: "en", to: "es" });
  }

  // ---------- Dictionary (browse everything, like a real dictionary) ----------
  const DICT = [
    { id: "phrasal", name: "Phrasal verbs", icon: "🔗", mod: "phrasal",
      items: () => window.PHRASAL_VERBS,
      head: i => i.verb, sub: i => i.meaning, es: i => i.es, ex: i => i.example },
    { id: "connectors", name: "Connectors", icon: "🧩", mod: "connectors",
      items: () => window.CONNECTORS,
      head: i => i.connector, sub: i => i.function, es: i => i.es, ex: i => i.example },
    { id: "idioms", name: "Idioms", icon: "💬", mod: "idioms",
      items: () => window.IDIOMS,
      head: i => i.idiom, sub: () => "", es: i => i.es, ex: i => i.example },
    { id: "collocations", name: "Collocations", icon: "🧱", mod: "collocations",
      items: () => window.COLLOCATIONS,
      head: i => i.first + " " + i.second, sub: () => "", es: i => i.es, ex: i => i.example },
    { id: "false-friends", name: "False friends", icon: "⚠️", mod: "false-friends",
      items: () => window.FALSE_FRIENDS,
      head: i => i.en, sub: i => "Spanish trap: " + i.commonMistake, es: i => i.es, ex: i => i.example },
    { id: "tech", name: "Tech vocabulary", icon: "💻", mod: "tech",
      items: () => window.TECH_VOCAB,
      head: i => i.term, sub: i => i.category, es: i => i.es, ex: i => i.example },
    { id: "tech-stack", name: "Your stack", icon: "⚙️", mod: "tech-stack",
      items: () => window.TECH_STACK,
      head: i => i.term, sub: i => i.cat, es: i => i.es, ex: i => i.example },
    { id: "hr-vocab", name: "HR vocabulary", icon: "💼", mod: "hr-vocab",
      items: () => window.HR_VOCAB,
      head: i => i.term, sub: i => i.when, es: i => i.es, ex: i => i.example },
    { id: "business-email", name: "Business email", icon: "📧", mod: "business-email",
      items: () => window.BUSINESS_EMAIL,
      head: i => i.phrase, sub: i => i.category + " · " + i.when, es: i => i.es, ex: i => "" },
    { id: "daily-life", name: "Daily life US", icon: "🏙️", mod: "daily-life",
      items: () => window.DAILY_LIFE,
      head: i => i.phrase, sub: i => i.topic + " · " + i.when, es: i => i.es, ex: i => "" },
    { id: "travel", name: "Travel", icon: "✈️", mod: "travel",
      items: () => window.TRAVEL,
      head: i => i.term, sub: i => i.category, es: i => i.es, ex: i => i.example },
    { id: "reductions", name: "Fast speech", icon: "🗣️", mod: "reductions",
      items: () => window.REDUCTIONS,
      head: i => i.formal, sub: i => Lang.s("in fast speech: ", "en habla rápida: ") + i.informal, es: i => i.es, ex: i => i.example }
  ];

  let dictCat = "phrasal";
  let dictQuery = "";

  function dictEntryHTML(cat, it) {
    const head = cat.head(it) || "";
    const sub = cat.sub(it) || "";
    const es = cat.es(it) || "";
    const ex = cat.ex(it) || "";
    const globe = window.Translate ? window.Translate.GLOBE_SVG : "";
    const showEx = ex && Games.normalize(ex) !== Games.normalize(head);
    return `
      <div class="dict-entry">
        <div class="dict-top">
          <span class="dict-head">${esc(head)}</span>
          ${it.ce ? `<span class="dict-ce">${esc(it.ce)}</span>` : ""}
          <span class="dict-tools">
            <button type="button" class="btn-opt-audio" data-say="${esc(head)}" title="Escuchar / Listen">${Games.SPEAKER_SVG}</button>
            <button type="button" class="btn-tr" data-tr-text="${esc(head)}" data-tr-dir="auto" data-tr-anchor=".dict-entry" title="Traducir / Translate">${globe}</button>
          </span>
        </div>
        ${sub ? `<div class="dict-sub">${esc(sub)}</div>` : ""}
        <div class="dict-es">${esc(es)}</div>
        ${showEx ? `<div class="dict-ex">
            <span class="dict-ex-text">“${esc(ex)}”</span>
            <span class="dict-tools">
              <button type="button" class="btn-opt-audio" data-say="${esc(ex)}" title="Escuchar / Listen">${Games.SPEAKER_SVG}</button>
              <button type="button" class="btn-tr" data-tr-text="${esc(ex)}" title="Traducir / Translate">${globe}</button>
            </span>
          </div>` : ""}
      </div>`;
  }

  function renderDictList(cat) {
    const listEl = document.getElementById("dict-list");
    if (!listEl) return;
    const q = dictQuery.trim().toLowerCase();
    const items = cat.items().filter(it => {
      if (!q) return true;
      return [cat.head(it), cat.sub(it), cat.es(it), cat.ex(it)]
        .join(" ").toLowerCase().includes(q);
    });
    if (items.length === 0) {
      listEl.innerHTML = `<div class="card text-center" style="color:var(--gray-text)">Nothing matches “${esc(dictQuery)}”.</div>`;
      return;
    }
    listEl.innerHTML = `<div class="dict-list">${items.map(it => dictEntryHTML(cat, it)).join("")}</div>
      <p class="dict-count">${items.length} of ${cat.items().length} entries</p>`;
    listEl.querySelectorAll("[data-say]").forEach(b => {
      b.addEventListener("click", () => Speech.speak(b.dataset.say));
    });
    bindTranslateButtons(listEl, { from: "en", to: "es" });
  }

  function viewDict() {
    const cat = DICT.find(c => c.id === dictCat) || DICT[0];
    main.innerHTML = `
      <div class="section-title">📖 ${Lang.s("Dictionary", "Diccionario")}</div>
      <div class="card" style="padding:14px">
        <div class="dict-filters">
          ${DICT.map(c => `<button class="sound-filter ${c.id === dictCat ? "active" : ""}" data-cat="${c.id}">${c.icon} ${c.name} <b>${c.items().length}</b></button>`).join("")}
        </div>
        <input class="dict-search" id="dict-search" type="search" autocomplete="off"
          placeholder="Search in ${esc(cat.name.toLowerCase())} — word, meaning, Spanish…" value="${esc(dictQuery)}">
      </div>
      <div id="dict-list"></div>
      <div class="card text-center" style="padding:14px">
        <button class="btn-check" id="dict-practice" style="background:var(--blue);max-width:340px;margin:0 auto">🎯 Practice ${esc(cat.name.toLowerCase())}</button>
      </div>
    `;
    renderDictList(cat);

    main.querySelectorAll(".dict-filters .sound-filter").forEach(b => {
      b.addEventListener("click", () => {
        dictCat = b.dataset.cat;
        dictQuery = "";
        viewDict();
      });
    });
    const search = document.getElementById("dict-search");
    search.addEventListener("input", e => {
      dictQuery = e.target.value;
      renderDictList(cat);
    });
    document.getElementById("dict-practice").addEventListener("click", () => {
      startSession(Games.buildModule(cat.mod, 10), false);
    });
  }

  function viewPractice() {
    const options = [
      { id: "mixed", icon: "🎲", title: "Mixed Practice", desc: Lang.s("Random questions from all modules", "Preguntas al azar de todos los módulos") },
      { id: "grammar", icon: "📐", title: "Grammar only", desc: Lang.s("10 exercises on tenses, articles, prepositions", "10 ejercicios sobre tiempos, artículos y preposiciones") },
      { id: "pronunciation", icon: "🔊", title: "Sounds / Pronunciation", desc: Lang.s("10 exercises: vowels, consonants, minimal pairs", "10 ejercicios: vocales, consonantes, pares mínimos") },
      { id: "false-friends", icon: "⚠️", title: "False Friends only", desc: Lang.s("10 traps that trick Spanish speakers", "10 trampas que engañan a los hispanohablantes") },
      { id: "reductions", icon: "🗣️", title: "Fast speech", desc: Lang.s("gonna, wanna, lemme, workin' — how Americans really talk", "gonna, wanna, lemme, workin' — así hablan de verdad los estadounidenses") },
      { id: "phrasal", icon: "🔗", title: "Phrasal Verbs only", desc: Lang.s("10 questions", "10 preguntas") },
      { id: "connectors", icon: "🧩", title: "Connectors only", desc: Lang.s("10 questions", "10 preguntas") },
      { id: "tech", icon: "💻", title: "Tech Vocabulary only", desc: Lang.s("10 questions", "10 preguntas") },
      { id: "tech-stack", icon: "⚙️", title: "Your Stack only", desc: Lang.s("Next.js, NestJS, Prisma, Redis, Stripe", "Next.js, NestJS, Prisma, Redis, Stripe") },
      { id: "daily-life", icon: "🏙️", title: "Daily Life US only", desc: Lang.s("Renting, banking, small talk, errands", "Alquiler, banca, small talk, mandados") },
      { id: "idioms", icon: "💬", title: "Idioms only", desc: Lang.s("10 idioms with meanings", "10 modismos con sus significados") },
      { id: "collocations", icon: "🧱", title: "Collocations only", desc: Lang.s("10 word partnerships", "10 combinaciones de palabras") },
      { id: "business-email", icon: "📧", title: "Business Email only", desc: Lang.s("10 professional phrases", "10 frases profesionales") },
      { id: "reading", icon: "📄", title: "Reading comprehension", desc: Lang.s("Workplace texts: emails, Slack, tickets", "Textos laborales: correos, Slack, tickets") },
      { id: "numbers-dates", icon: "🔢", title: "Numbers & Dates", desc: Lang.s("How Americans say them out loud", "Cómo los dicen en voz alta los estadounidenses") },
      { id: "hr-vocab", icon: "💼", title: "HR Vocabulary", desc: Lang.s("PTO, 401k, benefits, vesting", "PTO, 401k, prestaciones, antigüedad") },
      { id: "listening", icon: "🎧", title: "Listening only", desc: Lang.s("10 phrases with audio", "10 frases con audio") },
      { id: "flashcards", icon: "🃏", title: "Flashcards", desc: Lang.s("Flip through vocabulary", "Repasa el vocabulario") }
    ];
    main.innerHTML = `<div class="section-title">${Lang.s("Practice", "Práctica")}</div><div class="practice-grid">
      ${options.map(o => `
        <button class="practice-option" data-mod="${o.id}">
          <span class="p-icon">${o.icon}</span>
          <span><span class="p-title">${o.title}</span><span class="p-desc">${o.desc}</span></span>
        </button>`).join("")}
    </div>`;
    main.querySelectorAll(".practice-option").forEach(b => {
      b.addEventListener("click", () => {
        const mod = b.dataset.mod;
        if (mod === "pronunciation") {
          startSession(Pron.buildPronunciation(10), false);
        } else if (mod === "reading") {
          startSession(Games.buildModule("reading", 1), false);
        } else if (mod === "mixed") {
          const qs = [
            ...Games.buildModule("phrasal", 3),
            ...Games.buildModule("connectors", 3),
            ...Games.buildModule("tech", 3),
            ...Games.buildModule("listening", 3)
          ];
          startSession(Games.shuffle(qs).slice(0, 12), false);
        } else {
          startSession(Games.buildModule(mod, 10), false);
        }
      });
    });
  }

  function viewLevel() {
    const lastResult = localStorage.getItem("englishCoach.lastPlacement");
    const parsed = lastResult ? JSON.parse(lastResult) : null;
    main.innerHTML = `
      <div class="section-title">${Lang.s("Level Test", "Test de nivel")}</div>
      <div class="card" style="text-align:center;padding:32px">
        <div style="font-size:48px;margin-bottom:12px">📈</div>
        <div style="font-weight:800;font-size:20px;margin-bottom:8px">${Lang.s("Estimate your CEFR level", "Estima tu nivel MCER")}</div>
        <p style="color:var(--gray-text);margin-bottom:20px;line-height:1.6">
          ${Lang.s(
            `15 questions mixing easy → hard, covering grammar, vocabulary and false friends.
          Get your estimated level (A2 / B1 / B2 / C1) with a study plan.`,
            `15 preguntas de fácil a difícil, con gramática, vocabulario y falsos amigos.
          Descubre tu nivel estimado (A2 / B1 / B2 / C1) con un plan de estudio.`)}
        </p>
        ${parsed ? `
          <div style="background:var(--gray-bg);border-radius:12px;padding:16px;margin-bottom:20px">
            <div style="font-size:32px;font-weight:800;color:var(--green)">${parsed.level}</div>
            <div style="font-weight:700;margin:4px 0">${parsed.label}</div>
            <div style="font-size:13px;color:var(--gray-text)">${Lang.s(`Last test: ${parsed.score}/${parsed.total}`, `Último test: ${parsed.score}/${parsed.total}`)} · ${parsed.date}</div>
          </div>
          <p style="font-size:14px;color:var(--gray-text);margin-bottom:20px">${parsed.advice}</p>
        ` : ""}
        <button class="btn-start" id="btn-placement" style="background:var(--green);color:#fff">
          ${parsed ? Lang.s("Retake test", "Repetir test") : Lang.s("Start level test", "Empezar test de nivel")}
        </button>
      </div>
      <div class="card">
        <div style="font-weight:800;margin-bottom:12px">💡 ${Lang.s("How this works", "Cómo funciona")}</div>
        <ul style="padding-left:20px;line-height:1.8;color:var(--gray-text);font-size:14px">
          <li>${Lang.s("<b>A2 (Elementary):</b> you understand basic phrases but struggle with grammar structure.", "<b>A2 (Elementary):</b> entiendes frases básicas pero te cuesta la estructura gramatical.")}</li>
          <li>${Lang.s("<b>B1 (Intermediate):</b> you can handle everyday conversations but make frequent errors.", "<b>B1 (Intermediate):</b> te manejas en conversaciones cotidianas pero cometes errores frecuentes.")}</li>
          <li>${Lang.s("<b>B2 (Upper-Intermediate):</b> you interact fluently with some mistakes in complex topics.", "<b>B2 (Upper-Intermediate):</b> interactúas con fluidez, con algunos errores en temas complejos.")}</li>
          <li>${Lang.s("<b>C1 (Advanced):</b> you use English flexibly for professional and social purposes.", "<b>C1 (Advanced):</b> usas el inglés con flexibilidad para fines profesionales y sociales.")}</li>
        </ul>
      </div>
    `;
    document.getElementById("btn-placement").addEventListener("click", () => {
      startSession(Games.buildPlacement(), false, { isPlacement: true });
    });
  }

  function viewReview(filter) {
    filter = filter || "weak";
    const stats = Storage.load().itemStats || {};
    // master lookup of every item by id
    const catalog = {};
    const addAll = (arr, keyFn) => arr.forEach(it => {
      const id = it.id;
      catalog[id] = {
        id,
        label: keyFn(it),
        meaning: it.meaning || it.es || it.connector || it.en || "",
        example: it.example || ""
      };
    });
    addAll(window.PHRASAL_VERBS, it => it.verb);
    addAll(window.TECH_VOCAB, it => it.term);
    addAll(window.CONNECTORS, it => it.connector);
    addAll(window.GRAMMAR, it => it.answer || it.sentence || it.id);
    addAll(window.FALSE_FRIENDS, it => it.en);
    addAll(window.IDIOMS, it => it.idiom);
    addAll(window.COLLOCATIONS, it => it.first + " " + it.second);
    addAll(window.BUSINESS_EMAIL, it => it.phrase);
    addAll(window.LISTENING, it => it.text);
    addAll(window.REDUCTIONS, it => it.formal);
    addAll(window.INTERVIEW, it => it.question);
    window.MEETINGS.forEach(d => d.quiz.forEach((_, i) => {
      catalog[d.id + "-q" + i] = { id: d.id + "-q" + i, label: d.title + " (Q" + (i + 1) + ")", meaning: "", example: "" };
    }));

    // classify practiced items
    const practiced = Object.entries(stats).map(([id, s]) => {
      const info = catalog[id] || { id, label: id, meaning: "", example: "" };
      const acc = (s.correct + s.wrong) ? Math.round((s.correct / (s.correct + s.wrong)) * 100) : 0;
      return { ...info, correct: s.correct, wrong: s.wrong, acc, interval: s.interval || 1 };
    }).filter(x => catalog[x.id]); // only items we recognize

    const weak = practiced.filter(x => x.wrong > x.correct || (x.wrong >= 2 && x.acc < 60));
    const mastered = practiced.filter(x => x.correct > x.wrong && x.acc >= 70 && x.correct >= 2);
    const seenOnce = practiced.filter(x => !weak.includes(x) && !mastered.includes(x));

    const list = filter === "weak" ? weak : filter === "mastered" ? mastered : practiced;
    const titleMap = {
      weak: Lang.s("❌ Weak spots", "❌ Puntos flojos"),
      mastered: Lang.s("✅ Mastered", "✅ Dominado"),
      all: Lang.s("📋 All practiced", "📋 Todo lo practicado")
    };
    const descMap = {
      weak: Lang.s("Items you've gotten wrong more than right. Re-practice these first.",
                   "Elementos que has fallado más veces que acertado. Practícalos primero."),
      mastered: Lang.s("Items you've aced (70%+ accuracy, 2+ correct). Re-test yourself to keep them fresh.",
                       "Elementos que dominas (70%+ de aciertos, 2+ correctos). Reprobarte los mantiene frescos."),
      all: Lang.s("Everything you've practiced, sorted by weakest first.",
                  "Todo lo que has practicado, ordenado por lo más débil primero.")
    };

    const totalCount = practiced.length;
    if (totalCount === 0) {
      main.innerHTML = `
        <div class="section-title">${Lang.s("Review", "Repaso")}</div>
        <div class="card text-center" style="padding:40px">
          <div style="font-size:48px;margin-bottom:12px">✨</div>
          <div style="font-weight:800;font-size:18px;margin-bottom:8px">${Lang.s("Nothing to review yet", "Nada que repasar todavía")}</div>
          <p style="color:var(--gray-text)">${Lang.s("Complete a few lessons and everything you practice will appear here — split into weak spots and mastered items you can re-test.",
                                                     "Completa unas lecciones y todo lo que practiques aparecerá aquí — separado en puntos flojos y elementos dominados que puedes volver a evaluar.")}</p>
        </div>`;
      return;
    }

    const sortedList = list.slice().sort((a, b) => a.acc - b.acc);
    main.innerHTML = `
      <div class="section-title">${Lang.s("Review", "Repaso")}</div>
      <div class="practice-grid" style="margin-bottom:16px">
        <button class="practice-option review-tab ${filter === "weak" ? "active-tab" : ""}" data-filter="weak">
          <span class="p-icon">❌</span>
          <span><span class="p-title">${Lang.s("Weak spots", "Puntos flojos")}</span><span class="p-desc">${Lang.s(`${weak.length} items to fix`, `${weak.length} elementos por corregir`)}</span></span>
        </button>
        <button class="practice-option review-tab ${filter === "mastered" ? "active-tab" : ""}" data-filter="mastered">
          <span class="p-icon">✅</span>
          <span><span class="p-title">${Lang.s("Mastered", "Dominado")}</span><span class="p-desc">${Lang.s(`${mastered.length} items you know`, `${mastered.length} elementos que sabes`)}</span></span>
        </button>
        <button class="practice-option review-tab ${filter === "all" ? "active-tab" : ""}" data-filter="all">
          <span class="p-icon">📋</span>
          <span><span class="p-title">${Lang.s("All practiced", "Todo lo practicado")}</span><span class="p-desc">${Lang.s(`${totalCount} total items`, `${totalCount} elementos en total`)}</span></span>
        </button>
      </div>
      <div class="card">
        <div style="font-weight:800;margin-bottom:4px">${titleMap[filter]}</div>
        <p style="color:var(--gray-text);font-size:14px;margin-bottom:12px">${descMap[filter]}</p>
        ${sortedList.length === 0 ? `<p style="color:var(--gray-text);padding:20px 0;text-align:center">${Lang.s(
          `Nothing here yet — ${filter === "weak" ? "great job, no weak spots!" : "practice more to build this list."}`,
          `Nada por aquí todavía — ${filter === "weak" ? "¡buen trabajo, sin puntos flojos!" : "practica más para llenar esta lista."}`)}</p>` : `
        <ul class="weak-list cols-3" style="max-height:400px;overflow-y:auto">
          ${sortedList.slice(0, 60).map(it => `
            <li>
              <span>
                <b>${it.label}</b>${it.meaning ? ` — ${it.meaning}` : ""}
                ${it.example ? `<br><span style="font-size:12px;color:var(--gray-text)">“${it.example}”</span>` : ""}
              </span>
              <span style="text-align:right;white-space:nowrap">
                <span class="${it.acc >= 70 ? "" : "weak-count"}" style="${it.acc >= 70 ? "color:var(--green-dark);font-weight:800" : ""}">${it.correct}✓ ${it.wrong}✗</span><br>
                <span style="font-size:12px;color:var(--gray-text)">${it.acc}% · every ${it.interval}d</span>
              </span>
            </li>`).join("")}
        </ul>`}
        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">
          ${weak.length > 0 ? `<button class="btn-start" id="btn-practice-weak" style="background:var(--red);color:#fff;flex:1;min-width:140px">${Lang.s(`Practice ${weak.length} weak`, `Practicar ${weak.length} flojos`)}</button>` : ""}
          ${mastered.length > 0 ? `<button class="btn-start" id="btn-practice-mastered" style="background:var(--green);color:#fff;flex:1;min-width:140px">${Lang.s(`Re-test ${mastered.length} mastered`, `Reevaluar ${mastered.length} dominados`)}</button>` : ""}
          ${filter === "all" && practiced.length > 0 ? `<button class="btn-start" id="btn-practice-all" style="background:var(--blue);color:#fff;flex:1;min-width:140px">${Lang.s("Practice all", "Practicar todo")}</button>` : ""}
        </div>
      </div>`;

    main.querySelectorAll(".review-tab").forEach(b => {
      b.addEventListener("click", () => viewReview(b.dataset.filter));
    });
    const btnWeak = document.getElementById("btn-practice-weak");
    if (btnWeak) btnWeak.addEventListener("click", () => startSession(Games.buildReview(15), false));
    const btnM = document.getElementById("btn-practice-mastered");
    if (btnM) btnM.addEventListener("click", () => {
      // re-test mastered: build questions from mastered item ids
      const qs = buildPracticeFromIds(mastered.map(x => x.id));
      if (qs.length) startSession(qs, false);
      else Dialog.alert({
        title: Lang.s("Not enough mastered items yet", "Aún no hay suficientes elementos dominados"),
        message: Lang.s("Answer a few more questions — mastered items show up here once you have them.",
                        "Responde unas preguntas más — los elementos dominados aparecerán aquí cuando los tengas.")
      });
    });
    const btnAll = document.getElementById("btn-practice-all");
    if (btnAll) btnAll.addEventListener("click", () => {
      const qs = buildPracticeFromIds(Games.shuffle(practiced.map(x => x.id)).slice(0, 15));
      if (qs.length) startSession(qs, false);
    });
  }

  // build questions for a specific set of item ids
  function buildPracticeFromIds(ids) {
    const qs = [];
    const pools = {
      phrasal: window.PHRASAL_VERBS, tech: window.TECH_VOCAB, connectors: window.CONNECTORS,
      grammar: window.GRAMMAR, ff: window.FALSE_FRIENDS, idioms: window.IDIOMS,
      collocations: window.COLLOCATIONS, email: window.BUSINESS_EMAIL, listening: window.LISTENING,
      reductions: window.REDUCTIONS
    };
    ids.slice(0, 15).forEach(id => {
      // find which pool it's in
      for (const [key, pool] of Object.entries(pools)) {
        const item = pool.find(x => x.id === id);
        if (!item) continue;
        if (key === "grammar") qs.push(Games.qGrammar(item));
        else if (key === "ff") qs.push(Games.qFalseFriendMeaning(item));
        else if (key === "idioms") qs.push(Games.qIdiomMeaning(item));
        else if (key === "collocations") qs.push(Games.qCollocation(item));
        else if (key === "email") qs.push(Games.qEmailPhrase(item));
        else if (key === "reductions") qs.push(Games.qReductionPick(item));
        else if (key === "listening") qs.push(Games.qListening ? Games.qListening(item) : Games.qMeaning(item, "listening"));
        else qs.push(Games.qMeaning(item, key));
        break;
      }
    });
    return qs;
  }

  function viewSounds() {
    main.innerHTML = `
      <div class="section-title">🔊 ${Lang.s("Sounds & Pronunciation", "Sonidos y pronunciación")}</div>
      <div class="daily-card" id="sounds-daily" style="background:linear-gradient(135deg,#1cb0f6,#1899d6);cursor:pointer">
        <h2>${Lang.s("Ear Training", "Entrenamiento auditivo")}</h2>
        <p>${Lang.s("10 exercises: minimal pairs, vowel sounds, letter rules, odd-one-out. Hear the difference.",
                    "10 ejercicios: pares mínimos, sonidos vocálicos, reglas de letras, el que sobra. Escucha la diferencia.")}</p>
        <button class="btn-start">${Lang.s("Start training", "Empezar entrenamiento")}</button>
      </div>

      ${Pron.soundChartHTML()}

      <div class="card" style="margin-top:16px">
        <div style="font-weight:800;margin-bottom:8px">🎯 ${Lang.s("The 3 hardest for Spanish speakers", "Los 3 más difíciles para los hispanohablantes")}</div>
        <ol style="padding-left:20px;line-height:2;font-size:14px">
          <li>${Lang.s(`<b>/ʌ/ (but, cup, sun)</b> — sounds like the 'a' in casa, NOT like 'u'. Practice: <i>but, cut, gut, hut, nut</i>.`,
                       `<b>/ʌ/ (but, cup, sun)</b> — suena a 'a' de casa, NO a 'u'. Practica: <i>but, cut, gut, hut, nut</i>.`)}</li>
          <li>${Lang.s(`<b>/æ/ (cat, bad, man)</b> — the most American 'a'. Mouth VERY open. Practice: <i>cat, bat, hat, mat, sat</i>.`,
                       `<b>/æ/ (cat, bad, man)</b> — la 'a' más americana. Boca MUY abierta. Practica: <i>cat, bat, hat, mat, sat</i>.`)}</li>
          <li>${Lang.s(`<b>/ɪ/ vs /iː/ (ship vs sheep)</b> — short/relaxed vs long/tense. Practice pairs: <i>ship/sheep, live/leave, bit/beat</i>.`,
                       `<b>/ɪ/ vs /iː/ (ship vs sheep)</b> — corta/relajada vs larga/tensa. Practica pares: <i>ship/sheep, live/leave, bit/beat</i>.`)}</li>
        </ol>
      </div>

      <div class="card" style="margin-top:16px">
        <div style="font-weight:800;margin-bottom:8px">📖 ${Lang.s("Letter rules (same letter, different sound)", "Reglas de letras (misma letra, distinto sonido)")}</div>
        <p style="color:var(--gray-text);font-size:14px;margin-bottom:12px">${Lang.s("Position rules: the same letter sounds different depending on where it is. Tap 🔊 to hear every example.",
                                                                                     "Reglas de posición: la misma letra suena distinto según dónde esté. Toca 🔊 para oír cada ejemplo.")}</p>
        <ul class="weak-list cols-3">
          ${(window.PRON.letterRules || []).map(r => {
            const ex = (window.Pron && window.Pron.ruleExamples) ? window.Pron.ruleExamples(r) : ["example"];
            return `
            <li style="flex-direction:column;align-items:flex-start;gap:4px">
              <span><b>${r.letter}</b> ${r.when} → <b>${r.sound}</b> · ${Lang.s(r.en || r.es, r.es)}</span>
              <span style="font-size:13px;color:var(--gray-text)">${Lang.s("Examples:", "Ejemplos:")} ${ex.slice(0, 4).join(", ")}
                <button class="btn-play-line" data-say="${ex.join(", ")}" style="margin-left:6px">🔊 ${Lang.s("all", "todos")}</button>
              </span>
              ${r.trap ? `<span style="font-size:12px;color:var(--red)">⚠️ ${Lang.s(r.trapEn || r.trap, r.trap)}</span>` : ""}
            </li>`;
          }).join("")}
        </ul>
      </div>
    `;
    document.getElementById("sounds-daily").addEventListener("click", () => {
      startSession(Pron.buildPronunciation(10), false);
    });

    // sound chart category filters
    const grid = document.getElementById("sound-grid");
    const minGrid = document.getElementById("sound-minimal-grid");
    main.querySelectorAll(".sound-filter").forEach(btn => {
      btn.addEventListener("click", () => {
        main.querySelectorAll(".sound-filter").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const cat = btn.dataset.cat;
        if (cat === "minimal") {
          grid.classList.add("hidden");
          minGrid.classList.remove("hidden");
        } else {
          minGrid.classList.add("hidden");
          grid.classList.remove("hidden");
          grid.querySelectorAll(".sound-card").forEach(card => {
            const kind = card.dataset.kind || "";
            if (cat === "all") card.style.display = "";
            else card.style.display = (kind === cat) ? "" : "none";
          });
        }
      });
    });

    // "+" expanders for hidden words
    main.querySelectorAll("[data-more]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.more + "-hidden";
        const el = document.getElementById(id);
        if (!el) return;
        const nowHidden = el.classList.toggle("hidden");
        const n = el.querySelectorAll(".sound-word").length;
        btn.textContent = nowHidden ? Lang.s(`+ ${n} more`, `+ ${n} más`) : Lang.s("Show less", "Mostrar menos");
      });
    });

    // every data-say button (sound cards, letter rules) — commas => word-by-word
    main.querySelectorAll("[data-say]").forEach(b => {
      b.addEventListener("click", () => {
        const t = b.dataset.say;
        if (t.includes(",")) Speech.speakExamples(t);
        else Speech.speak(t);
      });
    });
  }

  // ---------- Speech practice (Web Speech API) ----------
  function viewSpeak() {
    const supported = SpeechPractice.isSupported();
    main.innerHTML = `
      <div class="section-title">🎙️ ${Lang.s("Speak & be understood", "Habla y hazte entender")}</div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px">
          <div style="font-weight:800">${Lang.s("How it works", "Cómo funciona")}</div>
          <button class="report-btn ghost" id="btn-speak-report" title="${Lang.s("Report a problem in Speak", "Reportar un fallo de Speak")}">⚠️ ${Lang.s("Report", "Reportar")}</button>
        </div>
        <p style="color:var(--gray-text);font-size:14px;line-height:1.6">
          ${Lang.s(
            `You'll see one of ${SpeechPractice.PROMPTS.length} sentences. <b>Tap any word</b> to hear it on its own, press <b>Record</b>, say it out loud, and the app compares what it heard with the target: a score out of 100 plus <b>the exact words it missed</b>.`,
            `Verás una de ${SpeechPractice.PROMPTS.length} frases. <b>Toca cualquier palabra</b> para oírla sola, pulsa <b>Record</b>, dilo en voz alta y la app compara lo que oyó con la frase objetivo: una nota sobre100 más <b>las palabras exactas que falló</b>.`)}
        </p>
        <p style="color:var(--gray-text);font-size:13px;margin-top:8px">
          ${Lang.s(
            `The recognizer is the free engine of your browser: it writes numbers as digits ("7" for <i>seven</i>) and drops <i>a</i>/<i>an</i> — those never cost points. If it keeps hearing other words, tap <b>⚠️ Report</b>: it attaches the target, what it heard and the alternative transcripts.`,
            `El reconocedor es el motor gratuito de tu navegador: escribe números como dígitos ("7" por <i>seven</i>) y omite <i>a</i>/<i>an</i> — eso nunca resta puntos. Si sigue oyendo otras palabras, pulsa <b>⚠️ Report</b>: adjunta la frase objetivo, lo que oyó y las transcripciones alternativas.`)}
        </p>
        <p style="color:var(--gray-text);font-size:13px;margin-top:8px">
          ${supported
            ? `<span style="color:var(--green-dark);font-weight:700">✓ ${Lang.s("Voice recognition available in this browser", "Reconocimiento de voz disponible en este navegador")}</span>`
            : `<span style="color:var(--red);font-weight:700">✗ ${Lang.s("Not supported here — use Chrome or Edge on desktop for best results.", "No disponible aquí — usa Chrome o Edge en el escritorio.")}</span>`}
        </p>
      </div>
      ${supported ? `
      <div class="card" id="speak-card" style="text-align:center;padding:28px 20px">
        <div style="font-size:13px;color:var(--gray-text);margin-bottom:8px" id="speak-focus">${Lang.s("Loading…", "Cargando…")}</div>
        <div style="font-size:22px;font-weight:800;line-height:1.6;margin-bottom:6px" id="speak-target"></div>
        <div style="font-size:14px;color:var(--gray-text);margin-bottom:10px" id="speak-es"></div>
        <div style="display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin-bottom:16px">
          <button class="btn-listen" id="btn-hear-model" style="width:56px;height:56px;font-size:22px;margin:0" title="Hear the whole sentence">🔊</button>
          <span id="speak-tr-slot"></span>
        </div>
        <div style="margin-bottom:16px">
          <button class="btn-check" id="btn-record" style="background:var(--red);max-width:220px;margin:0 auto">🎙️ Record</button>
        </div>
        <div id="speak-result" style="min-height:60px"></div>
        <div style="margin-top:16px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn-check" id="btn-next-speak" style="background:var(--green);max-width:180px">Next sentence →</button>
          <button class="btn-check" id="btn-speak-again" style="background:var(--blue);max-width:180px">🔁 New set</button>
        </div>
      </div>` : `
      <div class="card text-center" style="padding:32px">
        <div style="font-size:48px;margin-bottom:12px">🖥️</div>
        <div style="font-weight:800;margin-bottom:8px">Try this on desktop Chrome or Edge</div>
        <p style="color:var(--gray-text);font-size:14px">Voice recognition isn't available in this browser. In the meantime, use the 🔊 Sounds section to train your ear.</p>
        <button class="btn-start" id="btn-goto-sounds" style="margin-top:16px;background:var(--blue);color:#fff">Go to Sounds</button>
      </div>`}
    `;
    if (!supported) {
      const g = document.getElementById("btn-goto-sounds");
      if (g) g.addEventListener("click", () => navigate("sounds"));
      return;
    }

    let prompts = SpeechPractice.pickPrompts(8,
      (window.SpeechPractice.PROMPTS || []).filter(p => !window.Profiles || Profiles.allowFocus(p.focus)));
    let idx = 0;
    let lastHeard = "";      // last transcript, so ⚠️ Report carries it
    let lastAlts = [];
    let lastScore = null;

    // ⚠️ Report with the exact pair being graded (target vs what was heard)
    document.getElementById("btn-speak-report").addEventListener("click", () => {
      const target = prompts[idx].text;
      const ctx = Reports.capture();
      ctx.prompt = Lang.s("Speak — Target: ", "Speak — Frase objetivo: ") + target;
      ctx.sentence = lastHeard ? Lang.s(`Heard: “${lastHeard}”`, `Oído: “${lastHeard}”`) : Lang.s("Nothing recorded yet", "Todavía no se ha grabado nada");
      ctx.feedback = lastScore == null ? ""
        : lastScore + "/100" + (lastAlts.length > 1
          ? Lang.s(" · alternatives: ", " · alternativas: ") + lastAlts.map(a => "“" + a + "”").join(" / ")
          : "");
      ctx.session = { idx: idx + 1, total: prompts.length, type: "speak", itemId: "" };
      ctx.options = [];
      Reports.open({ ctx });
    });

    // every word of the target is tappable: that is how "chose" gets learned
    function renderTargetWords(text) {
      const el = document.getElementById("speak-target");
      el.innerHTML = text.split(/\s+/).filter(Boolean).map(w =>
        `<button type="button" class="speak-word" data-word="${esc(w)}" title="Escuchar / Listen">${esc(w)}</button>`
      ).join(" ");
      el.querySelectorAll(".speak-word").forEach(b => {
        b.addEventListener("click", () => Speech.speak(b.dataset.word, { rate: 0.85 }));
      });
    }

    function renderPrompt() {
      const p = prompts[idx];
      document.getElementById("speak-focus").textContent = p.focus;
      renderTargetWords(p.text);
      document.getElementById("speak-es").textContent = p.es;
      document.getElementById("speak-result").innerHTML = "";
      // 🌐 for the sentence being asked
      const slot = document.getElementById("speak-tr-slot");
      slot.innerHTML = "";
      if (window.Translate && typeof window.Translate.button === "function") {
        const tr = window.Translate.button(p.text, { from: "en", to: "es" });
        tr._trAnchor = document.getElementById("speak-target");
        tr.classList.add("btn-tr-lg");
        slot.appendChild(tr);
      }
      const rec = document.getElementById("btn-record");
      rec.disabled = false;
      rec.textContent = "🎙️ Record";
      rec.style.background = "var(--red)";
    }

    document.getElementById("btn-hear-model").addEventListener("click", () => {
      Speech.speak(prompts[idx].text, { rate: 0.85 });
    });

    document.getElementById("btn-next-speak").addEventListener("click", () => {
      idx = (idx + 1) % prompts.length;
      renderPrompt();
    });
    document.getElementById("btn-speak-again").addEventListener("click", () => {
      prompts = SpeechPractice.pickPrompts(8,
        (window.SpeechPractice.PROMPTS || []).filter(p => !window.Profiles || Profiles.allowFocus(p.focus)));
      idx = 0;
      renderPrompt();
    });

    // Result: score, then Target and Heard side by side — each with its own
    // 🔊 and 🌐 — plus the words the engine did not catch (it mishears me and
    // I can't tell whether it is calibrated right).
    function renderResult(target, res, score) {
      const result = document.getElementById("speak-result");
      const diff = SpeechPractice.wordDiff(target, res.text);
      const color = score >= 85 ? "var(--green)" : score >= 60 ? "var(--orange)" : "var(--red)";
      const verdict = score >= 85 ? Lang.s("Excellent!", "¡Excelente!")
        : score >= 60 ? Lang.s("Good — keep going", "Bien — sigue así")
        : Lang.s("Needs work — listen and repeat", "Repasa — escucha y repite");
      const line = (label, text) => `
        <div style="display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;margin-bottom:6px">
          <span style="font-size:14px;color:var(--gray-text);text-align:left"><b>${label}:</b> ${esc(text)}</span>
          <button type="button" class="btn-opt-audio" data-say-line="${esc(text)}" title="Escuchar / Listen">${Games.SPEAKER_SVG}</button>
          ${trPlaceholder(text, "en")}
        </div>`;
      const alt = (res.alternatives || []).find(a => a && a.trim() && a.trim() !== String(res.text || "").trim());
      result.innerHTML = `
        <div style="font-size:40px;font-weight:900;color:${color};margin-bottom:6px">${score}/100</div>
        <div style="font-weight:700;color:${color};margin-bottom:12px">${verdict}</div>
        ${line(Lang.s("Target", "Objetivo"), target)}
        ${line(Lang.s("Heard", "Oído"), res.text)}
        <div style="font-size:13.5px;margin-top:6px">
          ${diff.missing.length ? `<b style="color:var(--red)">${Lang.s("Not heard:", "No oído:")}</b> ${esc(diff.missing.join(", "))} ` : ""}
          ${diff.extra.length ? `<b style="color:var(--orange)">Extra:</b> ${esc(diff.extra.join(", "))} ` : ""}
          <span style="color:var(--gray-text)">${Lang.s(`${diff.matched}/${diff.total} words matched`, `${diff.matched}/${diff.total} palabras coinciden`)}</span>
          ${!diff.missing.length && !diff.extra.length
            ? `<div style="color:var(--green-dark);font-weight:700">✓ ${Lang.s("Every word matched", "Todas las palabras coincidieron")}</div>` : ""}
        </div>
        ${alt ? `<div style="font-size:12.5px;color:var(--gray-text);margin-top:6px">${Lang.s("The engine also heard", "El motor también oyó")} “${esc(alt)}”</div>` : ""}
        <div style="margin-top:10px">
          <button class="report-btn ghost" id="btn-result-report" title="${Lang.s("Report a problem with this phrase", "Reportar un fallo de esta frase")}">⚠️ ${Lang.s("Report", "Reportar")}</button>
        </div>`;
      result.querySelectorAll("[data-say-line]").forEach(b => {
        b.addEventListener("click", () => Speech.speak(b.dataset.sayLine));
      });
      bindTranslateButtons(result, { from: "en", to: "es" });
      const rep = document.getElementById("btn-result-report");
      if (rep) rep.addEventListener("click", () => {
        const top = document.getElementById("btn-speak-report");
        if (top) top.click();
      });
      if (score >= 60) Sfx.correct(); else Sfx.wrong();
    }

    document.getElementById("btn-record").addEventListener("click", async () => {
      const rec = document.getElementById("btn-record");
      const result = document.getElementById("speak-result");
      rec.disabled = true;
      rec.textContent = "🎤 Listening…";
      rec.style.background = "var(--orange)";
      result.innerHTML = '<div style="color:var(--gray-text)">Say it now…</div>';
      try {
        const res = await SpeechPractice.recognizeOnce("en-US");
        const heard = (res && res.text) || "";
        const target = prompts[idx].text;
        const score = Math.round(SpeechPractice.similarity(target, heard) * 100);
        lastHeard = heard;
        lastAlts = (res && res.alternatives) || [];
        lastScore = score;
        // one stable key per sentence (the bar in Lessons counts these);
        // only an "Excellent" run (>=85) counts as knowing the sentence
        Storage.recordAnswer("speak:" + target, score >= 85);
        renderResult(target, res, score);
      } catch (e) {
        result.innerHTML = `<div style="color:var(--red);font-weight:700">${Lang.s("Could not hear you", "No pude oírte")}: ${esc(e.message)}</div>
          <div style="font-size:13px;color:var(--gray-text);margin-top:6px">${Lang.s("Check your microphone permissions.", "Revisa los permisos de tu micrófono.")}</div>`;
      }
      rec.disabled = false;
      rec.textContent = "🎙️ Record";
      rec.style.background = "var(--red)";
    });

    renderPrompt();
  }

  // ---------- Conversation: the app asks out loud, you answer out loud ----------
  // The free rehearsal of the oral exam: no AI — the score counts the key
  // points of a model answer that the learner actually said.
  function viewConversation() {
    const items = (window.CONVERSATIONS || []).filter(c =>
      !window.Profiles || Profiles.allowsTopic(c.topic));
    const supported = SpeechPractice.isSupported();
    const shuffle = a => {
      const b = a.slice();
      for (let i = b.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = b[i]; b[i] = b[j]; b[j] = t;
      }
      return b;
    };
    const fallback = `
      <div class="card text-center" style="padding:32px">
        <div style="font-size:48px;margin-bottom:12px">🖥️</div>
        <div style="font-weight:800;margin-bottom:8px">Try this on desktop Chrome or Edge</div>
        <p style="color:var(--gray-text);font-size:14px">Voice recognition isn't available in this browser. In the meantime, use the 🔊 Sounds section to train your ear.</p>
        <button class="btn-start" id="btn-conv-goto-sounds" style="margin-top:16px;background:var(--blue);color:#fff">Go to Sounds</button>
      </div>`;
    main.innerHTML = `
      <div class="section-title">🗣️ ${Lang.s("Conversation", "Conversación")}</div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px">
          <div style="font-weight:800">${Lang.s("How it works", "Cómo funciona")}</div>
          <button class="report-btn ghost" id="btn-conv-report" title="${Lang.s("Report a problem in Conversation", "Reportar un fallo de Conversation")}">⚠️ ${Lang.s("Report", "Reportar")}</button>
        </div>
        <p style="color:var(--gray-text);font-size:14px;line-height:1.6">
          ${Lang.s("The app <b>asks you a question out loud</b> and you answer out loud. The score counts the <b>key points</b> of a model answer that you actually said — the free rehearsal of the 🎤 oral exam.",
                   "La app <b>te hace una pregunta en voz alta</b> y tú respondes en voz alta. La nota cuenta los <b>puntos clave</b> de una respuesta modelo que dijiste de verdad — el ensayo gratuito del 🎤 examen oral.")}
        </p>
        <p style="color:var(--gray-text);font-size:13px;margin-top:8px">
          ${supported
            ? `<span style="color:var(--green-dark);font-weight:700">✓ ${Lang.s("Voice recognition available in this browser", "Reconocimiento de voz disponible en este navegador")}</span>`
            : `<span style="color:var(--red);font-weight:700">✗ ${Lang.s("Not supported here — use Chrome or Edge on desktop for best results.", "No disponible aquí — usa Chrome o Edge en el escritorio.")}</span>`}
        </p>
      </div>
      ${supported ? `
      <div class="card" id="conv-card" style="text-align:center;padding:28px 20px">
        <div style="font-size:13px;color:var(--gray-text);margin-bottom:8px" id="conv-topic"></div>
        <div style="font-size:20px;font-weight:800;line-height:1.6;margin-bottom:6px" id="conv-question"></div>
        <div style="font-size:14px;color:var(--gray-text);margin-bottom:10px" id="conv-es"></div>
        <div style="display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin-bottom:16px">
          <button class="btn-listen" id="btn-hear-question" style="width:48px;height:48px;font-size:20px;margin:0" title="Hear the question">🔊</button>
          <button class="btn-listen" id="btn-hear-question-slow" style="width:48px;height:48px;font-size:18px;margin:0" title="Hear the question slower">🐢</button>
          <span id="conv-tr-slot"></span>
        </div>
        <div style="margin-bottom:16px">
          <button class="btn-check" id="btn-conv-record" style="background:var(--red);max-width:240px;margin:0 auto">${Lang.s("🎙️ Answer", "🎙️ Responder")}</button>
        </div>
        <div id="conv-result" style="min-height:60px"></div>
        <div style="margin-top:16px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn-check" id="btn-conv-next" style="background:var(--green);max-width:180px">${Lang.s("Next question →", "Siguiente pregunta →")}</button>
        </div>
      </div>` : fallback}
    `;
    if (!supported) {
      const g = document.getElementById("btn-conv-goto-sounds");
      if (g) g.addEventListener("click", () => navigate("sounds"));
      return;
    }

    let set = shuffle(items).slice(0, 6);
    let idx = 0;
    let lastHeard = "";
    let lastScore = null;
    let recHandle = null; // manual-stop recording handle for the current answer

    function openReport() {
      const it = set[idx];
      const ctx = Reports.capture();
      ctx.prompt = Lang.s("Conversation — ", "Conversación — ") + (it ? it.question : "");
      ctx.sentence = lastHeard ? Lang.s(`Heard: “${lastHeard}”`, `Oído: “${lastHeard}”`) : Lang.s("Nothing recorded yet", "Todavía no se ha grabado nada");
      ctx.feedback = lastScore == null ? "" : lastScore + "/100 (key points)";
      ctx.session = { idx: idx + 1, total: set.length, type: "conversation", itemId: it ? it.id : "" };
      ctx.options = [];
      Reports.open({ ctx });
    }
    document.getElementById("btn-conv-report").addEventListener("click", openReport);

    function renderQuestion() {
      const it = set[idx];
      if (recHandle) { recHandle.stop(); recHandle = null; } // never leak the mic
      document.getElementById("conv-topic").textContent = it.topic;
      const q = document.getElementById("conv-question");
      q.innerHTML = it.question.split(/\s+/).filter(Boolean).map(w =>
        `<button type="button" class="speak-word" data-word="${esc(w)}" title="Escuchar / Listen">${esc(w)}</button>`
      ).join(" ");
      q.querySelectorAll(".speak-word").forEach(b => {
        b.addEventListener("click", () => Speech.speak(b.dataset.word, { rate: 0.85 }));
      });
      document.getElementById("conv-es").textContent = it.es;
      document.getElementById("conv-result").innerHTML = "";
      const slot = document.getElementById("conv-tr-slot");
      slot.innerHTML = "";
      if (window.Translate && typeof window.Translate.button === "function") {
        const tr = window.Translate.button(it.question, { from: "en", to: "es" });
        tr._trAnchor = document.getElementById("conv-question");
        tr.classList.add("btn-tr-lg");
        slot.appendChild(tr);
      }
      const rec = document.getElementById("btn-conv-record");
      rec.disabled = false;
      rec.textContent = Lang.s("🎙️ Answer", "🎙️ Responder");
      rec.style.background = "var(--red)";
      lastHeard = "";
      lastScore = null;
    }

    function renderResult(it, heard, sc) {
      const result = document.getElementById("conv-result");
      const color = sc.score >= 85 ? "var(--green)" : sc.score >= 60 ? "var(--orange)" : "var(--red)";
      const verdict = sc.score >= 85 ? Lang.s("Excellent!", "¡Excelente!")
        : sc.score >= 60 ? Lang.s("Good — keep going", "Bien — sigue así")
        : Lang.s("Needs work — listen and try again", "Repasa — escucha y vuelve a intentarlo");
      const line = (label, text) => `
        <div style="display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;margin-bottom:6px">
          <span style="font-size:14px;color:var(--gray-text);text-align:left"><b>${label}:</b> ${esc(text)}</span>
          <button type="button" class="btn-opt-audio" data-say-line="${esc(text)}" title="Escuchar / Listen">${Games.SPEAKER_SVG}</button>
          ${trPlaceholder(text, "en")}
        </div>`;
      result.innerHTML = `
        <div style="font-size:40px;font-weight:900;color:${color};margin-bottom:6px">${sc.score}/100</div>
        <div style="font-weight:700;color:${color};margin-bottom:12px">${verdict}</div>
        <div style="font-size:13.5px;margin-bottom:10px">
          <b style="color:${sc.missing.length ? "var(--orange)" : "var(--green-dark)"}">${Lang.s("Key points:", "Puntos clave:")}</b>
          ${Lang.s(`${sc.hit.length}/${it.keys.length} said`, `${sc.hit.length}/${it.keys.length} dichos`)}
          ${sc.missing.length ? `· missing: <span style="color:var(--orange)">${esc(sc.missing.join(", "))}</span>`
            : `· <span style="color:var(--green-dark)">all of them ✓</span>`}
        </div>
        ${line(Lang.s("Heard", "Oído"), heard)}
        ${line(Lang.s("Model answer", "Respuesta modelo"), it.modelAnswer)}
        <div style="margin-top:10px">
          <button class="report-btn ghost" id="btn-conv-result-report" title="${Lang.s("Report a problem with this answer", "Reportar un fallo de esta respuesta")}">⚠️ ${Lang.s("Report", "Reportar")}</button>
        </div>`;
      result.querySelectorAll("[data-say-line]").forEach(b => {
        b.addEventListener("click", () => Speech.speak(b.dataset.sayLine));
      });
      bindTranslateButtons(result, { from: "en", to: "es" });
      const rep = document.getElementById("btn-conv-result-report");
      if (rep) rep.addEventListener("click", openReport);
      if (sc.score >= 60) Sfx.correct(); else Sfx.wrong();
    }

    document.getElementById("btn-conv-record").addEventListener("click", async () => {
      const rec = document.getElementById("btn-conv-record");
      const result = document.getElementById("conv-result");
      const dieWith = (err) => {
        recHandle = null;
        rec.disabled = false;
        rec.textContent = Lang.s("🎙️ Answer", "🎙️ Responder");
        rec.style.background = "var(--red)";
        result.innerHTML =
          `<div style="color:var(--red);font-weight:700">${Lang.s("Could not hear you", "No pude oírte")}: ${esc(err)}</div>` +
          `<div style="font-size:13px;color:var(--gray-text);margin-top:6px">${Lang.s("Check your microphone permissions.", "Revisa los permisos de tu micrófono.")}</div>`;
      };
      if (recHandle) {
        // manual stop: the learner decides when the answer is over
        const h = recHandle;
        recHandle = null;
        rec.disabled = true;
        rec.textContent = Lang.s("⏹ Stopping…", "⏹ Parando…");
        const res = await h.stop();
        rec.disabled = false;
        rec.textContent = Lang.s("🎙️ Answer", "🎙️ Responder");
        rec.style.background = "var(--red)";
        if (res && res.error) { dieWith(res.error); return; }
        const heard = (res && res.text) || "";
        if (!heard.trim()) {
          result.innerHTML =
            `<div style="color:var(--red);font-weight:700">${Lang.s("I couldn't hear you — press Answer and try again", "No te he oído — pulsa Responder e inténtalo otra vez")}</div>`;
          return;
        }
        const it = set[idx];
        const sc = SpeechPractice.practiceScore(it.keys, heard);
        lastHeard = heard;
        lastScore = sc.score;
        Storage.recordAnswer("conv:" + it.id, sc.score >= 60);
        renderResult(it, heard, sc);
        return;
      }
      // start: records across pauses until Stop is pressed (3 min hard cap)
      const handle = SpeechPractice.beginRecording("en-US",
        (live) => {
          result.innerHTML =
            `<div style="color:var(--gray-text);font-size:14px"><b>${Lang.s("Listening…", "Escuchando…")}</b> ${Lang.s("speak naturally; press", "habla con naturalidad; pulsa")} <b>${Lang.s("Stop", "Parar")}</b> ${Lang.s("when you're done.", "cuando termines.")}</div>` +
            '<div style="font-size:15px;margin-top:6px;color:var(--text)">' + esc(live) + "</div>";
        },
        dieWith);
      if (!handle) {
        result.innerHTML =
          '<div style="color:var(--red);font-weight:700">Voice recognition is not available in this browser.</div>';
        return;
      }
      recHandle = handle;
      rec.textContent = Lang.s("⏹ Stop", "⏹ Parar");
      rec.style.background = "var(--orange)";
      result.innerHTML =
        `<div style="color:var(--gray-text);font-size:14px"><b>${Lang.s("Listening…", "Escuchando…")}</b> ${Lang.s("speak naturally; press", "habla con naturalidad; pulsa")} <b>${Lang.s("Stop", "Parar")}</b> ${Lang.s("when you're done.", "cuando termines.")}</div>`;
    });

    document.getElementById("btn-conv-next").addEventListener("click", () => {
      idx = (idx + 1) % set.length;
      renderQuestion();
    });
    document.getElementById("btn-hear-question").addEventListener("click", () => {
      Speech.speak(set[idx].question, { rate: 0.85 });
    });
    document.getElementById("btn-hear-question-slow").addEventListener("click", () => {
      Speech.speak(set[idx].question, { rate: 0.7 });
    });

    renderQuestion();
  }

  // ---------- Oral exam: spoken questions graded by AI (passphrase-gated) ----------
  // The AI key lives in server env vars (api/oral-grade.js); this screen only
  // ever sends the passphrase, the question and the transcript.
  function viewOralExam() {
    const items = window.ORAL_EXAM || [];
    const supported = SpeechPractice.isSupported();
    const PASS_KEY = "englishCoach.oralexam.pass";
    const HIST_KEY = "englishCoach.oralexam.v1";
    const getPass = () => { try { return sessionStorage.getItem(PASS_KEY) || ""; } catch (e) { return ""; } };
    const setPass = p => { try { sessionStorage.setItem(PASS_KEY, p); } catch (e) {} };
    const clearPass = () => { try { sessionStorage.removeItem(PASS_KEY); } catch (e) {} };
    const loadHist = () => { try { return JSON.parse(localStorage.getItem(HIST_KEY) || "[]"); } catch (e) { return []; } };
    const saveHist = h => { try { localStorage.setItem(HIST_KEY, JSON.stringify(h.slice(-10))); } catch (e) {} };

    main.innerHTML = `
      <div class="section-title">🎤 ${Lang.s("Oral exam — US job readiness", "Examen oral — preparación laboral en EE. UU.")}</div>
      <div class="card">
        <div style="font-weight:800;margin-bottom:6px">${Lang.s("What it measures", "Qué mide")}</div>
        <p style="color:var(--gray-text);font-size:14px;line-height:1.6">
          ${Lang.s(
            `<b>${items.length} interview questions</b> read out loud; you answer out loud. AI grades every answer on <b>grammar, vocabulary, fluency and relevance</b> (0-100 plus a CEFR band) and writes the feedback in Spanish.`,
            `<b>${items.length} preguntas de entrevista</b> leídas en voz alta; tú respondes en voz alta. La IA califica cada respuesta en <b>gramática, vocabulario, fluidez y relevancia</b> (0-100 más una banda CEFR) y escribe el feedback en español.`)}
        </p>
        <p style="color:var(--gray-text);font-size:13px;margin-top:8px">
          ${Lang.s("Private: the exam unlocks with your passphrase, the AI key lives on the server and never in this page, and results are saved on this device only.",
                   "Privado: el examen se desbloquea con tu frase de paso, la clave de IA vive en el servidor y nunca en esta página, y los resultados se guardan solo en este dispositivo.")}
        </p>
        ${supported ? "" : `<p style="color:var(--red);font-weight:700;margin-top:8px">✗ ${Lang.s("Voice recognition isn't available in this browser — use Chrome or Edge on desktop.", "El reconocimiento de voz no está disponible en este navegador — usa Chrome o Edge en el escritorio.")}</p>`}
      </div>
      <div id="exam-body"></div>`;
    const body = document.getElementById("exam-body");

    if (!supported || !items.length) {
      body.innerHTML = `
        <div class="card text-center" style="padding:32px">
          <div style="font-weight:800;margin-bottom:8px">${items.length ? "Not supported here" : "No questions loaded"}</div>
          <p style="color:var(--gray-text);font-size:14px">${items.length
            ? "Voice recognition isn't available in this browser. Use Chrome or Edge on desktop to take the oral exam."
            : "The exam questions are missing from this page."}</p>
        </div>`;
      return;
    }

    let pass = getPass();
    let i = 0;
    let heard = "";
    let recHandle = null; // manual-stop recording handle for the current answer
    const results = [];
    let saved = false;

    const cefrOf = s => (s >= 85 ? "C1" : s >= 70 ? "B2" : s >= 55 ? "B1" : "A2");
    const verdictOf = s => (s >= 85 ? Lang.s("Ready for US interviews", "Listo para entrevistas en EE. UU.")
      : s >= 70 ? Lang.s("Close — keep practicing", "Casi — sigue practicando")
      : Lang.s("Not yet — keep drilling", "Todavía no — sigue entrenando"));

    function gradeError(title, detail, retry) {
      document.getElementById("exam-answer").innerHTML = `
        <div style="color:var(--red);font-weight:700;margin-bottom:6px">${esc(title)}</div>
        <div style="font-size:13px;color:var(--gray-text);margin-bottom:10px">${esc(detail || "")}</div>
        ${retry ? '<button class="btn-check" id="btn-exam-retry-grade" style="background:var(--blue)">Try again</button>' : ""}
        <div style="margin-top:8px"><button class="report-btn ghost" id="btn-exam-report-2">⚠️ Report</button></div>`;
      const again = document.getElementById("btn-exam-retry-grade");
      if (again) again.addEventListener("click", grade);
      const rep2 = document.getElementById("btn-exam-report-2");
      if (rep2) rep2.addEventListener("click", openReport);
    }

    function openReport() {
      const it = items[i];
      const ctx = Reports.capture();
      ctx.prompt = Lang.s("Oral exam — ", "Examen oral — ") + (it ? it.question : "");
      ctx.sentence = heard ? Lang.s(`Heard: “${heard}”`, `Oído: “${heard}”`) : Lang.s("Nothing recorded yet", "Todavía no se ha grabado nada");
      ctx.feedback = results[i] && results[i].score != null ? results[i].score + "/100" : "";
      ctx.session = { idx: i + 1, total: items.length, type: "oral-exam", itemId: it ? it.id : "" };
      ctx.options = [];
      Reports.open({ ctx });
    }

    async function api(bodyObj, passOverride) {
      const p = passOverride != null ? passOverride : pass;
      const r = await fetch("/api/oral-grade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.assign({ pass: p }, bodyObj))
      });
      const j = await r.json().catch(() => ({}));
      return { status: r.status, body: j };
    }

    function renderGate(msg) {
      body.innerHTML = `
        <div class="card" style="text-align:center;padding:28px 20px">
          <div style="font-size:40px;margin-bottom:8px">🔒</div>
          <div style="font-weight:800;margin-bottom:6px">${Lang.s("Private exam", "Examen privado")}</div>
          <p style="color:var(--gray-text);font-size:13.5px;margin-bottom:14px">${esc(msg || Lang.s("Enter your passphrase to unlock the exam.", "Escribe tu frase de paso para desbloquear el examen."))}</p>
          <input type="password" id="exam-pass" placeholder="Passphrase"
            style="max-width:260px;width:100%;padding:10px;border-radius:10px;border:1.5px solid var(--border,#ddd);margin-bottom:12px;font-size:15px">
          <br>
          <button class="btn-check" id="btn-unlock" style="background:var(--green);max-width:200px">${Lang.s("Unlock exam", "Desbloquear examen")}</button>
          <div id="unlock-msg" style="color:var(--red);font-weight:700;font-size:13.5px;margin-top:10px"></div>
        </div>`;
      const input = document.getElementById("exam-pass");
      const btn = document.getElementById("btn-unlock");
      const go = async () => {
        const msg2 = document.getElementById("unlock-msg");
        btn.disabled = true;
        btn.textContent = Lang.s("Checking…", "Comprobando…");
        const back = t => { btn.disabled = false; btn.textContent = Lang.s("Unlock exam", "Desbloquear examen"); if (msg2) msg2.textContent = t; };
        try {
          const res = await api({ ping: true }, input.value);
          if (res.status === 200 && res.body.ok) {
            if (!res.body.configured) {
              back(Lang.s("The AI keys are not configured yet — the exam opens once they are added.", "Las claves de IA aún no están configuradas — el examen se abrirá cuando se añadan."));
              return;
            }
            setPass(input.value);
            pass = input.value;
            i = 0; results.length = 0; saved = false;
            renderQuestion();
          } else if (res.status === 401) {
            back(Lang.s("Wrong passphrase.", "Frase de paso incorrecta."));
          } else {
            back(Lang.s("Could not check the passphrase (" + res.status + "). Try again.", "No se pudo comprobar la frase (" + res.status + "). Inténtalo otra vez."));
          }
        } catch (e) {
          back(Lang.s("Network error — check your connection.", "Error de red — revisa tu conexión."));
        }
      };
      btn.addEventListener("click", go);
      input.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
      input.focus();
    }

    function renderQuestion() {
      const it = items[i];
      if (recHandle) { recHandle.stop(); recHandle = null; } // never leak the mic
      body.innerHTML = `
        <div class="card" style="text-align:center;padding:26px 20px">
          <div style="font-size:13px;color:var(--gray-text);margin-bottom:6px">${esc(it.category)} · ${Lang.s(`Question ${i + 1} of ${items.length}`, `Pregunta ${i + 1} de ${items.length}`)}</div>
          <div style="font-size:20px;font-weight:800;line-height:1.6;margin-bottom:8px" id="exam-question">${esc(it.question)}</div>
          <div style="font-size:14px;color:var(--gray-text);margin-bottom:12px">${esc(it.es)}</div>
          <div style="display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap;margin-bottom:14px">
            <button class="btn-listen" id="btn-exam-hear" style="width:48px;height:48px;font-size:20px;margin:0" title="Hear the question">🔊</button>
            <button class="btn-listen" id="btn-exam-hear-slow" style="width:48px;height:48px;font-size:18px;margin:0" title="Hear the question slower">🐢</button>
            ${trPlaceholder(it.question, "en")}
          </div>
          <div style="margin-bottom:14px">
            <button class="btn-check" id="btn-exam-record" style="background:var(--red);max-width:260px;margin:0 auto">${Lang.s("🎙️ Answer", "🎙️ Responder")}</button>
          </div>
          <div id="exam-answer" style="min-height:40px"></div>
        </div>`;
      bindTranslateButtons(body, { from: "en", to: "es" });
      document.getElementById("btn-exam-hear").addEventListener("click", () => Speech.speak(it.question, { rate: 0.85 }));
      document.getElementById("btn-exam-hear-slow").addEventListener("click", () => Speech.speak(it.question, { rate: 0.7 }));
      const rec = document.getElementById("btn-exam-record");
      const liveBox = (live) => {
        document.getElementById("exam-answer").innerHTML =
          `<div style="color:var(--gray-text);font-size:14px"><b>${Lang.s("Listening…", "Escuchando…")}</b> ${Lang.s("speak naturally; press", "habla con naturalidad; pulsa")} <b>${Lang.s("Stop", "Parar")}</b> ${Lang.s("when you're done.", "cuando termines.")}</div>` +
          '<div style="font-size:15px;margin-top:6px;color:var(--text)">' + esc(live) + "</div>";
      };
      const dieWith = (err) => {
        recHandle = null;
        rec.disabled = false;
        rec.textContent = Lang.s("🎙️ Answer", "🎙️ Responder");
        rec.style.background = "var(--red)";
        document.getElementById("exam-answer").innerHTML =
          `<div style="color:var(--red);font-weight:700">${Lang.s("Could not hear you", "No pude oírte")}: ${esc(err)}</div>` +
          `<div style="font-size:13px;color:var(--gray-text);margin-top:6px">${Lang.s("Check your microphone permissions.", "Revisa los permisos de tu micrófono.")}</div>`;
      };
      rec.addEventListener("click", async () => {
        if (recHandle) {
          // manual stop: the learner decides when the answer is over
          const h = recHandle;
          recHandle = null;
          rec.disabled = true;
          rec.textContent = Lang.s("⏹ Stopping…", "⏹ Parando…");
          const res = await h.stop();
          rec.disabled = false;
          rec.textContent = Lang.s("🎙️ Answer", "🎙️ Responder");
          rec.style.background = "var(--red)";
          if (res && res.error) { dieWith(res.error); return; }
          heard = (res && res.text) || "";
          if (!heard.trim()) {
            document.getElementById("exam-answer").innerHTML =
              `<div style="color:var(--red);font-weight:700">${Lang.s("I couldn't hear you — press Answer and try again", "No te he oído — pulsa Responder e inténtalo otra vez")}</div>`;
            return;
          }
          renderHeard();
          return;
        }
        // start: records across pauses until Stop is pressed (3 min hard cap)
        const handle = SpeechPractice.beginRecording("en-US", liveBox, dieWith);
        if (!handle) {
          document.getElementById("exam-answer").innerHTML =
            `${Lang.s("Voice recognition is not available in this browser.", "El reconocimiento de voz no está disponible en este navegador.")}`;
          return;
        }
        recHandle = handle;
        rec.textContent = Lang.s("⏹ Stop", "⏹ Parar");
        rec.style.background = "var(--orange)";
        liveBox("");
      });
    }

    function renderHeard() {
      const panel = document.getElementById("exam-answer");
      panel.innerHTML = `
        <div style="display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;margin-bottom:10px">
          <span style="font-size:14px;color:var(--gray-text);text-align:left"><b>${Lang.s("Heard:", "Oído:")}</b> “${esc(heard)}”</span>
          <button type="button" class="btn-opt-audio" data-say-line="${esc(heard)}" title="Escuchar / Listen">${Games.SPEAKER_SVG}</button>
          ${trPlaceholder(heard, "en")}
        </div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn-check" id="btn-exam-submit" style="background:var(--green);max-width:220px">${Lang.s("Submit for grading", "Enviar a calificar")}</button>
          <button class="btn-check" id="btn-exam-again" style="background:var(--blue);max-width:160px">🎙️ ${Lang.s("Try again", "Reintentar")}</button>
        </div>`;
      bindTranslateButtons(panel, { from: "en", to: "es" });
      panel.querySelectorAll("[data-say-line]").forEach(b => {
        b.addEventListener("click", () => Speech.speak(b.dataset.sayLine));
      });
      document.getElementById("btn-exam-submit").addEventListener("click", grade);
      document.getElementById("btn-exam-again").addEventListener("click", () => {
        document.getElementById("exam-answer").innerHTML = "";
        document.getElementById("btn-exam-record").click();
      });
    }

    async function grade() {
      const it = items[i];
      const panel = document.getElementById("exam-answer");
      // per-user daily AI quota (freemium): count today's gradings in
      // ai_usage (RLS-scoped to self) before spending an AI call. The server
      // keeps a coarser global backstop for clients that skip this check.
      const isQAdmin = !!(window.CloudSync && CloudSync.isAdmin && CloudSync.isAdmin());
      if (!isQAdmin && window.Backend && typeof Backend.aiUsageCount === "function") {
        try {
          const today = new Date().toISOString().slice(0, 10);
          const cnt = await Backend.aiUsageCount(today);
          const n = cnt && typeof cnt.count === "number" ? cnt.count : 0;
          const acct = (window.CloudSync && CloudSync.account && CloudSync.account()) || {};
          const limit = acct.plan === "paid" ? 100 : 20;
          if (n >= limit) {
            gradeError(Lang.s("Your daily AI quota is used up", "Se agotó tu cuota diaria de IA"),
              Lang.s(`You have graded ${n} answers today (free limit: ${limit}). The quota resets tomorrow — come back and keep going.`,
                     `Hoy has calificado ${n} respuestas (límite gratis: ${limit}). La cuota se renueva mañana — vuelve y sigue.`), false);
            return;
          }
        } catch (e) { /* a failed quota check must never block grading */ }
      }
      panel.innerHTML = `<div style="color:var(--gray-text)">${Lang.s("Grading with AI…", "Calificando con la IA…")}</div>`;
      try {
        const res = await api({
          question: it.question,
          transcript: heard,
          modelAnswer: it.modelAnswer,
          keys: it.keys,
          session: "oralexam-" + (i + 1) + "-" + items.length
        });
        if (res.status === 401) {
          clearPass();
          pass = "";
          renderGate("Your passphrase is no longer valid — enter it again.");
          return;
        }
        if (res.status === 429) {
          gradeError(Lang.s("Today's limit is used up", "Se agotó el límite de hoy"),
            (res.body && res.body.detail) || Lang.s("Try again tomorrow.", "Inténtalo mañana."), false);
          return;
        }
        if (res.status !== 200 || res.body.score == null) {
          gradeError(Lang.s("The AI could not grade right now", "La IA no pudo calificar ahora"),
            res.status === 503
              ? Lang.s("The AI service is unavailable or not configured. Try again in a few minutes.",
                       "El servicio de IA no está disponible o no está configurado. Inténtalo en unos minutos.")
              : Lang.s("Unexpected answer from the server (" + res.status + ").",
                       "Respuesta inesperada del servidor (" + res.status + ")."), true);
          return;
        }
        results[i] = res.body;
        try {
          if (!isQAdmin && window.Backend && typeof Backend.aiUsageLog === "function") Backend.aiUsageLog();
        } catch (e) { /* quota logging is best effort */ }
        if (window.Analytics) Analytics.event("ai_grade", { score: res.body.score, cefr: res.body.cefr || "" });
        renderGrade(it, res.body);
      } catch (e) {
        gradeError(Lang.s("Network error", "Error de red"),
          Lang.s("Check your connection and try again.", "Revisa tu conexión e inténtalo otra vez."), true);
      }
    }

    function renderGrade(it, g) {
      const color = g.score >= 85 ? "var(--green)" : g.score >= 60 ? "var(--orange)" : "var(--red)";
      const crit = (label, v) => `
        <div style="display:flex;justify-content:space-between;font-size:13.5px;padding:3px 0;border-bottom:1px solid rgba(128,128,128,.15)">
          <span style="color:var(--gray-text)">${label}</span><b>${v}</b>
        </div>`;
      const last = i === items.length - 1;
      document.getElementById("exam-answer").innerHTML = `
        <div style="font-size:40px;font-weight:900;color:${color};margin-bottom:2px">${g.score}/100</div>
        <div style="font-weight:700;color:${color};margin-bottom:10px">${g.cefr || cefrOf(g.score)} · ${g.score >= 85 ? Lang.s("Strong answer", "Respuesta fuerte") : g.score >= 60 ? Lang.s("Good, tighten it up", "Bien, apriétala un poco") : Lang.s("Needs work — study the model", "Repasa — estudia la respuesta modelo")}</div>
        <div style="max-width:340px;margin:0 auto 10px;text-align:left">
          ${crit(Lang.s("Grammar", "Gramática"), g.grammar)}${crit(Lang.s("Vocabulary", "Vocabulario"), g.vocabulary)}${crit(Lang.s("Fluency", "Fluidez"), g.fluency)}${crit(Lang.s("Relevance", "Relevancia"), g.relevance)}
        </div>
        ${g.feedbackEs ? `<div style="font-size:13.5px;color:var(--gray-text);margin-bottom:8px;text-align:left">${esc(g.feedbackEs)}</div>` : ""}
        ${(g.corrections || []).length ? `
          <div style="font-size:13px;margin-bottom:8px;text-align:left">
            <b style="color:var(--orange)">${Lang.s("Fix:", "Corrige:")}</b>
            ${g.corrections.map(c => `<div style="margin-top:2px">“${esc(c.got)}” → <span style="color:var(--green-dark)">${esc(c.fix)}</span></div>`).join("")}
          </div>` : ""}
        <div style="display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap;margin-bottom:10px">
          <span style="font-size:13.5px;color:var(--gray-text);text-align:left"><b>${Lang.s("Model answer:", "Respuesta modelo:")}</b> ${esc(g.betterAnswer || it.modelAnswer)}</span>
          <button type="button" class="btn-opt-audio" data-say-line="${esc(g.betterAnswer || it.modelAnswer)}" title="Escuchar / Listen">${Games.SPEAKER_SVG}</button>
          ${trPlaceholder(g.betterAnswer || it.modelAnswer, "en")}
        </div>
        <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
          <button class="btn-check" id="btn-exam-next" style="background:var(--green);max-width:220px">${last ? Lang.s("See your result →", "Ver tu resultado →") : Lang.s("Next question →", "Siguiente pregunta →")}</button>
          <button class="report-btn ghost" id="btn-exam-report">⚠️ Report</button>
        </div>`;
      const panel = document.getElementById("exam-answer");
      bindTranslateButtons(panel, { from: "en", to: "es" });
      panel.querySelectorAll("[data-say-line]").forEach(b => {
        b.addEventListener("click", () => Speech.speak(b.dataset.sayLine));
      });
      document.getElementById("btn-exam-next").addEventListener("click", () => {
        i++;
        if (i >= items.length) renderSummary();
        else renderQuestion();
      });
      document.getElementById("btn-exam-report").addEventListener("click", openReport);
      if (g.score >= 60) Sfx.correct(); else Sfx.wrong();
    }

    function renderSummary() {
      const scores = results.filter(r => r && typeof r.score === "number");
      const avg = scores.length
        ? Math.round(scores.reduce((a, r) => a + r.score, 0) / scores.length) : 0;
      if (!saved && scores.length) {
        const hist = loadHist();
        hist.push({ date: new Date().toISOString().slice(0, 10), score: avg, cefr: cefrOf(avg) });
        saveHist(hist);
        saved = true;
      }
      const hist = loadHist().slice().reverse();
      const color = avg >= 85 ? "var(--green)" : avg >= 70 ? "var(--orange)" : "var(--red)";
      body.innerHTML = `
        <div class="card" style="text-align:center;padding:28px 20px">
          <div style="font-size:13px;color:var(--gray-text);margin-bottom:6px">${Lang.s(`Your result — ${scores.length} answers graded`, `Tu resultado — ${scores.length} respuestas calificadas`)}</div>
          <div style="font-size:52px;font-weight:900;color:${color};margin-bottom:4px">${avg}/100</div>
          <div style="font-weight:800;color:${color};margin-bottom:4px">${cefrOf(avg)} · ${verdictOf(avg)}</div>
          <div style="font-size:13px;color:var(--gray-text);margin-bottom:14px">${Lang.s("Saved on this device", "Guardado en este dispositivo")}</div>
          <div style="max-width:360px;margin:0 auto 14px;text-align:left">
            ${items.map((it, k) => `
              <div style="display:flex;justify-content:space-between;font-size:13.5px;padding:3px 0;border-bottom:1px solid rgba(128,128,128,.15)">
                <span style="color:var(--gray-text)">${k + 1}. ${esc(it.category)}</span>
                <b>${results[k] && results[k].score != null ? results[k].score + " (" + (results[k].cefr || cefrOf(results[k].score)) + ")" : "—"}</b>
              </div>`).join("")}
          </div>
          ${hist.length > 1 ? `
          <div style="font-size:13px;color:var(--gray-text);margin-bottom:12px;text-align:left;max-width:360px;margin-left:auto;margin-right:auto">
            <b>${Lang.s("Attempts:", "Intentos:")}</b>
            ${hist.map(h => `<div>${esc(h.date)} — ${h.score}/100 (${esc(h.cefr)})</div>`).join("")}
          </div>` : ""}
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
            <button class="btn-check" id="btn-exam-retake" style="background:var(--blue);max-width:180px">🔁 ${Lang.s("Retake", "Repetir")}</button>
            <button class="btn-check" id="btn-exam-lessons" style="background:var(--green);max-width:180px">${Lang.s("Back to Lessons", "Volver a Lessons")}</button>
          </div>
        </div>`;
      document.getElementById("btn-exam-retake").addEventListener("click", () => {
        i = 0; results.length = 0; saved = false; heard = "";
        renderQuestion();
      });
      document.getElementById("btn-exam-lessons").addEventListener("click", () => navigate("lessons"));
    }

    if (pass) {
      // verify the stored passphrase before showing anything else
      api({ ping: true }).then(res => {
        if (res.status === 200 && res.body.ok && res.body.configured) renderQuestion();
        else if (res.status === 401) { clearPass(); pass = ""; renderGate(Lang.s("Wrong passphrase.", "Frase de paso incorrecta.")); }
        else if (res.status === 200 && res.body.ok) renderGate(Lang.s("The AI keys are not configured yet — the exam opens once they are added.", "Las claves de IA aún no están configuradas — el examen se abrirá cuando se añadan."));
        else renderGate();
      }).catch(() => renderGate("Could not reach the server — check your connection."));
    } else {
      renderGate();
    }
  }

  function viewExams() {
    const history = JSON.parse(localStorage.getItem("englishCoach.examHistory") || "[]");
    const all = window.EXAMS || [];
    const levels = all.filter(ex => ex.level);
    // themed topic tests: the tech exam (and business for travel) is
    // developer territory — level practice stays for everyone (CEFR-based)
    const topics = all.filter(ex => !ex.level &&
      (!window.Profiles || Profiles.allowExam(ex.id)));
    const card = ex => `
      <button class="practice-option" data-exam="${ex.id}">
        <span class="p-icon">${ex.icon}</span>
        <span>
          <span class="p-title">${ex.title}</span>
          <span class="p-desc">${Lang.s(`${ex.count} questions · ${ex.minutes} min · pass: ${ex.pass}`, `${ex.count} preguntas · ${ex.minutes} min · aprueba con ${ex.pass}`)}</span>
          ${ex.desc ? `<span class="p-desc">${ex.desc}</span>` : ""}
          ${(() => { const last = history.filter(h => h.id === ex.id).pop();
            return last ? `<span class="p-desc" style="color:${last.passed ? "var(--green)" : "var(--red)"}">${Lang.s(`Last: ${last.score}/${last.total}`, `Último: ${last.score}/${last.total}`)} ${last.passed ? "✅" : "❌"}</span>` : ""; })()}
        </span>
      </button>`;
    main.innerHTML = `
      <div class="section-title">${Lang.s("Exams", "Exámenes")}</div>
      <p style="color:var(--gray-text);margin-bottom:16px;font-size:14px">${Lang.s("Timed tests with deferred feedback — no hints, no explanations until the end. Pass to earn your certificate.",
                                                                                  "Tests con cronómetro y retroalimentación diferida — sin pistas ni explicaciones hasta el final. Aprueba para obtener tu certificado.")}</p>

      <div class="card" style="margin-bottom:16px">
        <div style="font-weight:800;margin-bottom:8px">🧭 ${Lang.s("What these levels mean", "Qué significan estos niveles")}</div>
        <p style="font-size:13.5px;color:var(--gray-text);line-height:1.5;margin-bottom:8px">
          ${Lang.s(
            `These are <b>practice tests, not official exams</b>. The level tags (A1–B2) follow the
          <b>CEFR</b>, the European scale for language levels, which is also the scale many
          international English tests report on. Questions are drawn from
          items in this app tagged with that level, so the difficulty is similar to it,
          but no certificate here is officially recognized.`,
            `Son <b>tests de práctica, no exámenes oficiales</b>. Las etiquetas de nivel (A1–B2) siguen el
          <b>MCER</b>, la escala europea de niveles de idiomas, que también usan muchos
          exámenes internacionales de inglés. Las preguntas salen de
          elementos de esta app marcados con ese nivel, así que la dificultad es parecida,
          pero ningún certificado de aquí está oficialmente reconocido.`)}
        </p>
        <p style="font-size:13px;color:var(--gray-text)">${Lang.s("We only offer levels we can back with tagged questions: A1, A2, B1 and B2. No C1/C2 yet — there aren't enough tagged items to make them honest.",
                                                                  "Solo ofrecemos niveles que podemos respaldar con preguntas etiquetadas: A1, A2, B1 y B2. Todavía no hay C1/C2 — no hay suficientes elementos etiquetados para hacerlos honestos.")}</p>
      </div>

      ${levels.length ? `
      <div style="font-weight:800;margin:0 0 10px">🎯 ${Lang.s("Level practice", "Práctica por niveles")}</div>
      <div class="practice-grid" id="exams-levels">
        ${levels.map(card).join("")}
      </div>` : ""}

      <div style="font-weight:800;margin:16px 0 10px">🧪 ${Lang.s("Topic tests", "Tests por tema")}</div>
      <div class="practice-grid" id="exams-topics">
        ${topics.map(card).join("")}
      </div>

      ${history.length > 0 ? `
      <div class="card" style="margin-top:16px">
        <div style="font-weight:800;margin-bottom:12px">📜 ${Lang.s("Exam history", "Historial de exámenes")}</div>
        <ul class="weak-list cols-3">
          ${history.slice(-10).reverse().map(h => `
            <li>
              <span>${h.icon || "📝"} ${h.title}</span>
              <span style="color:${h.passed ? "var(--green-dark)" : "var(--red-dark)"};font-weight:800">${h.score}/${h.total} ${h.passed ? "✅" : "❌"}</span>
            </li>`).join("")}
        </ul>
      </div>` : ""}
    `;
    main.querySelectorAll("[data-exam]").forEach(b => {
      b.addEventListener("click", async () => {
        const exam = (window.EXAMS || []).find(e => e.id === b.dataset.exam);
        if (!exam) return;
        const go = await Dialog.confirm({
          title: exam.title,
          message: Lang.s(`${exam.count} questions · ${exam.minutes} minutes\nPass score: ${exam.pass}/${exam.count}\n\nTimer starts immediately. No feedback until the end.`,
                          `${exam.count} preguntas · ${exam.minutes} minutos\nNota de aprobado: ${exam.pass}/${exam.count}\n\nEl cronómetro empieza ya. Sin retroalimentación hasta el final.`),
          okLabel: Lang.s("Start", "Empezar"),
          cancelLabel: Lang.s("Cancel", "Cancelar")
        });
        if (go) startSession(Games.buildExam(exam.id), false, { isExam: true, exam });
      });
    });
  }

  // GitHub-style contribution heatmap (last 20 weeks)
  function heatmapHTML() {
    const studied = new Set(Storage.getStudyDates());
    const secs = Storage.studySecondsByDay(); // { "YYYY-MM-DD": seconds }
    const today = new Date();
    // end on the upcoming Saturday so columns are full weeks
    const end = new Date(today);
    end.setDate(end.getDate() + (6 - end.getDay()));
    const weeks = 20;
    const days = weeks * 7;
    const start = new Date(end);
    start.setDate(start.getDate() - days + 1);
    const monthLabels = [];
    let lastMonth = -1;
    let cells = "";
    for (let i = 0; i < days; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const iso = d.toISOString().slice(0, 10);
      const isFuture = d > today;
      // a day counts as studied if a session was completed OR time accrued
      const daySecs = secs[iso] || 0;
      const active = !isFuture && (studied.has(iso) || daySecs > 0);
      const isToday = iso === today.toISOString().slice(0, 10);
      const week = Math.floor(i / 7);
      // month label at top of each column when month changes
      if (d.getDay() === 0) { // Sunday = start of week column
        if (d.getMonth() !== lastMonth) {
          monthLabels[week] = (MONTHS_SHORT[Lang.current()] || MONTHS_SHORT.en)[d.getMonth()];
          lastMonth = d.getMonth();
        } else {
          monthLabels[week] = monthLabels[week] || "";
        }
      }
      const cls = isFuture ? "hm-cell hm-future" : active ? "hm-cell hm-on" : isToday ? "hm-cell hm-today" : "hm-cell hm-off";
      const mins = daySecs > 0 ? Storage.formatStudyTime(daySecs) : "";
      const studiedLabel = Lang.s(" — studied", " — estudiado");
      cells += `<div class="${cls}" title="${iso}${active ? studiedLabel : ""}${mins ? " · " + mins : ""}"></div>`;
    }
    const monthRow = Array.from({ length: weeks }, (_, w) => `<div class="hm-month">${monthLabels[w] || ""}</div>`).join("");
    const todayIso = today.toISOString().slice(0, 10);
    const todaySecs = secs[todayIso] || 0;
    return `
      <div class="heatmap">
        <div class="hm-months">${monthRow}</div>
        <div class="hm-grid">${cells}</div>
        <div class="hm-legend">
          <span>${Lang.s("Less", "Menos")}</span>
          <span class="hm-cell hm-off"></span>
          <span class="hm-cell hm-on"></span>
          <span>${Lang.s("More", "Más")}</span>
        </div>
        ${todaySecs > 0 ? `<div class="hm-today-time">${Lang.s(`⏱ Today: ${Storage.formatStudyTime(todaySecs)}`, `⏱ Hoy: ${Storage.formatStudyTime(todaySecs)}`)}</div>` : ""}
      </div>`;
  }

  // ---------- Daily words: 5 a day + endless practice ----------
  function viewWords() {
    const plan = Storage.dwPlan();
    const deck = window.DAILY_WORDS || [];
    const byId = id => deck.find(x => x.id === id);
    const st = plan.states || {};
    const answeredToday = id => !!(st[id] && st[id].last === plan.date);
    const done = plan.doneToday;
    const pending = plan.pendingDaily.length;
    const pct = plan.deckSize ? Math.round((plan.known / plan.deckSize) * 100) : 0;
    const todayWords = plan.dailyIds.map(byId).filter(Boolean);
    const failedWords = plan.failedIds.map(byId).filter(Boolean);

    // BEFORE the test today's five are on screen but LOCKED: the row shows
    // neither the word nor its meaning, so the test cannot turn into
    // copy-paste. Words noted on earlier days are already known territory
    // and stay fully visible — only a still-pending word of today hides.
    const pendingToday = id => plan.pendingDaily.indexOf(id) !== -1;
    // Asked on an earlier day too → ❗ so the learner can see why the app is
    // repeating a word (report [9]: "esta palabra te la pregunté ya ayer").
    const repeatMark = id => st[id] && st[id].prevLast
      ? ` <span title="${Lang.s(`Already asked on ${st[id].prevLast} — you didn't know it yet`, `Ya te la preguntaron el ${st[id].prevLast} — no la tenías sabida`)}">❗</span>`
      : "";
    const lockedRow = `
      <li class="dw-hidden">
        <span>${Lang.s("🔒 Word of the day · hidden until you answer it", "🔒 Palabra de hoy · oculta hasta responderla")}</span>
        <span style="text-align:right;white-space:nowrap;font-size:13px;font-weight:800;color:var(--gray-text)">⏳</span>
      </li>`;
    const wordRow = (w, showFails) => pendingToday(w.id) ? lockedRow : `
      <li>
        <span>
          <b>${w.en}</b><button type="button" class="btn-opt-audio dw-say" data-say="${esc(w.en)}" title="Escuchar / Listen">${Games.SPEAKER_SVG}</button>${w.work ? ` <span title="${Lang.s("work word", "palabra de trabajo")}">💼</span>` : ""}
          <span style="font-size:12px;color:var(--gray-text)"> · ${Lang.s(POS_EN[w.pos] || w.posEs, w.posEs)}</span>
          <br><span style="color:var(--green-dark);font-weight:700">${w.es}</span>
        </span>
        <span style="text-align:right;white-space:nowrap;font-size:13px;font-weight:800;color:${
          showFails ? "var(--gray-text)"
          : answeredToday(w.id) ? (st[w.id] && st[w.id].s >= 1 ? "var(--green-dark)" : "var(--red)")
          : "var(--gray-text)"}">${
          showFails ? `${st[w.id] ? st[w.id].f : 0} ✗`
          : answeredToday(w.id) ? (st[w.id] && st[w.id].s >= 1 ? "✅" : "❌")
          : "⏳"}${showFails ? "" : repeatMark(w.id)}
        </span>
      </li>`;

    main.innerHTML = `
      <div class="section-title">📆 ${Lang.s("Daily words", "Palabras del día")}</div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div>
            <div style="font-weight:800;font-size:17px">${Lang.s(`Day ${plan.dayNum}`, `Día ${plan.dayNum}`)}</div>
            <div style="color:var(--gray-text);font-size:14px">${Lang.s(`${plan.known} known of ${plan.deckSize} · ${plan.asked} asked`, `${plan.known} sabidas de ${plan.deckSize} · ${plan.asked} preguntadas`)}</div>
          </div>
          <div style="color:var(--gray-text);font-size:14px;text-align:right">${Lang.s(`Tomorrow: ${plan.tomorrowFailed} failed + ${plan.tomorrowNew} new`, `Mañana: ${plan.tomorrowFailed} falladas + ${plan.tomorrowNew} nuevas`)}</div>
        </div>
        <div style="background:var(--gray-border,#eee);border-radius:8px;height:10px;margin-top:12px;overflow:hidden">
          <div style="height:100%;width:${pct}%;background:var(--green);border-radius:8px"></div>
        </div>
        <div style="font-size:12px;color:var(--gray-text);margin-top:6px">${Lang.s(
          `${pct}% known · right answer → forgotten forever; wrong → noted and back tomorrow`,
          `${pct}% sabido · aciertas → se olvida para siempre; fallas → se anota y vuelve mañana`)}</div>
      </div>

      ${!done ? `
      <div class="card text-center" style="padding:24px">
        <div style="font-size:34px;margin-bottom:6px">🎯</div>
        <div style="font-weight:800;font-size:17px;margin-bottom:6px">${Lang.s(
          `${pending} ${pending === 1 ? "word" : "words"} ${pending === 1 ? "is waiting" : "are waiting"} for you`,
          `${pending} ${pending === 1 ? "palabra" : "palabras"} ${pending === 1 ? "te espera" : "te esperan"}`)}</div>
        <p style="color:var(--gray-text);font-size:14px;margin-bottom:16px">${Lang.s(
          "No tricks: today's words show up below locked — no word, no meaning — until you answer each one in the test. Type the Spanish meaning.",
          "Sin trampas: las de hoy salen aquí abajo cerradas —sin palabra ni significado— hasta que respondas cada una en el test. Teclea el significado en español.")}</p>
        <button class="btn-start" id="btn-dw-start" style="margin:0 auto">${Lang.s("Start", "Empezar")}</button>
      </div>` : `
      <div class="card text-center" style="padding:24px">
        <div style="font-size:34px;margin-bottom:6px">✅</div>
        <div style="font-weight:800;font-size:17px;margin-bottom:6px">${Lang.s("Today's words completed", "Las de hoy completadas")}</div>
        <p style="color:var(--gray-text);font-size:14px">${Lang.s(
          `Tomorrow: ${plan.tomorrowFailed} failed + ${plan.tomorrowNew} new. Great job!`,
          `Mañana tocan ${plan.tomorrowFailed} falladas + ${plan.tomorrowNew} nuevas. ¡Buen trabajo!`)}</p>
      </div>`}

      <div class="card">
        <div style="font-weight:800;margin-bottom:4px">🎯 ${Lang.s("Today's words", "Las de hoy")}</div>
        ${done
          ? `<p style="color:var(--gray-text);font-size:13.5px;margin-bottom:10px">${Lang.s(
              "Today's words already answered: you can review them here with their meaning.",
              "Las de hoy ya respondidas: aquí puedes repasarlas con su significado.")}</p>`
          : `<p style="color:var(--gray-text);font-size:13.5px;margin-bottom:10px">${Lang.s(
              `${pending} of ${todayWords.length} unanswered. Each one shows up hidden and is revealed when you answer it in the test.`,
              `${pending} sin responder de ${todayWords.length}. Cada una aparece oculta y se descubre al responderla en el test.`)}</p>`}
        <ul class="weak-list cols-3" id="dw-today-list">${todayWords.map(w => wordRow(w, false)).join("")}</ul>
      </div>

      <div class="card text-center" style="padding:24px">
        <div style="font-size:34px;margin-bottom:6px">♾️</div>
        <div style="font-weight:800;font-size:17px;margin-bottom:6px">${Lang.s("Endless practice", "Práctica infinita")}</div>
        <p style="color:var(--gray-text);font-size:14px;margin-bottom:16px">${Lang.s(
          "From the most used word to the least, until you get tired. The ones you get right disappear forever; the ones you miss are noted. Press ✕ whenever you want to stop — you keep your XP.",
          "De la palabra más usada a la menos, hasta que te canses. Las que aciertas desaparecen para siempre; las que fallas se anotan. Pulsa ✕ cuando quieras parar — te llevas tu XP.")}</p>
        ${Storage.infiniteCount() > 0 ? `<div style="font-size:13.5px;margin:-8px 0 16px;color:var(--gray-text)">${Lang.s(
          `You have <b style="color:var(--purple)">♾️ ${Storage.infiniteCount()}</b> words practiced — the counter does not reset when you leave.`,
          `Llevas <b style="color:var(--purple)">♾️ ${Storage.infiniteCount()}</b> palabras practicadas — el contador no se reinicia al salir.`)}</div>` : ""}
        <button class="btn-start" id="btn-dw-infinite" style="margin:0 auto;background:var(--purple)">${Lang.s("Keep going with words", "Seguir con palabras")}</button>
      </div>

      <div class="card">
        <div style="font-weight:800;margin-bottom:4px">🔁 ${Lang.s("Words from earlier days", "Palabras de días anteriores")}</div>
        ${failedWords.length === 0
          ? `<p style="color:var(--gray-text);font-size:13.5px">${Lang.s(
              "None missed: everything you have touched you already know. 🎉",
              "Ninguna fallada: todo lo que has tocado ya lo sabes. 🎉")}</p>`
          : `<p style="color:var(--gray-text);font-size:13.5px;margin-bottom:10px">${done
              ? Lang.s("You still don't know these: they come back tomorrow and you can study them here.",
                       "Estas todavía no te las sabes: vuelven mañana y aquí puedes estudiarlas.")
              : Lang.s(`${plan.failedIds.length} noted. Earlier days are already visible; today's stay hidden until the test.`,
                       `${plan.failedIds.length} anotadas. Las de días anteriores ya se ven; las de hoy siguen ocultas hasta el test.`)}</p>
             <ul class="weak-list cols-3" id="dw-failed-list"></ul>
             <div class="dw-pager" id="dw-failed-pager" hidden>
               <button class="btn-more" id="dw-failed-more">⬇️ ${Lang.s("See more", "Ver más")}</button>
               <span id="dw-failed-shown" style="font-size:12.5px;color:var(--gray-text)"></span>
               <span id="dw-failed-done" style="display:none;font-size:12.5px;color:var(--gray-text)">✅ ${Lang.s("No more words", "No hay más palabras")}</span>
             </div>`}
      </div>
    `;

    // Page the failed list: 60 rows, then "See more" appends the rest —
    // never a flat cut hiding the tail of a 1200-word deck, and never a
    // re-render that would drag the reader back to the top.
    if (failedWords.length > 0) {
      const list = document.getElementById("dw-failed-list");
      list.innerHTML = failedWords.slice(0, LIST_PAGE).map(w => wordRow(w, true)).join("");
      bindPager({
        list, listId: "dw-failed-list",
        shownId: "dw-failed-shown", moreId: "dw-failed-more",
        doneId: "dw-failed-done", pagerId: "dw-failed-pager",
        total: failedWords.length, start: LIST_PAGE,
        render: i => failedWords.slice(i, i + LIST_PAGE).map(w => wordRow(w, true)).join(""),
        onAppend: root => root.querySelectorAll("[data-say]").forEach(b => {
          b.addEventListener("click", () => Speech.speak(b.dataset.say));
        }),
      });
    }

    const btn = document.getElementById("btn-dw-start");
    // every word in the lists can be heard (the words themselves, US voice)
    main.querySelectorAll(".weak-list [data-say]").forEach(b => {
      b.addEventListener("click", () => Speech.speak(b.dataset.say));
    });
    if (btn) btn.addEventListener("click", () => {
      const qs = Games.buildDailyWords(Storage.dwPlan());
      if (qs.length) startSession(qs, false);
    });

    const btnInf = document.getElementById("btn-dw-infinite");
    if (btnInf) btnInf.addEventListener("click", () => {
      const qs = Games.buildDailyWordsFromIds(Storage.dwNextBatch(5));
      if (!qs.length) {
        Dialog.alert({
          title: Lang.s("Nothing to practice today", "Nada que practicar hoy"),
          message: Lang.s("No words left to ask today: come back tomorrow.",
                          "No quedan palabras por preguntar hoy: vuelve mañana.")
        });
        return;
      }
      startSession(qs, false, { infinite: true });
    });
  }

  function viewStats() {
    const data = Storage.load();
    const stats = data.itemStats || {};
    const totalAnswers = Object.values(stats).reduce((a, s) => a + s.correct + s.wrong, 0);
    const totalCorrect = Object.values(stats).reduce((a, s) => a + s.correct, 0);
    const acc = totalAnswers ? Math.round((totalCorrect / totalAnswers) * 100) : 0;
    const isAdm = !!(CloudSync.isAdmin && CloudSync.isAdmin());
    main.innerHTML = `
      <div class="section-title">${Lang.s("Your stats", "Tus estadísticas")}</div>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-value">${data.xp || 0}</div><div class="stat-label">${Lang.s("Total XP", "XP total")}</div></div>
        <div class="stat-card"><div class="stat-value">🔥 ${data.streak || 0}</div><div class="stat-label">${Lang.s("Day streak", "Racha de días")}</div></div>
        <div class="stat-card"><div class="stat-value">${data.lessonsCompleted || 0}</div><div class="stat-label">${Lang.s("Lessons done", "Lecciones hechas")}</div></div>
        <div class="stat-card"><div class="stat-value">${data.practicedCount || 0}</div><div class="stat-label">${Lang.s("Practice sessions", "Sesiones de práctica")}</div></div>
        <div class="stat-card"><div class="stat-value">${totalAnswers}</div><div class="stat-label">${Lang.s("Total answers", "Respuestas totales")}</div></div>
        <div class="stat-card"><div class="stat-value">${acc}%</div><div class="stat-label">${Lang.s("Accuracy", "Precisión")}</div></div>
        <div class="stat-card"><div class="stat-value" style="font-size:24px">⏱ ${Storage.formatStudyTime(Storage.studySeconds(), { short: true })}</div><div class="stat-label">${Lang.s("Study time", "Tiempo de estudio")}</div></div>
      </div>
      <div class="card">
        <div style="font-weight:800;margin-bottom:4px">📅 ${Lang.s("Study activity", "Actividad de estudio")}</div>
        <p style="color:var(--gray-text);font-size:13px;margin-bottom:12px">${Lang.s("Last 20 weeks. Each square is a day — darker = you studied.",
                                                                                    "Últimas 20 semanas. Cada cuadrado es un día — más oscuro = estudiaste.")}</p>
        ${heatmapHTML()}
      </div>
      <div class="card">
        <div style="font-weight:800;margin-bottom:12px">${Lang.s("Content loaded", "Contenido cargado")}</div>
        <ul class="weak-list cols-3">
          <li><span>${Lang.s("Grammar exercises", "Ejercicios de gramática")}</span><span>${window.GRAMMAR.length}</span></li>
          <li><span>${Lang.s("False friends", "Falsos amigos")}</span><span>${window.FALSE_FRIENDS.length}</span></li>
          <li><span>${Lang.s("Phrasal verbs", "Verbos frasales")}</span><span>${window.PHRASAL_VERBS.length}</span></li>
          <li><span>${Lang.s("Connectors", "Conectores")}</span><span>${window.CONNECTORS.length}</span></li>
          <li><span>${Lang.s("Tech vocabulary", "Vocabulario técnico")}</span><span>${window.TECH_VOCAB.length}</span></li>
          <li><span>${Lang.s("Your Stack (Next/Nest/Prisma/Stripe)", "Tu stack (Next/Nest/Prisma/Stripe)")}</span><span>${window.TECH_STACK.length}</span></li>
          <li><span>${Lang.s("Daily Life US", "Daily Life US")}</span><span>${window.DAILY_LIFE.length}</span></li>
          <li><span>${Lang.s("Meeting dialogues", "Diálogos de reuniones")}</span><span>${window.MEETINGS.length}</span></li>
          <li><span>${Lang.s("Listening phrases", "Frases de listening")}</span><span>${window.LISTENING.length}</span></li>
          <li><span>${Lang.s("Interview questions", "Preguntas de entrevista")}</span><span>${window.INTERVIEW.length}</span></li>
          <li><span>${Lang.s("Reading texts", "Textos de lectura")}</span><span>${window.READING.length}</span></li>
          <li><span>${Lang.s("Numbers/dates", "Números/fechas")}</span><span>${window.NUMBERS_DATES.length}</span></li>
          <li><span>${Lang.s("HR vocabulary", "Vocabulario de RR. HH.")}</span><span>${window.HR_VOCAB.length}</span></li>
          <li><span>${Lang.s("Pronunciation sounds", "Sonidos de pronunciación")}</span><span>${window.PRON.vowels.length + window.PRON.consonants.length}</span></li>
          <li><span>${Lang.s("Fast speech (gonna, wanna…)", "Habla rápida (gonna, wanna…)")}</span><span>${window.REDUCTIONS.length}</span></li>
        </ul>
      </div>
      ${isAdm ? `
      <div class="card">
        <div style="font-weight:800;margin-bottom:8px">💾 ${Lang.s("Sync your progress", "Sincronizar tu progreso")}</div>
        <p style="color:var(--gray-text);font-size:13px;margin-bottom:12px;line-height:1.5">
          ${Lang.s("Admin backup: <b>Export</b> a file on one device, then <b>Import</b> it on the other. Regular users don't need this — progress follows the account.",
                   "Respaldo del admin: <b>Exporta</b> un archivo en un dispositivo e <b>Importa</b>lo en el otro. Los usuarios normales no lo necesitan — el progreso sigue a la cuenta.")}
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
          <button class="btn-check" id="btn-export" style="background:var(--blue);max-width:200px;flex:1">⬇️ ${Lang.s("Export progress", "Exportar progreso")}</button>
          <button class="btn-check" id="btn-import" style="background:var(--green);max-width:200px;flex:1">⬆️ ${Lang.s("Import progress", "Importar progreso")}</button>
        </div>
        <input type="file" id="import-file" accept=".json" style="display:none">
      </div>` : ""}
      ${CloudSync.syncCardHTML()}
      <div class="card">
        <div style="font-weight:800;margin-bottom:8px">🚨 ${Lang.s("Reports", "Reportes")}</div>
        ${isAdm ? `
        <p style="color:var(--gray-text);font-size:13px;margin-bottom:12px;line-height:1.55">
          ${Lang.s("Every report sent by users lands here — with the statement, the options and what the audio said next to the written text. Download the markdown file whenever you want to review them.",
                   "Cada reporte que envían los usuarios llega aquí — con el enunciado, las opciones y lo que suena junto a lo escrito. Descarga el archivo markdown cuando quieras revisarlos.")}
        </p>
        <div class="report-actions">
          <button class="report-btn" id="rep-new">⚠️ ${Lang.s("New report", "Nuevo reporte")}</button>
          <button class="report-btn primary" id="rep-dl">📥 ${Lang.s("Download all", "Descargar todos")} (<span id="rep-count">0</span>)</button>
          <button class="report-btn ghost" id="rep-clear">🗑 ${Lang.s("Clear", "Borrar")}</button>
        </div>
        ` : `
        <p style="color:var(--gray-text);font-size:13px;margin-bottom:12px;line-height:1.55">
          ${Lang.s("Something sounds off — a weird translation, audio that doesn't match the text? Tap below, write it, done.",
                   "¿Algo suena raro — una traducción rara o un audio que no coincide con lo escrito? Pulsa abajo, escríbelo y listo.")}
        </p>
        <div class="report-actions">
          <button class="report-btn primary" id="rep-new">⚠️ ${Lang.s("Report a problem", "Reportar un problema")}</button>
        </div>
        `}
      </div>
      <div class="card text-center">
        <button class="btn-check" id="btn-reset" style="background:var(--red);max-width:240px;margin:0 auto">${Lang.s("Reset progress", "Reiniciar progreso")}</button>
      </div>
    `;
    const repCount = document.getElementById("rep-count");
    if (repCount) repCount.textContent = Reports.count();
    const repNew = document.getElementById("rep-new");
    if (repNew) repNew.addEventListener("click", () => Reports.open({
      onSaved: () => {
        const c = document.getElementById("rep-count");
        if (c) c.textContent = Reports.count();
      }
    }));
    const repDl = document.getElementById("rep-dl");
    if (repDl) repDl.addEventListener("click", () => {
      if (Reports.downloadAll()) Reports.toast(Lang.s("✓ File downloaded: ", "✓ Archivo descargado: ") + Reports.FILENAME);
      else Reports.toast(Lang.s("No reports yet", "Todavía no hay informes"));
    });
    const repClear = document.getElementById("rep-clear");
    if (repClear) repClear.addEventListener("click", async () => {
      if (!Reports.count()) { Reports.toast("No hay informes"); return; }
      const go = await Dialog.confirm({
        title: Lang.s("Delete all saved reports", "Borrar todos los reportes guardados"),
        message: Lang.s("Delete all saved reports? They are removed from this device and from the cloud on the next sync.",
                        "¿Borrar todos los reportes guardados? Se eliminan de este dispositivo y de la nube en la próxima sincronización."),
        okLabel: Lang.s("Delete", "Borrar"),
        cancelLabel: Lang.s("Cancel", "Cancelar")
      });
      if (go) { Reports.clear(); viewStats(); }
    });
    document.getElementById("btn-reset").addEventListener("click", async () => {
      const go = await Dialog.confirm({
        title: Lang.s("Reset progress", "Reiniciar progreso"),
        message: Lang.s("Reset all XP, streak and stats?", "¿Reiniciar todo el XP, la racha y las estadísticas?"),
        okLabel: Lang.s("Reset", "Reiniciar"),
        cancelLabel: Lang.s("Cancel", "Cancelar")
      });
      if (go) {
        Storage.reset();
        refreshHeader();
        viewStats();
      }
    });

    // Export: download all progress as JSON (the FULL payload — notes,
    // profile and the clear marker included — so an export from the old
    // site carries everything into the new account). Admin-only card.
    const btnExport = document.getElementById("btn-export");
    if (btnExport) btnExport.addEventListener("click", () => {
      const theme = localStorage.getItem("englishCoach.theme");
      const payload = Object.assign({}, CloudSync.buildPayload(), {
        exportedAt: new Date().toISOString(),
        theme: theme || "light"
      });
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "english-coach-progress-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      URL.revokeObjectURL(url);
    });

    // Import: load progress from a JSON file
    const btnImport = document.getElementById("btn-import");
    if (btnImport) btnImport.addEventListener("click", () => {
      document.getElementById("import-file").click();
    });
    const importFile = document.getElementById("import-file");
    if (importFile) importFile.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const payload = JSON.parse(reader.result);
          if (payload.app !== "english-coach" || !payload.progress) {
            await Dialog.alert({
              title: Lang.s("Not a progress file", "No es un archivo de progreso"),
              message: Lang.s("This doesn't look like a valid English Coach progress file.",
                              "Esto no parece un archivo de progreso válido de English Coach.")
            });
            return;
          }
          const go = await Dialog.confirm({
            title: Lang.s("Import progress", "Importar progreso"),
            message: Lang.s("Import progress? This will REPLACE your current progress on this device.",
                            "¿Importar progreso? Esto REEMPLAZA tu progreso actual en este dispositivo."),
            okLabel: Lang.s("Import", "Importar"),
            cancelLabel: Lang.s("Cancel", "Cancelar")
          });
          if (!go) return;
          localStorage.setItem("englishCoach.v1", JSON.stringify(payload.progress));
          // placement / exams / daily words / reports merge, never clobber
          CloudSync.applyPayload(payload);
          if (payload.theme) localStorage.setItem("englishCoach.theme", payload.theme);
          applyTheme();
          refreshHeader();
          await Dialog.alert({
            title: Lang.s("Progress imported", "Progreso importado"),
            message: Lang.s(`Progress imported! XP: ${payload.progress.xp || 0} · Streak: ${payload.progress.streak || 0}`,
                            `¡Progreso importado! XP: ${payload.progress.xp || 0} · Racha: ${payload.progress.streak || 0}`)
          });
          // push the import to the account right away — don't wait for the
          // next page load's boot sync
          if (window.CloudSync && typeof CloudSync.sync === "function") {
            CloudSync.sync().catch(() => { /* next bootSync retries */ });
          }
          viewStats();
        } catch (err) {
          await Dialog.alert({ title: Lang.s("Could not read the file", "No se pudo leer el archivo"),
            message: Lang.s(`Could not read the file: ${err.message}`, `No se pudo leer el archivo: ${err.message}`) });
        }
      };
      reader.readAsText(file);
      e.target.value = ""; // allow re-importing same file
    });

    // bind the account/cloud card
    CloudSync.bindSyncCard();

    // admin: the developer's feed of every user's reports (role = admin,
    // set in the database after the first sign-in)
    if (CloudSync.isAdmin && CloudSync.isAdmin()) {
      const adminCard = document.createElement("div");
      adminCard.className = "card";
      adminCard.innerHTML = `
        <div style="font-weight:800;margin-bottom:6px">👑 Admin</div>
        <p style="color:var(--gray-text);font-size:13px;margin-bottom:10px;line-height:1.5">
          ${Lang.s("Reports sent by <b>all users</b> — the feed to improve the app.",
                   "Reportes enviados por <b>todos los usuarios</b> — el feed para mejorar la app.")}
        </p>
        <button class="btn-check" id="btn-admin-reports" style="background:var(--orange);max-width:300px;display:block;margin:0 auto">📋 ${Lang.s("Read every user's report", "Lee los reportes de todos los usuarios")}</button>`;
      main.appendChild(adminCard);
      adminCard.querySelector("#btn-admin-reports")
        .addEventListener("click", () => navigate("admin-reports"));

      // Usage metrics: first-party `events` rows (cookie-free, RLS-scoped),
      // rendered here for the admin only, with a CSV export for spreadsheets.
      const usageCard = document.createElement("div");
      usageCard.className = "card";
      usageCard.innerHTML = `
        <div style="font-weight:800;margin-bottom:6px">📊 ${Lang.s("Usage (last 7 days)", "Uso (últimos 7 días)")}</div>
        <div id="usage-body" style="font-size:13px;color:var(--gray-text)">${Lang.s("Loading…", "Cargando…")}</div>
        <button class="btn-check" id="btn-usage-csv" style="background:var(--blue);max-width:300px;display:none;margin-top:10px">⬇️ ${Lang.s("Download CSV", "Descargar CSV")}</button>`;
      main.appendChild(usageCard);
      if (window.Backend && typeof Backend.adminEventsSince === "function") {
        const since7 = new Date(Date.now() - 7 * 86400000).toISOString();
        const since1 = new Date(Date.now() - 86400000).toISOString();
        Promise.all([Backend.adminEventsSince(since7), Backend.adminAiUsageSince(since1)])
          .then(function (res) {
            const events = (res[0] && res[0].data) || [];
            const usage = (res[1] && res[1].data) || [];
            const users = new Set(events.map(e => e.owner_id)).size;
            const sessions = events.filter(e => e.name === "session_finish").length;
            const grades7 = events.filter(e => e.name === "ai_grade").length;
            const logins = events.filter(e => e.name === "login").length;
            const bodyEl = document.getElementById("usage-body");
            if (bodyEl) {
              bodyEl.innerHTML = `
                <div style="display:flex;gap:14px;flex-wrap:wrap;font-weight:700;color:var(--text)">
                  <span>👥 ${users} ${Lang.s("active users", "usuarios activos")}</span>
                  <span>🔐 ${logins} ${Lang.s("logins", "accesos")}</span>
                  <span>🎓 ${sessions} ${Lang.s("sessions", "sesiones")}</span>
                  <span>🤖 ${grades7} ${Lang.s("AI grades (7d)", "notas IA (7d)")}</span>
                  <span>🗓️ ${usage.length} ${Lang.s("AI grades today", "notas IA hoy")}</span>
                </div>`;
            }
            // CSV: one row per day, one column per event name
            const byDay = {};
            events.forEach(e => {
              const d = String(e.created_at).slice(0, 10);
              byDay[d] = byDay[d] || {};
              byDay[d][e.name] = (byDay[d][e.name] || 0) + 1;
            });
            const names = Array.from(new Set(events.map(e => e.name))).sort();
            const csv = ["date," + names.join(",")].concat(
              Object.keys(byDay).sort().map(d => d + "," + names.map(n => byDay[d][n] || 0).join(","))
            ).join("\n");
            const btn = document.getElementById("btn-usage-csv");
            if (btn && events.length) {
              btn.style.display = "block";
              btn.addEventListener("click", () => {
                const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "english-coach-usage.csv";
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 2000);
              });
            }
          })
          .catch(() => {
            const bodyEl = document.getElementById("usage-body");
            if (bodyEl) bodyEl.textContent = Lang.s("Could not load metrics.", "No se pudieron cargar las métricas.");
          });
      } else {
        const bodyEl = usageCard.querySelector("#usage-body");
        if (bodyEl) bodyEl.textContent = Lang.s("No backend connected.", "Sin backend conectado.");
      }
    }
  }

  // ---------- admin: every user's reports (role = admin in the database) ----------
  async function viewAdminReports() {
    main.innerHTML = `
      <div class="section-title">📋 ${Lang.s("All users' reports", "Reportes de todos los usuarios")}</div>
      <div id="admin-reports-list"><div class="card">${Lang.s("Loading…", "Cargando…")}</div></div>
      <div class="card text-center">
        <button class="btn-check" id="btn-admin-back" style="background:var(--blue);max-width:200px">${Lang.s("← Back to stats", "← Volver a estadísticas")}</button>
      </div>`;
    document.getElementById("btn-admin-back").addEventListener("click", () => navigate("stats"));
    const b = window.Backend && window.Backend.available() ? window.Backend : null;
    const wrap = document.getElementById("admin-reports-list");
    if (!b) { wrap.innerHTML = '<div class="card">No backend configured.</div>'; return; }
    try {
      const { data, error } = await b.listReports(200);
      if (error) {
        wrap.innerHTML = '<div class="card">' + Lang.s("Error loading reports: ", "Error al cargar los reportes: ") +
          esc(error.message || error.code || "") + '</div>';
        return;
      }
      if (!data || !data.length) {
        wrap.innerHTML = '<div class="card">' + Lang.s("No reports yet.", "Aún no hay reportes.") + '</div>';
        return;
      }
      wrap.innerHTML = data.map(r => {
        const p = (r && r.payload) || {};
        const c = p.ctx || {};
        const when = r.created_at ? String(r.created_at).slice(0, 16).replace("T", " ") : "";
        const owner = r.owner_id ? String(r.owner_id).slice(0, 8) + "…" : "";
        const line = (label, val) => val
          ? `<div style="font-size:13px;margin-top:4px"><b>${label}:</b> ${esc(String(val).slice(0, 400))}</div>`
          : "";
        return `
          <div class="card" style="text-align:left">
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:4px">
              <b>${esc(when)} · ${esc(p.category || "report")}</b>
              <span style="font-size:12px;color:var(--gray-text)">${esc(owner)}</span>
            </div>
            ${line("Q", c.prompt)}
            ${line(Lang.s("Heard", "Oído"), c.sentence)}
            ${line("Feedback", c.feedback)}
            ${line("Note", p.note)}
          </div>`;
      }).join("");
    } catch (e) {
      wrap.innerHTML = '<div class="card">Error: ' + esc(e.message || e) + '</div>';
    }
  }

  // ---------- session runner ----------
  let examTimer = null;

  function startSession(questions, isDaily, opts) {
    if (!questions || questions.length === 0) return;
    const isExam = !!(opts && opts.isExam);
    session = {
      questions, idx: 0, live: 0, correct: 0, xp: 0,
      isDaily: !!isDaily, answerState: null, wrongItems: [],
      results: {},
      isPlacement: !!(opts && opts.isPlacement),
      isExam,
      exam: opts && opts.exam ? opts.exam : null,
      examAnswers: [],
      infinite: !!(opts && opts.infinite), // endless practice: keeps pulling words
      answeredCount: 0
    };
    overlay.classList.remove("hidden");
    document.body.classList.add("no-scroll"); // the page behind must not move
    Storage.startStudyTimer(); // count the time spent on this lesson
    if (window.Analytics) Analytics.event("session_start", { daily: !!isDaily, n: questions.length });
    progressTrack.classList.toggle("hidden", session.infinite); // no finish line to show
    updatePrevBtn();
    if (isExam && session.exam) {
      startExamTimer(session.exam.minutes);
    } else {
      heartsEl.textContent = session.infinite ? `♾️ ${Storage.infiniteCount()}` : "⭐ 0";
    }
    renderCurrent();
  }

  function startExamTimer(minutes) {
    clearInterval(examTimer);
    let remaining = minutes * 60;
    const tick = () => {
      if (!session || !session.isExam) { clearInterval(examTimer); return; }
      const m = Math.floor(remaining / 60);
      const s = remaining % 60;
      heartsEl.innerHTML = `<span style="color:${remaining < 60 ? "var(--red)" : "var(--blue)"}">⏱ ${m}:${String(s).padStart(2, "0")}</span>`;
      if (remaining <= 0) {
        clearInterval(examTimer);
        // time's up — finish with whatever was answered
        finishSession();
        return;
      }
      remaining--;
    };
    tick();
    examTimer = setInterval(tick, 1000);
  }

  function setFooter(mode, opts) {
    opts = opts || {};
    let html = "";
    if (mode === "check") {
      html = `<button class="btn-check" id="btn-check" ${opts.disabled ? "disabled" : ""}>${Lang.s("Check", "Comprobar")}</button>`;
    } else if (mode === "continue") {
      html = `<button class="btn-continue ${opts.wrong ? "wrong" : ""}" id="btn-continue">${opts.label || Lang.s("Continue", "Continuar")}</button>`;
    } else if (mode === "feedback-continue") {
      html = `
        <div class="feedback">${opts.feedbackHtml || ""}</div>
        <button class="btn-continue ${opts.wrong ? "wrong" : ""}" id="btn-continue">${opts.label || Lang.s("Continue", "Continuar")}</button>`;
    } else if (mode === "none") {
      html = "";
    }
    sessionFooter.className = "session-footer" + (opts.footerClass ? " " + opts.footerClass : "");
    sessionFooter.innerHTML = html;
    bindTranslateButtons(sessionFooter, { from: "en", to: "es" });
  }

  // ---------- feedback (styled icons + correct answer + why) ----------
  const ICON_OK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.6 12.6l4.1 4.1L18.4 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_NO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 7.2l9.6 9.6M16.8 7.2l-9.6 9.6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function trPlaceholder(text, dir) {
    if (!window.Translate || typeof window.Translate.button !== "function" || !text) return "";
    return `<button type="button" class="btn-tr" data-tr-text="${esc(text)}" data-tr-dir="${dir || "en"}" title="Traducir / Translate">${window.Translate.GLOBE_SVG}</button>`;
  }

  function buildFeedback(ok, info) {
    const parts = [
      `<div class="fb-head">
        <span class="fb-badge ${ok ? "fb-ok" : "fb-no"}">${ok ? ICON_OK : ICON_NO}</span>
        <span class="fb-title">${ok ? Lang.s("Correct!", "¡Correcto!") : Lang.s("Not quite", "Casi")}</span>
      </div>`
    ];
    const body = [];
    const same = info.chosen && info.answer &&
      Games.normalize(info.chosen) === Games.normalize(info.answer);
    if (!ok && info.chosen) {
      body.push(`<div class="fb-line"><span class="fb-k">${Lang.s("Your answer", "Tu respuesta")}</span><span class="fb-v fb-bad">${esc(info.chosen)}</span></div>`);
    }
    if (info.answer && !(ok && same)) {
      body.push(`<div class="fb-line"><span class="fb-k">${ok ? Lang.s("Answer", "Respuesta") : Lang.s("Correct answer", "Respuesta correcta")}</span><span class="fb-v">${esc(info.answer)}</span>${trPlaceholder(info.answer, "auto")}</div>`);
    }
    if (info.explanation) {
      let why = `<div class="fb-why">${esc(info.explanation)}`;
      if (!info.explanationEs) why += trPlaceholder(info.explanation, "en");
      why += `</div>`;
      body.push(why);
    }
    if (info.explanationEs) {
      body.push(`<div class="fb-why fb-es">${esc(info.explanationEs)}</div>`);
    }
    if (body.length) parts.push(`<div class="fb-body">${body.join("")}</div>`);
    return parts.join("");
  }

  // Give life to 🌐 placeholders inside HTML strings (footer feedback, dictionary)
  function bindTranslateButtons(root, opts) {
    if (!window.Translate || typeof window.Translate.button !== "function") return;
    root.querySelectorAll(".btn-tr[data-tr-text]").forEach(b => {
      // data-tr-dir="auto" lets the text decide the direction (answers may be
      // English or Spanish); everything else gets the caller's direction
      const fresh = window.Translate.button(b.dataset.trText, b.dataset.trDir === "auto" ? null : (opts || null));
      fresh._trAnchor = b.dataset.trAnchorSel
        ? (b.closest(b.dataset.trAnchorSel) || b.parentElement)
        : b.parentElement;
      b.replaceWith(fresh);
    });
  }

  function lockBodyButtons() {
    sessionBody.querySelectorAll("button").forEach(b => {
      if (TOOL_CLASSES.some(c => b.classList.contains(c))) return;
      b.disabled = true;
    });
  }

  function markOptions(selectedIdx, q) {
    if (selectedIdx === undefined || !q.options) return;
    sessionBody.querySelectorAll(".mc-option").forEach((el, i) => {
      if (q.options[i] && q.options[i].correct) el.classList.add("correct");
      else if (i === selectedIdx) el.classList.add("wrong");
    });
  }

  function returnLabel() {
    return Lang.s(`Return to question ${session.live + 1} →`, `Volver a la pregunta ${session.live + 1} →`);
  }
  function reviewing() {
    return !!session && session.idx < session.live;
  }

  // Re-show an already answered question (previous-question button)
  function applyStoredResult(stored, q, ready) {
    const opts = sessionBody.querySelector(".mc-options");
    if (opts) opts.dataset.locked = "1";
    markOptions(stored.selected, q);
    if (ready && ready.input) {
      ready.input.value = stored.chosen || "";
      ready.input.disabled = true;
      ready.input.classList.add(stored.correct ? "correct" : "wrong");
    }
    lockBodyButtons();
    if (stored.feedbackHtml) {
      setFooter("feedback-continue", {
        feedbackHtml: stored.feedbackHtml,
        wrong: !stored.correct,
        footerClass: stored.correct ? "correct" : "wrong",
        label: session.idx === session.live ? Lang.s("Continue", "Continuar") : returnLabel()
      });
    } else {
      setFooter("continue", {
        label: session.idx === session.live ? Lang.s("Continue", "Continuar") : returnLabel()
      });
    }
  }

  function renderCurrent() {
    const q = session.questions[session.idx];
    const stored = session.results[session.idx];
    progressFill.style.width = (session.live / session.questions.length) * 100 + "%";
    heartsEl.textContent = session.infinite ? `♾️ ${Storage.infiniteCount()}` : `⭐ ${session.correct}`;
    session.answerState = null;
    updatePrevBtn();

    // always start clean — no leftover feedback from the previous question
    setFooter("check", { disabled: true });

    let readyRef = null;
    Games.render(q, sessionBody, (ready) => {
      readyRef = ready;
      if (stored) return; // review mode is applied after render
      session.answerState = ready;

      if (ready.noFeedback) {
        setFooter("continue", { label: reviewing() ? returnLabel() : Lang.s("Got it →", "Lo sé →") });
        return;
      }
      if (ready.isInterview) {
        setFooter("continue", { label: reviewing() ? returnLabel() : Lang.s("Next →", "Siguiente →") });
        return;
      }
      if (ready.isMatch) {
        setFooter("check", { disabled: true });
        const poll = setInterval(() => {
          if (!session) return clearInterval(poll);
          const btn = document.getElementById("btn-check");
          if (!btn) return clearInterval(poll);
          if (ready.isAnswered()) {
            btn.disabled = false;
            clearInterval(poll);
          }
        }, 200);
        return;
      }
      const needsInput = !!ready.input;
      setFooter("check", { disabled: needsInput });
      if (needsInput) {
        ready.input.addEventListener("input", () => {
          const btn = document.getElementById("btn-check");
          if (btn) btn.disabled = !ready.isAnswered();
        });
        ready.input.addEventListener("keydown", e => {
          if (e.key === "Enter") {
            const btn = document.getElementById("btn-check");
            if (btn && !btn.disabled) doCheck();
          }
        });
        setTimeout(() => ready.input.focus(), 100);
      }
    });

    // "no la sé": skip the word instead of typing junk just to fail
    const skipBtn = sessionBody.querySelector("#btn-dw-skip");
    if (skipBtn) skipBtn.addEventListener("click", doSkip);

    if (stored) applyStoredResult(stored, q, readyRef);
    else if (reviewing()) setFooter("continue", { label: returnLabel() });
  }

  function doCheck() {
    if (!session || session.finished) return;
    const q = session.questions[session.idx];
    const ready = session.answerState;
    if (!ready) return;
    if (session.results[session.idx]) return; // already answered (reviewing)
    let result;
    if (ready.check) result = ready.check();
    else if (typeof ready.correct === "boolean") result = { correct: ready.correct, answerText: ready.answerText };
    else return;

    const chosen = ready.selected !== undefined && q.options && q.options[ready.selected]
      ? q.options[ready.selected].text
      : (ready.input ? String(ready.input.value || "").trim() : "");

    lockBodyButtons();
    if (ready.input) ready.input.disabled = true;
    markOptions(ready.selected, q);
    if (ready.input) ready.input.classList.add(result.correct ? "correct" : "wrong");

    if (result.correct) {
      session.correct++;
      session.xp += 10;
    }
    session.answeredCount = (session.answeredCount || 0) + 1;
    if (session.infinite) Storage.addInfinite(1); // lifetime counter, survives leaving
    if (q.itemId && !String(q.itemId).startsWith("match-")) {
      // daily words keep their own day-by-day queue instead of itemStats
      if (q.dw) Storage.dwAnswer(q.itemId, result.correct);
      else Storage.recordAnswer(q.itemId, result.correct);
    }

    const answer = result.answerText || q.answer || "";
    const explanation = result.explanation || q.explanation || "";
    const explanationEs = result.explanationEs || q.explanationEs || "";
    const context = q.sentence || q.text || "";

    // EXAM MODE: record answer, show NO feedback, advance automatically
    if (session.isExam) {
      session.examAnswers.push({
        prompt: q.prompt || q.sentence || q.text || "",
        context,
        chosen,
        correct: result.correct,
        answerText: answer,
        cat: q._examCat || ""
      });
      session.results[session.idx] = { correct: result.correct, selected: ready.selected, chosen };
      if (result.correct) Sfx.tick(); // subtle tick, no reveal
      setFooter("continue", { label: session.idx + 1 >= session.questions.length ? Lang.s("Finish exam", "Terminar examen") : Lang.s("Next →", "Siguiente →") });
      return;
    }

    const feedbackHtml = buildFeedback(result.correct, { chosen, answer, explanation, explanationEs });
    session.results[session.idx] = {
      correct: result.correct,
      selected: ready.selected,
      chosen,
      answerText: answer,
      feedbackHtml,
      footerClass: result.correct ? "correct" : "wrong"
    };

    // normal mode: track wrong items for the end summary
    if (!result.correct) {
      Sfx.wrong();
      session.wrongItems.push({
        prompt: q.prompt || q.sentence || q.text || "",
        context,
        answer,
        chosen,
        explanation
      });
    } else {
      Sfx.correct();
    }

    setFooter("feedback-continue", {
      feedbackHtml,
      wrong: !result.correct,
      footerClass: result.correct ? "correct" : "wrong"
    });
  }

  // "No la sé": identical to pressing Check with an empty box — the word is
  // noted as failed, the correct meaning is shown and no XP is earned. Saves
  // the learner from typing any junk just to get the answer on screen.
  function doSkip() {
    if (!session || session.finished) return;
    const q = session.questions[session.idx];
    if (!q || !q.dw) return; // only the words of the day
    if (session.results[session.idx]) return; // already answered (reviewing)
    const ready = session.answerState;
    if (!ready || !ready.input) return;
    ready.input.value = ""; // no "Your answer" line for a skipped word
    doCheck();
  }

  function doContinue() {
    if (!session || session.finished) return;
    // reviewing an earlier question -> jump back to the live one
    if (session.idx < session.live) {
      session.idx = session.live;
      renderCurrent();
      return;
    }
    session.idx++;
    session.live = session.idx;
    if (session.idx >= session.questions.length) {
      // endless practice: pull the next words until there are none left today
      if (session.infinite) {
        // never re-queue a word this session already has on screen
        const queued = new Set(session.questions.map(q => q.itemId).filter(Boolean));
        const more = Games.buildDailyWordsFromIds(Storage.dwNextBatch(5, null, queued));
        if (more.length) {
          session.questions.push(...more);
          renderCurrent();
          return;
        }
      }
      finishSession();
    } else renderCurrent();
  }

  function goPrev() {
    if (!session || session.finished || session.isExam || session.idx <= 0) return;
    session.idx--;
    renderCurrent();
  }

  function updatePrevBtn() {
    if (!btnPrev) return;
    const show = !!session && !session.isExam && session.idx > 0;
    btnPrev.classList.toggle("hidden", !show);
  }

  // one line of the end-of-lesson "Review these" list: the exact phrase
  // where the learner got confused + the right answer
  function wrongItemHTML(w) {
    const answer = w.answer || w.answerText || "";
    const ctx = w.context && Games.normalize(w.context) !== Games.normalize(w.prompt) ? w.context : "";
    const same = w.chosen && Games.normalize(w.chosen) === Games.normalize(answer);
    return `<li class="rv-item">
      <span class="rv-main">
        <span class="rv-prompt">${esc(w.prompt)}</span>
        ${ctx ? `<span class="rv-ctx">“${esc(ctx)}”</span>` : ""}
        ${w.chosen && !same ? `<span class="rv-yours"><b>You chose:</b> ${esc(w.chosen)}</span>` : ""}
        <span class="rv-fix"><b>Correct:</b> ${esc(answer)}</span>
        ${w.explanation ? `<span class="rv-why">${esc(w.explanation)}</span>` : ""}
      </span>
    </li>`;
  }

  function finishSession() {
    progressFill.style.width = "100%";
    progressTrack.classList.remove("hidden");
    if (session) session.finished = true;
    if (btnPrev) btnPrev.classList.add("hidden");
    Storage.stopStudyTimer(); // the result screen is not study time
    // the endless practice is scored on what was actually answered
    const total = session.infinite ? (session.answeredCount || 0) : session.questions.length;
    const bonus = total > 0 && session.correct === total ? 15 : 0;
    const earned = session.xp + bonus;
    const wasStreakBefore = Storage.load().streak;
    Storage.completeSession(earned, session.isDaily);
    refreshHeader();
    const newStreak = Storage.load().streak;
    if (newStreak > wasStreakBefore && newStreak > 1) Sfx.streak();
    else Sfx.finish();
    if (window.Analytics) {
      Analytics.event("session_finish", { correct: session.correct, total, daily: !!session.isDaily });
    }

    const c = session.correct;

    // EXAM RESULT: certificate + breakdown
    if (session.isExam && session.exam) {
      clearInterval(examTimer);
      const exam = session.exam;
      const result = Games.examResult(c, total, exam.pass);
      // save to history
      const history = JSON.parse(localStorage.getItem("englishCoach.examHistory") || "[]");
      history.push({
        id: exam.id, title: exam.title, icon: exam.icon,
        score: c, total, passed: result.passed, pct: result.pct, grade: result.grade,
        date: new Date().toLocaleDateString(), ts: Date.now()
      });
      localStorage.setItem("englishCoach.examHistory", JSON.stringify(history.slice(-30)));

      // category breakdown
      const byCat = {};
      (session.examAnswers || []).forEach(a => {
        const cat = a.cat || "other";
        if (!byCat[cat]) byCat[cat] = { correct: 0, total: 0 };
        byCat[cat].total++;
        if (a.correct) byCat[cat].correct++;
      });
      const catHtml = Object.entries(byCat).map(([cat, v]) => {
        const pct = Math.round((v.correct / v.total) * 100);
        return `<li>
          <span>${cat.replace(/-/g, " ")}</span>
          <span style="color:${pct >= 70 ? "var(--green-dark)" : pct >= 50 ? "var(--orange)" : "var(--red)"};font-weight:800">${v.correct}/${v.total} (${pct}%)</span>
        </li>`;
      }).join("");

      const wrongReview = (session.examAnswers || []).filter(a => !a.correct).slice(0, 20);

      sessionBody.innerHTML = `
        <div class="result-screen">
          <div class="result-emoji">${result.passed ? "🎓" : "📖"}</div>
          <div class="result-title">${result.passed ? Lang.s("Exam passed!", "¡Examen aprobado!") : Lang.s("Not quite — keep studying", "Casi — sigue estudiando")}</div>
          <div class="result-sub">${exam.title} · ${new Date().toLocaleDateString()}</div>
          <div style="margin:16px 0">
            <div style="display:inline-block;background:${result.passed ? "var(--green)" : "var(--red)"};color:#fff;border-radius:16px;padding:12px 28px;font-size:28px;font-weight:900">${result.grade}</div>
            <div style="margin-top:10px;font-size:18px;font-weight:800">${c}/${total} correct (${result.pct}%)</div>
            <div style="font-size:14px;color:var(--gray-text);margin-top:4px">Pass score: ${exam.pass}/${total}</div>
          </div>
          <div class="card" style="text-align:left;margin:16px 0">
            <div style="font-weight:800;margin-bottom:8px;color:var(--blue-dark)">📊 Breakdown by category</div>
            <ul class="weak-list cols-3">${catHtml}</ul>
          </div>
          ${wrongReview.length > 0 ? `
          <div class="card" style="text-align:left;margin:16px 0;max-height:240px;overflow-y:auto">
            <div style="font-weight:800;margin-bottom:8px;color:var(--red-dark)">📝 Review these ${wrongReview.length}:</div>
            <ul class="weak-list">${wrongReview.map(wrongItemHTML).join("")}</ul>
          </div>` : ""}
          <button class="btn-result" id="btn-done">Continue</button>
        </div>`;
      setFooter("none");
      if (result.passed) Sfx.finish(); else Sfx.wrong();
      document.getElementById("btn-done").addEventListener("click", closeSession);
      return;
    }

    if (session.isPlacement) {
      const result = Games.placementResult(c, total);
      const dateStr = new Date().toLocaleDateString();
      localStorage.setItem("englishCoach.lastPlacement", JSON.stringify({
        level: result.level, label: result.label, advice: result.advice,
        score: c, total, date: dateStr, ts: Date.now()
      }));
      sessionBody.innerHTML = `
        <div class="result-screen">
          <div class="result-emoji">📊</div>
          <div class="result-title">Your estimated level</div>
          <div style="font-size:56px;font-weight:900;color:var(--green);margin:12px 0">${result.level}</div>
          <div style="font-size:18px;font-weight:700;margin-bottom:8px">${result.label}</div>
          <div class="result-sub">You scored ${c} out of ${total}</div>
          <div class="card" style="text-align:left;margin:20px 0">
            <div style="font-weight:800;margin-bottom:8px;color:var(--blue-dark)">📋 Your study plan</div>
            <p style="line-height:1.6;font-size:14px">${result.advice}</p>
          </div>
          <button class="btn-result" id="btn-done">Continue</button>
        </div>`;
      setFooter("none");
      document.getElementById("btn-done").addEventListener("click", closeSession);
      return;
    }

    const emoji = c === total ? "🏆" : c >= total * 0.7 ? "🌟" : c >= total * 0.4 ? "👍" : "💪";
    const title = c === total ? "Perfect!" : c >= total * 0.7 ? "Great job!" : c >= total * 0.4 ? "Good effort!" : "Keep practicing!";
    const wrongHtml = session.wrongItems.length > 0
      ? `<div class="card" style="text-align:left;margin:16px 0;max-height:240px;overflow-y:auto">
          <div style="font-weight:800;margin-bottom:8px;color:var(--red-dark)">📝 Review these ${session.wrongItems.length}:</div>
          <ul class="weak-list">${session.wrongItems.map(wrongItemHTML).join("")}</ul>
        </div>`
      : "";
    sessionBody.innerHTML = `
      <div class="result-screen">
        <div class="result-emoji">${emoji}</div>
        <div class="result-title">${title}</div>
        <div class="result-sub">You got ${c} out of ${total} correct${bonus ? " · +15 perfect bonus" : ""}</div>
        <div class="result-xp">+${earned} XP</div>
        ${wrongHtml}
        <button class="btn-result" id="btn-done">Continue</button>
      </div>`;
    setFooter("none");
    document.getElementById("btn-done").addEventListener("click", closeSession);
  }

  function closeSession() {
    clearInterval(examTimer);
    overlay.classList.add("hidden");
    document.body.classList.remove("no-scroll");
    progressTrack.classList.remove("hidden"); // a quitting endless session hid it
    Storage.stopStudyTimer();
    session = null;
    updatePrevBtn();
    refreshHeader();
    CloudSync.autoSync(); // fire-and-forget push to GitHub Gist
    const active = document.querySelector(".nav-btn.active");
    navigate(active ? active.dataset.view : "home");
  }

  // footer event delegation
  sessionFooter.addEventListener("click", e => {
    if (e.target.id === "btn-check") doCheck();
    if (e.target.id === "btn-continue") doContinue();
  });

  document.getElementById("btn-close-session").addEventListener("click", async () => {
    // the endless practice pays out for everything already answered
    if (session && session.infinite) {
      if (session.answeredCount === 0) { closeSession(); return; }
      const go = await Dialog.confirm({
        title: Lang.s("End practice", "Terminar práctica"),
        message: Lang.s("End practice and see your score?", "¿Terminar la práctica y ver tu nota?"),
        okLabel: Lang.s("End and see score", "Terminar y ver la nota"),
        cancelLabel: Lang.s("Keep practicing", "Seguir practicando")
      });
      if (go) finishSession();
      return;
    }
    const go = await Dialog.confirm({
      title: Lang.s("Quit this session", "Salir de esta sesión"),
      message: Lang.s("Quit this session?", "¿Salir de esta sesión?"),
      okLabel: Lang.s("Quit", "Salir"),
      cancelLabel: Lang.s("Keep going", "Continuar")
    });
    if (go) closeSession();
  });

  // previous question (review what you just answered)
  if (btnPrev) btnPrev.addEventListener("click", goPrev);

  // report a problem: kept in this browser, exported as Markdown for review
  const btnReport = document.getElementById("btn-report");
  if (btnReport) btnReport.addEventListener("click", () => {
    const ctx = Reports.capture();
    if (session) {
      const q = session.questions[session.idx];
      ctx.session = {
        idx: session.idx + 1,
        total: session.questions.length,
        type: q && q.type ? q.type : "?",
        itemId: q && q.itemId ? q.itemId : ""
      };
    }
    Reports.open({ ctx });
  });

  // notepad: the same dialog from the session header and from the top bar
  document.querySelectorAll("[data-open-notes]").forEach(b => {
    b.addEventListener("click", () => { if (window.Notes) Notes.open(); });
  });

  // top-bar stats shortcut
  const statsTopBtn = document.getElementById("btn-stats-top");
  if (statsTopBtn) statsTopBtn.addEventListener("click", () => navigate("stats"));

  // ---------- Ajustes: master volume for voices and sounds ----------
  function openSettings() {
    if (document.getElementById("settings-overlay")) return;
    const cur = Math.round((window.Settings ? Settings.volume() : 1) * 100);
    const overlay = document.createElement("div");
    overlay.id = "settings-overlay";
    overlay.className = "report-overlay";
    overlay.innerHTML = `
      <div class="report-modal" role="dialog" aria-modal="true" aria-label="${Lang.s("Settings", "Ajustes")}">
        <div class="report-head">
          <span class="report-title">⚙️ ${Lang.s("Settings", "Ajustes")}</span>
          <button class="btn-close" data-act="close" title="${Lang.s("Close", "Cerrar")}">✕</button>
        </div>
        <div style="font-size:13.5px;color:var(--gray-text);margin-bottom:10px;text-align:left">
          ${Lang.s("Volume for the spoken voices and the app sounds.",
                   "Volumen de las voces habladas y de los sonidos de la app.")}
        </div>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">
          <span style="font-size:16px">🔈</span>
          <input type="range" id="set-volume" min="0" max="100" value="${cur}" style="flex:1">
          <span id="set-volume-val" style="font-size:13px;font-weight:800;min-width:42px;text-align:right">${cur}%</span>
          <span style="font-size:16px">🔊</span>
        </div>
        <div class="report-actions">
          <button class="report-btn primary" data-act="test">🔊 ${Lang.s("Test", "Probar")}</button>
          <button class="report-btn" data-act="stop">⏹ ${Lang.s("Stop", "Detener")}</button>
          <button class="report-btn ghost" data-act="close">${Lang.s("Done", "Listo")}</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    document.body.classList.add("no-scroll-modal");

    const slider = overlay.querySelector("#set-volume");
    const val = overlay.querySelector("#set-volume-val");
    slider.addEventListener("input", () => {
      const v = Number(slider.value) / 100;
      if (window.Settings) Settings.setVolume(v);
      val.textContent = slider.value + "%";
    });
    overlay.addEventListener("click", e => {
      const act = e.target.getAttribute && e.target.getAttribute("data-act");
      if (!act && e.target === overlay) { close(); return; }
      if (act === "close") { close(); return; }
      if (act === "test") {
        if (window.Speech) Speech.speak(Lang.s("Hello! This is how the voices sound now.",
                                                "¡Hola! Así suenan las voces ahora."));
        if (window.Sfx) Sfx.tick();
      }
      if (act === "stop" && window.Speech) Speech.stopAll();
    });
    function close() {
      overlay.remove();
      document.body.classList.remove("no-scroll-modal");
    }
  }
  const settingsTopBtn = document.getElementById("btn-settings-top");
  if (settingsTopBtn) settingsTopBtn.addEventListener("click", openSettings);

  // ---------- floating pause/stop while anything is being spoken ----------
  const audioCtl = document.createElement("div");
  audioCtl.id = "audio-control";
  audioCtl.className = "audio-control hidden";
  audioCtl.innerHTML =
    `<button id="audio-pause" title="${Lang.s("Pause audio", "Pausar el audio")}">⏸</button>` +
    `<button id="audio-stop" title="${Lang.s("Stop audio", "Detener el audio")}">⏹</button>`;
  document.body.appendChild(audioCtl);
  const audioPauseBtn = document.getElementById("audio-pause");
  const audioStopBtn = document.getElementById("audio-stop");
  audioPauseBtn.addEventListener("click", () => {
    if (!window.Speech) return;
    if (Speech.isPaused()) Speech.resume(); else Speech.pause();
  });
  audioStopBtn.addEventListener("click", () => { if (window.Speech) Speech.stopAll(); });
  // cheap poll: speechSynthesis has no reliable global "done" event across the
  // queued helpers (speak / speakList / speakExamples)
  let lastAudioState = "";
  setInterval(() => {
    if (!window.Speech || typeof speechSynthesis === "undefined") return;
    const active = Speech.isActive();
    audioCtl.classList.toggle("hidden", !active);
    if (!active) return;
    const isP = Speech.isPaused();
    const state = isP ? "paused" : "playing";
    if (state === lastAudioState) return;
    lastAudioState = state;
    audioPauseBtn.textContent = isP ? "▶" : "⏸";
    audioPauseBtn.title = isP
      ? Lang.s("Resume audio", "Reanudar el audio")
      : Lang.s("Pause audio", "Pausar el audio");
  }, 300);

  // ---------- keyboard shortcuts ----------
  document.addEventListener("keydown", e => {
    // ignore if typing in an input (except Enter handled by input listener)
    const inInput = e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA";
    if (overlay.classList.contains("hidden")) return;

    // Enter: check or continue (works even in inputs via bubbling, but input handles its own)
    if (e.key === "Enter" && !inInput) {
      const check = document.getElementById("btn-check");
      const cont = document.getElementById("btn-continue");
      if (cont && !cont.classList.contains("hidden")) {
        cont.click();
        e.preventDefault();
      } else if (check && !check.classList.contains("hidden") && !check.disabled) {
        check.click();
        e.preventDefault();
      }
      return;
    }

    // 1-4: pick MC option
    if (/^[1-4]$/.test(e.key) && !inInput) {
      const opts = sessionBody.querySelectorAll(".mc-option");
      const idx = parseInt(e.key, 10) - 1;
      if (opts[idx] && !opts[idx].disabled) {
        opts[idx].click();
        e.preventDefault();
      }
      return;
    }

    // Space: replay audio for listening questions
    if (e.key === " " && !inInput && session) {
      const q = session.questions[session.idx];
      if (q && (q.type === "listen-mc" || q.type === "listen-type")) {
        Speech.speak(q.text);
        e.preventDefault();
      }
    }
  });

  // ---------- navigation ----------
  // Views other than home need the lazy data pools: the first one waits for
  // DataLoad, every later one is synchronous (pools already in memory).
  function navigate(view) {
    // Notas is a dialog, not a tab: open it and keep the current tab active.
    if (view === "notes") { Notes.open(); return; }
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.view === view));
    const dispatch = () => {
      if (view === "home") viewHome();
      else if (view === "lessons") viewLessons();
      else if (view === "dict") viewDict();
      else if (view === "practice") viewPractice();
      else if (view === "sounds") viewSounds();
      else if (view === "speak") viewSpeak();
      else if (view === "exams") viewExams();
      else if (view === "level") viewLevel();
      else if (view === "words") viewWords();
      else if (view === "review") viewReview();
      else if (view === "stats") viewStats();
      else if (view === "admin-reports") viewAdminReports();
      updateHeaderProfile();
      window.scrollTo(0, 0);
    };
    if (view === "home" || !window.DataLoad || DataLoad.isReady()) { dispatch(); return; }
    DataLoad.ensureAll().then(dispatch, dispatch);
  }

  // Run an action that needs the data pools, waiting for them on first use
  // (home screen buttons: daily lesson and quick-practice cards).
  function withData(fn) {
    return function () {
      if (!window.DataLoad || DataLoad.isReady()) { fn(); return; }
      DataLoad.ensureAll().then(fn, fn);
    };
  }

  document.querySelectorAll(".nav-btn").forEach(b => {
    b.addEventListener("click", () => navigate(b.dataset.view));
  });

  // theme toggle
  const themeBtn = document.getElementById("btn-theme");
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);

  // language toggle (ES/EN): re-renders the current view with the new copy
  const langBtn = document.getElementById("btn-lang");
  if (langBtn && window.Lang) {
    langBtn.textContent = Lang.current().toUpperCase();
    langBtn.addEventListener("click", () => {
      Lang.toggle();
      langBtn.textContent = Lang.current().toUpperCase();
      applyNavLabels();
      const active = document.querySelector(".nav-btn.active");
      navigate(active && active.dataset ? active.dataset.view : "home");
    });
  }

  // ---------- boot ----------
  applyTheme();
  applyNavLabels();
  refreshHeader();

  // Error beacon: browser errors go to /api/log, which writes one line to the
  // server log (Amplify ships it to CloudWatch). Rate-limited on the server;
  // this listener must never throw or recurse.
  function sendClientError(msg, stack, url) {
    try {
      fetch("/api/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          msg: String(msg || "").slice(0, 500),
          stack: String(stack || "").slice(0, 1500),
          url: String(url || "").slice(0, 300)
        }),
        keepalive: true
      }).catch(() => {});
    } catch (e) { /* ignore */ }
  }
  window.addEventListener("error", e => {
    sendClientError(e.message, e.error && e.error.stack, (e.filename || "") + ":" + (e.lineno || ""));
  });
  window.addEventListener("unhandledrejection", e => {
    const r = e.reason;
    sendClientError((r && r.message) || String(r), r && r.stack, location.href);
  });

  // Prefetch the lazy data pools shortly after the first paint, so the first
  // click almost never has to wait for them.
  window.addEventListener("load", () => {
    setTimeout(() => { if (window.DataLoad) DataLoad.ensureAll(); }, 1500);
  });
  // Mandatory sign-in when a backend is configured (the Amplify deployment):
  // progress lives in the account, so nobody uses the app anonymously. A copy
  // without a backend (the legacy host) boots synchronously, exactly as the
  // app always did — no late re-render can race the first paint.
  if (!window.Backend || !Backend.available()) {
    navigate("home");
  } else {
    (async () => {
      let state = "login";
      try { state = await CloudSync.bootState(); } catch (e) { state = "login"; }
      if (state === "login") {
        CloudSync.renderLoginGate(() => {
          navigate("home");
          if (window.Analytics) Analytics.event("app_open");
          CloudSync.bootSync();
        });
        return;
      }
      navigate("home");
      if (window.Analytics) Analytics.event("app_open");
      if (state === "ready") CloudSync.bootSync();
    })();
  }
})();
