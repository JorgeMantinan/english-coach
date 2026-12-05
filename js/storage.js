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
    studySeconds: 0, // total time spent with a lesson open
    inf: 0, // words answered in the endless practice (all time, both devices)
    // ---- per-device counters (cloud sync) ----
    // xp / lessons / practiced / studySeconds / inf are DERIVED:
    //   total = *Base + Σ gc[deviceId][field]
    // Each device only ever increments its own gc entry; merging two devices
    // is an element-wise max per entry. Shared history is counted once and no
    // device's own work is dropped — the bug that showed 0 min of study time
    // on the PC while the phone had 30 min. *Base holds whatever was earned
    // before this scheme existed and is merged with max as well.
    xpBase: 0, lessonsBase: 0, practicedBase: 0, studyBase: 0, infBase: 0,
    // { [deviceId]: { xp, lessons, practiced, study, inf,
    //                 days: { "YYYY-MM-DD": seconds studied that day } } }
    gc: null
  };

  const DEV_KEY = "englishCoach.deviceId";
  const GC_FIELDS = ["xp", "lessons", "practiced", "study", "inf"];

  function num(v) {
    const n = Number(v);
    return isFinite(n) && n > 0 ? n : 0;
  }

  // Stable id for THIS browser: what the device counts for itself in gc.
  function deviceId() {
    try {
      let id = localStorage.getItem(DEV_KEY);
      if (!id) {
        id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        localStorage.setItem(DEV_KEY, id);
      }
      return id;
    } catch { return "local"; }
  }

  function gcSum(gc, field) {
    let t = 0;
    if (gc) for (const k in gc) t += num(gc[k] && gc[k][field]);
    return t;
  }

  // Any stored shape (old scalars or base+gc) → fully normalized, with the
  // derived totals recomputed. Old data migrates its scalars into *Base once.
  function normalize(data) {
    const out = { ...defaults, ...(data && typeof data === "object" ? data : {}) };
    if (!out.gc || typeof out.gc !== "object") {
      out.xpBase = num(out.xp);
      out.lessonsBase = num(out.lessonsCompleted);
      out.practicedBase = num(out.practicedCount);
      out.studyBase = num(out.studySeconds);
      out.infBase = num(out.inf);
      out.gc = {};
    }
    out.xp = out.xpBase + gcSum(out.gc, "xp");
    out.lessonsCompleted = out.lessonsBase + gcSum(out.gc, "lessons");
    out.practicedCount = out.practicedBase + gcSum(out.gc, "practiced");
    out.studySeconds = out.studyBase + gcSum(out.gc, "study");
    out.inf = out.infBase + gcSum(out.gc, "inf");
    if (!out.itemStats || typeof out.itemStats !== "object") out.itemStats = {};
    if (!Array.isArray(out.studyDates)) out.studyDates = [];
    // every device entry carries its own per-day study buckets (older
    // payloads have none — start them empty)
    for (const k in out.gc) {
      if (!out.gc[k] || typeof out.gc[k] !== "object") out.gc[k] = {};
      if (!out.gc[k].days || typeof out.gc[k].days !== "object") out.gc[k].days = {};
    }
    return out;
  }

  // Count n more units of `field` for THIS device (never for another one).
  function gcBump(data, field, n) {
    const dev = deviceId();
    if (!data.gc[dev]) {
      data.gc[dev] = {};
      GC_FIELDS.forEach(f => { data.gc[dev][f] = 0; });
    }
    if (!data.gc[dev].days || typeof data.gc[dev].days !== "object") data.gc[dev].days = {};
    data.gc[dev][field] = num(data.gc[dev][field]) + num(n);
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return normalize(null);
      return normalize(JSON.parse(raw));
    } catch {
      return normalize(null);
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
    gcBump(data, "xp", n);
    updateStreak(data);
    save(data);
  }

  function completeSession(xpEarned, lessonDone) {
    const data = load();
    gcBump(data, "xp", xpEarned);
    if (lessonDone) {
      gcBump(data, "lessons", 1);
      data.dailyLessonDoneDate = today();
    } else {
      gcBump(data, "practiced", 1);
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
    gcBump(data, "study", s);
    // per-day bucket for the calendar: same per-device scheme as the total,
    // so two devices studying the same day both count and a re-sync never
    // double counts (merge keeps the max per device and day)
    const days = data.gc[deviceId()].days;
    const d = today();
    days[d] = num(days[d]) + s;
    save(data);
  }

  function studySeconds() { return Number(load().studySeconds) || 0; }

  // Seconds studied per day across every device: { "YYYY-MM-DD": seconds }.
  function studySecondsByDay() {
    const data = load();
    const out = {};
    if (data.gc) {
      for (const k in data.gc) {
        const days = (data.gc[k] && data.gc[k].days) || {};
        for (const d in days) out[d] = (out[d] || 0) + num(days[d]);
      }
    }
    return out;
  }

  // ---------- endless practice counter ----------
  // Lifetime total: leaving the session (or the phone going to sleep) must not
  // send the number back to 0. Lives in the per-device counters, so it syncs.
  function addInfinite(n) {
    const data = load();
    gcBump(data, "inf", n);
    save(data);
  }
  function infiniteCount() { return Number(load().inf) || 0; }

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

  // Fisher–Yates: the endless practice must not show yesterday's failures
  // as a single block, so the order inside a batch is random.
  function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  // The next words for the endless practice. The words you already failed
  // sit at the HEAD of the deck (you work through it from the most used
  // word, and every known word is dropped), so asking in deck order used to
  // dump all of them in a row — a new day opened with 16 failures before a
  // single new word. Now a batch mixes them: at most half of it is a word
  // you already failed, picked at random and dropped at a random slot,
  // while the fresh words keep the deck order (most used first).
  function dwNextBatch(n, dateStr, exclude) {
    const size = n || 5;
    const now = dateStr || today();
    const d = dwLoad();
    const skip = exclude instanceof Set ? exclude : new Set(exclude || []);
    const back = [];  // already failed, still not known — the ones you reviewed
    const fresh = []; // never failed → deck order, most used first
    for (const w of (window.DAILY_WORDS || [])) {
      if (skip.has(w.id)) continue;               // already on screen
      const st = d.words[w.id];
      if (st && st.s >= 1) continue;      // known → dropped for good
      if (st && st.last === now) continue; // already answered today
      // failed at least once and still not known — dwPlan also writes a
      // placeholder {s:0,f:0,last:null} for scheduled words, and those are
      // still new to the learner (they keep the deck order)
      const failedBefore = st && ((st.f || 0) > 0 || st.last);
      (failedBefore ? back : fresh).push(w.id);
    }
    // at most half of the batch may be a word you already failed…
    let takeBack = Math.min(back.length, Math.max(1, Math.floor(size / 2)));
    // …unless there are not enough fresh words to fill the batch
    if (fresh.length < size - takeBack) {
      takeBack = Math.min(back.length, size - fresh.length);
    }
    const out = fresh.slice(0, size - takeBack);
    shuffleInPlace(back);
    for (let i = 0; i < takeBack; i++) {
      out.splice(Math.floor(Math.random() * (out.length + 1)), 0, back[i]);
    }
    return out;
  }

  // Record one answer of a daily word (called from the session runner).
  // `prevLast` remembers the previous day the word was asked, so the words
  // list can flag a repeat with ❗ (report [9]).
  function dwAnswer(id, correct, dateStr) {
    if (!id) return;
    const d = dwLoad();
    const st = d.words[id] || (d.words[id] = { s: 0, f: 0, last: null });
    const now = dateStr || today();
    if (st.last && st.last !== now) st.prevLast = st.last;
    if (correct) st.s = Math.min(3, (st.s || 0) + 1);
    else { st.s = 0; st.f = (st.f || 0) + 1; }
    st.last = now;
    dwSave(d);
  }

  // ---------- merging two devices (cloud sync) ----------
  // Last-write-wins loses same-day work: the PC pushed its own state over the
  // phone's 8 reports / 30 min of study. Everything here merges instead.
  function strMax(a, b) {
    const x = a == null ? "" : String(a);
    const y = b == null ? "" : String(b);
    return x >= y ? x : y;
  }

  function mergeGc(a, b) {
    const out = {};
    const keys = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
    keys.forEach(k => {
      const x = (a && a[k]) || {};
      const y = (b && b[k]) || {};
      out[k] = {};
      GC_FIELDS.forEach(f => { out[k][f] = Math.max(num(x[f]), num(y[f])); });
      // per-day study buckets: max per device and day — a sum would count
      // this device's own time again on every sync
      const days = {};
      const ds = new Set([...Object.keys(x.days || {}), ...Object.keys(y.days || {})]);
      ds.forEach(d => { days[d] = Math.max(num((x.days || {})[d]), num((y.days || {})[d])); });
      out[k].days = days;
    });
    return out;
  }

  function mergeItemStats(a, b) {
    const out = {};
    const ids = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]);
    ids.forEach(id => {
      const x = (a || {})[id], y = (b || {})[id];
      if (!x) { out[id] = { ...y }; return; }
      if (!y) { out[id] = { ...x }; return; }
      // same item answered on both devices: keep the better-known side's SRS
      // state and the higher counts (a sum would double count after a sync)
      const newer = num(x.lastSeen) >= num(y.lastSeen) ? x : y;
      out[id] = {
        correct: Math.max(num(x.correct), num(y.correct)),
        wrong: Math.max(num(x.wrong), num(y.wrong)),
        lastSeen: Math.max(num(x.lastSeen), num(y.lastSeen)),
        interval: num(newer.interval) || 1,
        ease: Number(newer.ease) || 2.5
      };
    });
    return out;
  }

  // Merge a remote progress blob into this device. Returns the merged data
  // (already saved). Both sides keep everything they had.
  function mergeProgress(remote) {
    const local = load();
    const r = normalize(remote);
    const out = {
      ...defaults,
      xpBase: Math.max(local.xpBase, r.xpBase),
      lessonsBase: Math.max(local.lessonsBase, r.lessonsBase),
      practicedBase: Math.max(local.practicedBase, r.practicedBase),
      studyBase: Math.max(local.studyBase, r.studyBase),
      infBase: Math.max(local.infBase, r.infBase),
      gc: mergeGc(local.gc, r.gc),
      itemStats: mergeItemStats(local.itemStats, r.itemStats),
      studyDates: [...new Set([...(local.studyDates || []), ...(r.studyDates || [])])].sort(),
      dailyLessonDoneDate: strMax(local.dailyLessonDoneDate, r.dailyLessonDoneDate),
      streak: local.streak || 0,
      lastStudyDate: local.lastStudyDate || null
    };
    // the side that studied most recently owns the streak
    if (String(r.lastStudyDate || "") > String(local.lastStudyDate || "")) {
      out.streak = r.streak || 0;
      out.lastStudyDate = r.lastStudyDate;
    }
    const merged = normalize(out);
    save(merged);
    return merged;
  }

  // Merge the daily-words state of two devices:
  //   · "known" (s >= 1) always wins — one correct answer is forever;
  //   · fails take the max (a sum would count the same answer twice);
  //   · a day's 5 words: keep the assignment that has more answers recorded.
  function mergeDw(remote) {
    const local = dwLoad();
    if (!remote || typeof remote !== "object") return local;
    const words = {};
    const ids = new Set([...Object.keys(local.words || {}), ...Object.keys(remote.words || {})]);
    ids.forEach(id => {
      const x = (local.words || {})[id], y = (remote.words || {})[id];
      if (!x) { words[id] = { ...y }; return; }
      if (!y) { words[id] = { ...x }; return; }
      words[id] = {
        s: Math.max(num(x.s), num(y.s)),
        f: Math.max(num(x.f), num(y.f)),
        last: x.last && y.last ? strMax(x.last, y.last) : (x.last || y.last || null),
        // the repeat marker (❗) survives the merge too
        prevLast: x.prevLast && y.prevLast
          ? strMax(x.prevLast, y.prevLast)
          : (x.prevLast || y.prevLast || null)
      };
    });
    const log = {};
    const dates = new Set([...Object.keys(local.log || {}), ...Object.keys(remote.log || {})]);
    const answeredOn = (arr, d) => (arr || []).filter(id => words[id] && words[id].last === d).length;
    dates.forEach(d => {
      const a = (local.log || {})[d], b = (remote.log || {})[d];
      if (!a) log[d] = (b || []).slice();
      else if (!b) log[d] = a.slice();
      else log[d] = (answeredOn(b, d) > answeredOn(a, d) ? b : a).slice();
    });
    const merged = { log, words };
    dwSave(merged);
    return merged;
  }

  function reset() {
    save(normalize({ ...defaults, gc: {} }));
  }

  return {
    load, save, recordAnswer, addXP, completeSession, dailyLessonDone, weakItems,
    getStudyDates, reset, today, deviceId,
    addStudyTime, studySeconds, studySecondsByDay, formatStudyTime, startStudyTimer, stopStudyTimer,
    addInfinite, infiniteCount,
    dwPlan, dwAnswer, dwNextBatch, mergeDw, mergeProgress
  };
})();
