// Global preferences (the Ajustes panel): one master volume (0..1) shared by
// the text-to-speech voices and the WebAudio sound effects.
window.Settings = (function () {
  const VOLUME_KEY = "englishCoach.volume";

  function volume() {
    try {
      const v = parseFloat(localStorage.getItem(VOLUME_KEY));
      if (!isNaN(v) && v >= 0 && v <= 1) return v;
    } catch (e) { /* ignore */ }
    return 1;
  }

  function setVolume(v) {
    const n = Math.max(0, Math.min(1, Number(v)));
    if (isNaN(n)) return;
    try { localStorage.setItem(VOLUME_KEY, String(n)); } catch (e) { /* quota */ }
  }

  return { volume, setVolume, VOLUME_KEY };
})();
