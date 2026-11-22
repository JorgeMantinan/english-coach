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

  // ---------- daily words (5 new a day + review of previous days) ----------
  // Own key: the word queue moves at a different pace than XP.
  //   log:  { "YYYY-MM-DD": ["dw0001", ...] }  → the 5 new words assigned that day
  //   words: { id: { s: correct streak, f: fails, last: date answered } }
  // A word graduates at s >= 2; a wrong answer resets s to 0 so it comes back
  // the next day (never the same day twice).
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

  // The plan for a given day (defaults to today). First call of a new date
  // assigns the next 5 never-seen words; then it lists what is due.
  function dwPlan(dateStr) {
    const now = dateStr || today();
    const d = dwLoad();
    const deck = window.DAILY_WORDS || [];

    if (!d.log[now]) {
      const assigned = new Set(Object.keys(d.words));
      const next = deck.filter(x => !assigned.has(x.id)).slice(0, 5);
      d.log[now] = next.map(x => x.id);
      next.forEach(x => { d.words[x.id] = { s: 0, f: 0, last: null }; });
      dwSave(d);
    }

    const dates = Object.keys(d.log).sort();
    const todayNew = d.log[now] || [];

    // words from previous days that still need work and were not answered today
    const due = [];
    const reviewedToday = [];
    dates.filter(dt => dt < now).forEach(dt => (d.log[dt] || []).forEach(id => {
      const st = d.words[id];
      if (!st) return;
      if (st.last === now) reviewedToday.push(id);        // practiced earlier today
      else if (st.s < 2) due.push({ id, dt, f: st.f || 0 }); // still needs work
    }));
    due.sort((a, b) => b.f - a.f || (a.dt < b.dt ? -1 : a.dt > b.dt ? 1 : 0));
    const reviewIds = due.slice(0, 5).map(x => x.id); // max 5 reviews → 5-10 words a day

    const states = {};
    Object.keys(d.words).forEach(id => { states[id] = { ...d.words[id] }; });

    return {
      date: now,
      dayNum: dates.indexOf(now) + 1,
      newIds: todayNew,
      reviewIds,
      reviewedTodayIds: reviewedToday,
      pendingNew: todayNew.filter(id => d.words[id] && !d.words[id].last),
      pendingReview: reviewIds, // already excludes anything answered today
      assigned: Object.keys(d.words).length,
      mastered: Object.values(d.words).filter(x => x.s >= 2).length,
      deckSize: deck.length,
      states,
      doneToday: todayNew.every(id => d.words[id] && d.words[id].last === now) && due.length === 0
    };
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
    dwPlan, dwAnswer
  };
})();
