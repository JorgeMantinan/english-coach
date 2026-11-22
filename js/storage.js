// LocalStorage persistence: XP, streak, item stats
window.Storage = (function () {
  const KEY = "englishCoach.v1";

  const defaults = {
    xp: 0,
    streak: 0,
    lastStudyDate: null, // "YYYY-MM-DD"
    lessonsCompleted: 0,
    practicedCount: 0,
    // per-item stats: { [id]: { correct: n, wrong: n, lastSeen: ts } }
    itemStats: {},
    // study days for the heatmap: ["YYYY-MM-DD", ...]
    studyDates: [],
    dailyLessonDoneDate: null, // "YYYY-MM-DD" — one per day
    studySeconds: 0 // total time spent with a lesson open
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...defaults };
      const data = JSON.parse(raw);
      return { ...defaults, ...data };
    } catch {
      return { ...defaults };
    }
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch { /* quota or private mode — ignore */ }
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  function updateStreak(data) {
    const t = today();
    if (data.lastStudyDate === t) return data;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (data.lastStudyDate === yesterday) {
      data.streak = (data.streak || 0) + 1;
    } else if (data.lastStudyDate !== t) {
      data.streak = 1;
    }
    data.lastStudyDate = t;
    return data;
  }

  function recordAnswer(itemId, correct) {
    const data = load();
    if (!data.itemStats[itemId]) data.itemStats[itemId] = { correct: 0, wrong: 0, lastSeen: 0, interval: 1, ease: 2.5 };
    const s = data.itemStats[itemId];
    if (correct) {
      s.correct++;
      // SRS: grow interval, cap at 30 days
      s.interval = Math.min(30, Math.max(1, Math.round((s.interval || 1) * (s.ease || 2.5))));
      s.ease = Math.min(3.0, (s.ease || 2.5) + 0.05);
    } else {
      s.wrong++;
      s.interval = 1; // reset on failure
      s.ease = Math.max(1.3, (s.ease || 2.5) - 0.2);
    }
    s.lastSeen = Date.now();
    save(data);
  }

  function addXP(n) {
    const data = load();
    data.xp = (data.xp || 0) + n;
    updateStreak(data);
    save(data);
  }

  function completeSession(xpEarned, lessonDone) {
    const data = load();
    data.xp = (data.xp || 0) + xpEarned;
    if (lessonDone) {
      data.lessonsCompleted = (data.lessonsCompleted || 0) + 1;
      data.dailyLessonDoneDate = today();
    } else {
      data.practicedCount = (data.practicedCount || 0) + 1;
    }
    // record study day for heatmap
    if (!data.studyDates) data.studyDates = [];
    const t = today();
    if (!data.studyDates.includes(t)) data.studyDates.push(t);
    updateStreak(data);
    save(data);
    return data;
  }

  function dailyLessonDone() {
    const data = load();
    return data.dailyLessonDoneDate === today();
  }

  function weakItems(limit) {
    const data = load();
    const entries = Object.entries(data.itemStats || {})
      .filter(([, s]) => s.wrong > s.correct && s.wrong >= 2)
      .sort((a, b) => b[1].wrong - a[1].wrong);
    return entries.slice(0, limit || 20).map(([id]) => id);
  }

  function getStudyDates() {
    const data = load();
    return data.studyDates || [];
  }

  // ---------- study time ----------
  // Ticks only while a lesson is open AND the tab is visible, so a forgotten
  // background tab never inflates the counter.
  let tickTimer = null;
  let tickStart = 0;

  function addStudyTime(seconds) {
    const s = Number(seconds);
    if (!isFinite(s) || s <= 0) return;
    const data = load();
    data.studySeconds = Math.max(0, (data.studySeconds || 0) + s);
    save(data);
  }

  function studySeconds() { return Number(load().studySeconds) || 0; }

  function formatStudyTime(sec, opts) {
    const short = opts && opts.short;
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (short) return h > 0 ? h + "h " + m + "m" : m + "m";
    if (h > 0) return h + " h " + m + " min";
    if (m > 0) return m + " min";
    return s + " s";
  }

  function startStudyTimer(intervalMs) {
    stopStudyTimer();
    const step = intervalMs || 15000;
    tickStart = Date.now();
    tickTimer = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        tickStart = Date.now(); // background time does not count
        return;
      }
      const delta = (Date.now() - tickStart) / 1000;
      tickStart = Date.now();
      if (delta >= 0.5) addStudyTime(delta);
    }, step);
  }

  function stopStudyTimer() {
    if (!tickTimer) return;
    clearInterval(tickTimer);
    tickTimer = null;
    const delta = (Date.now() - tickStart) / 1000;
    tickStart = 0;
    const hidden = typeof document !== "undefined" && document.visibilityState === "hidden";
    if (!hidden && delta >= 0.5) addStudyTime(delta);
  }

  // ---------- daily words: 5 a day + endless practice ----------
  // Own key: the word queue moves at a different pace than XP.
  //   log:  { "YYYY-MM-DD": [ids] }          → the day's 5 (assigned once)
  //   words: { id: { s: correct, f: fails, last: date answered } }
  // KNOWN = s >= 1: one correct answer and the word is dropped for good
  // (never in another daily 5, never in the endless practice). A wrong answer
  // resets s, notes the word (f + 1) and brings it back the next day —
  // never twice the same day.
  const DW_KEY = "englishCoach.dw.v1";

  function dwLoad() {
    try {
      const raw = localStorage.getItem(DW_KEY);
      if (!raw) return { log: {}, words: {} };
      const data = JSON.parse(raw);
      return { log: data.log || {}, words: data.words || {} };
    } catch {
      return { log: {}, words: {} };
    }
  }

  function dwSave(data) {
    try { localStorage.setItem(DW_KEY, JSON.stringify(data)); } catch { /* quota/private mode */ }
  }

  // Deck position of a word (for stable ordering); built once on demand.
  let dwIdx = null;
  function dwDeckIndex(id) {
    if (!dwIdx) {
      dwIdx = {};
      (window.DAILY_WORDS || []).forEach((w, i) => { dwIdx[w.id] = i; });
    }
    return dwIdx[id] === undefined ? 1e9 : dwIdx[id];
  }

  // The plan for a given day (defaults to today). The first call of a date
  // assigns its 5 words: the ones noted as "I don't know these" first, then
  // the next never-seen words in deck order (most used first).
  function dwPlan(dateStr) {
    const now = dateStr || today();
    const d = dwLoad();
    const deck = window.DAILY_WORDS || [];

    if (!d.log[now]) {
      const noted = Object.keys(d.words)
        .filter(id => { const w = d.words[id]; return w.s === 0 && w.f > 0 && w.last !== now; })
        .sort((a, b) => (d.words[b].f - d.words[a].f) || (dwDeckIndex(a) - dwDeckIndex(b)))
        .slice(0, 5);
      const taken = new Set(Object.keys(d.words));
      for (const w of deck) {
        if (noted.length >= 5) break;
        if (!taken.has(w.id)) noted.push(w.id);
      }
      d.log[now] = noted;
      noted.forEach(id => { if (!d.words[id]) d.words[id] = { s: 0, f: 0, last: null }; });
      dwSave(d);
    }

    const dailyIds = d.log[now] || [];
    const states = {};
    Object.keys(d.words).forEach(id => { states[id] = { ...d.words[id] }; });

    const pendingDaily = dailyIds.filter(id => d.words[id] && d.words[id].last !== now);
    const known = Object.values(d.words).filter(w => w.s >= 1).length;
    // every word noted as unknown, most-failed first (the study list)
    const failedIds = Object.keys(d.words)
      .filter(id => d.words[id].s === 0 && d.words[id].f > 0)
      .sort((a, b) => (d.words[b].f - d.words[a].f) || (dwDeckIndex(a) - dwDeckIndex(b)));

    const dates = Object.keys(d.log).sort();
    return {
      date: now,
      dayNum: dates.indexOf(now) + 1,
      dailyIds,
      pendingDaily,
      failedIds,
      // tomorrow takes every noted word first (today's failures included),
      // then tops the 5 up with fresh ones
      tomorrowFailed: Math.min(5, failedIds.length),
      tomorrowNew: Math.max(0, 5 - failedIds.length),
      known,
      asked: Object.keys(d.words).length,
      deckSize: deck.length,
      states,
      doneToday: pendingDaily.length === 0
    };
  }

  // The next words for the endless practice: deck order (most used first),
  // skipping everything already known or already answered today.
  function dwNextBatch(n, dateStr) {
    const now = dateStr || today();
    const d = dwLoad();
    const out = [];
    for (const w of (window.DAILY_WORDS || [])) {
      const st = d.words[w.id];
      if (st && st.s >= 1) continue;      // known → dropped for good
      if (st && st.last === now) continue; // already answered today
      out.push(w.id);
      if (out.length >= (n || 5)) break;
    }
    return out;
  }

  // Record one answer of a daily word (called from the session runner).
  function dwAnswer(id, correct, dateStr) {
    if (!id) return;
    const d = dwLoad();
    const st = d.words[id] || (d.words[id] = { s: 0, f: 0, last: null });
    if (correct) st.s = Math.min(3, (st.s || 0) + 1);
    else { st.s = 0; st.f = (st.f || 0) + 1; }
    st.last = dateStr || today();
    dwSave(d);
  }

  function reset() {
    save({ ...defaults });
  }

  return {
    load, save, recordAnswer, addXP, completeSession, dailyLessonDone, weakItems,
    getStudyDates, reset, today,
    addStudyTime, studySeconds, formatStudyTime, startStudyTimer, stopStudyTimer,
    dwPlan, dwAnswer, dwNextBatch
  };
})();
