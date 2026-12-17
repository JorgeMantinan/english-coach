// Tiny sound effects with WebAudio (no files needed)
window.Sfx = (function () {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // master volume from Ajustes (Settings): 0..1, shared with the voices
  function masterVol() {
    try {
      if (window.Settings) return Settings.volume();
      const v = parseFloat(localStorage.getItem("englishCoach.volume"));
      if (!isNaN(v) && v >= 0 && v <= 1) return v;
    } catch (e) { /* ignore */ }
    return 1;
  }

  function tone(freq, dur, type, vol, delay) {
    if (!enabled) return;
    try {
      const c = getCtx();
      if (!c) return;
      const t0 = c.currentTime + (delay || 0);
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t0);
      // never start a ramp from exactly 0 (exponential ramps need a non-zero value)
      g.gain.setValueAtTime(Math.max((vol || 0.07) * masterVol(), 0.0001), t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g);
      g.connect(c.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    } catch { /* ignore */ }
  }

  return {
    setEnabled(v) { enabled = !!v; },
    isEnabled() { return enabled; },
    correct() {
      tone(784, 0.12, "sine", 0.08, 0);
      tone(1175, 0.18, "sine", 0.06, 0.08);
    },
    wrong() {
      tone(196, 0.22, "sawtooth", 0.05, 0);
      tone(147, 0.28, "sawtooth", 0.04, 0.1);
    },
    tick() {
      tone(660, 0.05, "sine", 0.04, 0);
    },
    finish() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, "sine", 0.06, i * 0.11));
    },
    streak() {
      [523, 659, 784, 1046, 1319].forEach((f, i) => tone(f, 0.2, "triangle", 0.06, i * 0.09));
    }
  };
})();
