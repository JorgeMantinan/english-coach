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

  function reset() {
    save({ ...defaults });
  }

  return {
    load, save, recordAnswer, addXP, completeSession, dailyLessonDone, weakItems,
    getStudyDates, reset, today,
    addStudyTime, studySeconds, formatStudyTime, startStudyTimer, stopStudyTimer
  };
})();
