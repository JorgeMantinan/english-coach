// Lazy loading for the heavy data pools. index.html declares them as inert
// <script type="text/x-lazy" data-src="..." data-global="NAME"> tags: the
// browser never runs those, so the first paint pays for almost no data.
// DataLoad injects the real scripts the first time a view needs them, and
// the test suite inlines every x-lazy tag at setup, so under the tests every
// global already exists and every call resolves synchronously.
window.DataLoad = (function () {
  function missing() {
    return Array.from(document.querySelectorAll('script[type="text/x-lazy"]'))
      .filter(t => !window[t.getAttribute("data-global")]);
  }

  function isReady() {
    return missing().length === 0;
  }

  let pending = null;

  function ensureAll() {
    if (isReady()) return Promise.resolve();
    if (pending) return pending;
    const todo = missing();
    pending = Promise.all(todo.map(t => new Promise(resolve => {
      const s = document.createElement("script");
      s.src = t.getAttribute("data-src");
      s.onload = resolve;
      s.onerror = function () {
        console.error("[dataload] failed: " + t.getAttribute("data-src"));
        resolve(); // never block the app on one pool
      };
      document.body.appendChild(s);
    }))).then(function () {
      pending = null;
      if (!isReady()) console.error("[dataload] globals still missing after load");
    });
    return pending;
  }

  return { ensureAll: ensureAll, isReady: isReady };
})();
