// First-party, cookie-free analytics. Events land in the `events` table
// (RLS: your own rows; admins read everything for the usage dashboard).
// No external tracker, no third party, nothing to consent to — which is
// also what makes it sellable later: the data is structured and owned.
//
// Design notes:
// - fire-and-forget: a failed insert must never break the app
// - per-name throttle: the same event is never logged twice within 5s
// - local-only mode (no Backend) simply records nothing
window.Analytics = (function () {
  const THROTTLE_MS = 5000;
  const last = {};

  function event(name, props) {
    try {
    if (!name || !window.Backend || typeof Backend.insertEvent !== "function") return;
    const now = Date.now();
    if (last[name] && now - last[name] < THROTTLE_MS) return;
    last[name] = now;
    const p = Backend.insertEvent(name, props || {});
    // PostgREST builders are thenables; swallow both shapes of failure
    if (p && typeof p.catch === "function") p.catch(() => {});
    else if (p && typeof p.then === "function") p.then(() => {}, () => {});
    } catch (e) { /* analytics must never break the app */ }
  }

  return { event };
})();
