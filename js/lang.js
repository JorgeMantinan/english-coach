// UI language: the explanations exist in Spanish (the audience) and English;
// the header toggle picks one, persisted per device. Defaults to Spanish.
window.Lang = (function () {
  const KEY = "englishCoach.lang";

  function current() {
    try { return localStorage.getItem(KEY) === "en" ? "en" : "es"; } catch (e) { return "es"; }
  }
  function set(v) {
    try { localStorage.setItem(KEY, v === "en" ? "en" : "es"); } catch (e) {}
  }
  // The string for the current language: Lang.s("English text", "Texto en español")
  function s(en, es) { return current() === "en" ? en : es; }
  function toggle() { set(current() === "en" ? "es" : "en"); return current(); }

  return { KEY, current, set, s, toggle };
})();
