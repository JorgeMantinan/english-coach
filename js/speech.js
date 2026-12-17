// Text-to-speech with US English voice
// Includes a Chrome workaround: speechSynthesis stops long utterances after ~15s.
// We keep it alive by nudging pause/resume every 10s while speaking.
window.Speech = (function () {
  let voices = [];
  let preferred = null;
  let preferredEs = null;
  let keepAlive = null;

  function loadVoices() {
    voices = window.speechSynthesis.getVoices();
    preferred =
      voices.find(v => /en[-_]US/i.test(v.lang) && /google|natural|samantha|ava|allison|aria|jenny/i.test(v.name)) ||
      voices.find(v => /en[-_]US/i.test(v.lang)) ||
      voices.find(v => /^en/i.test(v.lang)) ||
      null;
    // Spanish voice so 🌐/🔊 buttons can read Spanish text properly
    preferredEs =
      voices.find(v => /^es[-_]/i.test(v.lang) && /google|natural|helena|elena|jorge|paulina|lucia/i.test(v.name)) ||
      voices.find(v => /^es[-_]/i.test(v.lang)) ||
      voices.find(v => /^es/i.test(v.lang)) ||
      null;
  }

  // "en" or "es" — keeps detection in one place (Translate.detect)
  function detectLang(text) {
    if (window.Translate && typeof window.Translate.detect === "function") {
      return window.Translate.detect(text);
    }
    return /[ñáéíóúü¿¡]/i.test(String(text || "")) ? "es" : "en";
  }

  function voiceFor(lang) {
    if (lang === "es") return preferredEs || null;
    return preferred || voices.find(v => /^en/i.test(v.lang)) || null;
  }

  function langTag(lang) { return lang === "es" ? "es-ES" : "en-US"; }

  // master volume from Ajustes (Settings): 0..1, shared with Sfx
  function getVolume() {
    try {
      if (window.Settings) return Settings.volume();
      const v = parseFloat(localStorage.getItem("englishCoach.volume"));
      if (!isNaN(v) && v >= 0 && v <= 1) return v;
    } catch (e) { /* ignore */ }
    return 1;
  }

  if (typeof speechSynthesis !== "undefined") {
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
  }

  function stopKeepAlive() {
    if (keepAlive) { clearInterval(keepAlive); keepAlive = null; }
  }

  // Chrome can drop a rate change made right after cancel(): the engine still
  // holds the previous utterance's parameters, so the Slow button played at
  // normal speed (report [46]). Two more guards from report [6] — "slow and
  // normal sound the same" —: give a rate change longer to settle, and if the
  // engine is still draining the cancelled utterance, wait until it is idle
  // (capped) instead of speaking into a busy queue. A newer click still
  // invalidates anything still waiting.
  let speakToken = 0;

  function queueSpeak(u, delayMs) {
    const token = speakToken;
    const fire = () => {
      if (token !== speakToken) return; // a newer click won
      speechSynthesis.speak(u);
    };
    setTimeout(() => {
      if (token !== speakToken) return;
      let waits = 0;
      const tryFire = () => {
        if (token !== speakToken) return;
        if (speechSynthesis.speaking && waits < 20) {
          waits++; // still busy: check again in 50ms (max 1s)
          setTimeout(tryFire, 50);
          return;
        }
        fire();
      };
      tryFire();
    }, delayMs || 0);
  }

  function speak(text, opts) {
    opts = opts || {};
    if (typeof speechSynthesis === "undefined") return;
    speechSynthesis.cancel();
    stopKeepAlive();
    speakToken++;
    paused = false;
    const u = new SpeechSynthesisUtterance(text);
    const lang = opts.lang || detectLang(text);
    u.lang = langTag(lang);
    const v = voiceFor(lang);
    if (v) u.voice = v;
    u.rate = opts.rate || 1.0;
    u.pitch = opts.pitch || 1.0;
    u.volume = getVolume();
    // Chrome bug workaround: nudge the engine every 10s so long text doesn't stop
    u.onstart = () => {
      stopKeepAlive();
      keepAlive = setInterval(() => {
        if (speechSynthesis.speaking) {
          speechSynthesis.pause();
          speechSynthesis.resume();
        } else {
          stopKeepAlive();
        }
      }, 10000);
    };
    u.onend = stopKeepAlive;
    u.onerror = stopKeepAlive;
    // a rate change takes longer to settle than plain playback
    queueSpeak(u, u.rate === 1.0 ? 80 : 160);
    return u;
  }

  function speakSlow(text) {
    return speak(text, { rate: 0.7 });
  }

  // Speak a list of words one by one with a short pause between each.
  // Much clearer for learning than one long string.
  function speakList(words, opts) {
    opts = opts || {};
    if (typeof speechSynthesis === "undefined") return;
    speechSynthesis.cancel();
    stopKeepAlive();
    paused = false;
    const pause = opts.pause != null ? opts.pause : 350; // ms between words
    const rate = opts.rate || 0.9;
    words.forEach((w, i) => {
      const u = new SpeechSynthesisUtterance(w);
      const lang = detectLang(w);
      u.lang = langTag(lang);
      const v = voiceFor(lang);
      if (v) u.voice = v;
      u.rate = rate;
      u.pitch = opts.pitch || 1.0;
      u.volume = getVolume();
      speechSynthesis.speak(u);
      // schedule a silent pause after each word (except the last)
      if (i < words.length - 1) {
        // use a pause via a separate silent utterance of a space at very slow rate,
        // but simpler: rely on natural gap by not canceling between them.
      }
    });
  }

  // Speak a comma-separated string, but split it so each word is a separate utterance
  // with a tiny gap. This avoids Chrome cutting long strings and makes each word distinct.
  function speakExamples(str, opts) {
    opts = opts || {};
    if (!str) return;
    const words = String(str).split(",").map(w => w.trim()).filter(Boolean);
    if (words.length === 0) return;
    if (words.length === 1) { speak(words[0], opts); return; }
    if (typeof speechSynthesis === "undefined") return;
    speechSynthesis.cancel();
    stopKeepAlive();
    speakToken++; // same reset as speak(): the first word must not inherit
    paused = false;
    const token = speakToken; // the previous utterance's rate (report [46])
    const gap = opts.gap != null ? opts.gap : 280; // ms
    words.forEach((w, i) => {
      setTimeout(() => {
        if (token !== speakToken) return; // a newer click won
        const u = new SpeechSynthesisUtterance(w);
        const lang = detectLang(w);
        u.lang = langTag(lang);
        const v = voiceFor(lang);
        if (v) u.voice = v;
        u.rate = opts.rate || 0.9;
        u.pitch = opts.pitch || 1.0;
        u.volume = getVolume();
        if (i === 0) {
          u.onstart = () => {
            stopKeepAlive();
            keepAlive = setInterval(() => {
              if (speechSynthesis.speaking) {
                speechSynthesis.pause();
                speechSynthesis.resume();
              } else {
                stopKeepAlive();
              }
            }, 10000);
          };
        }
        if (i === words.length - 1) {
          u.onend = stopKeepAlive;
          u.onerror = stopKeepAlive;
        }
        speechSynthesis.speak(u);
      }, 80 + i * (gap + 400)); // 80ms for the queue reset, then the gap
    });
  }

  // ---------- pause / stop (the floating control + the Ajustes panel) ----------
  let paused = false;

  function isActive() {
    if (typeof speechSynthesis === "undefined") return false;
    return speechSynthesis.speaking || speechSynthesis.pending || paused;
  }

  function isPaused() { return paused; }

  function pause() {
    if (typeof speechSynthesis === "undefined") return;
    if (speechSynthesis.speaking && !paused) {
      speechSynthesis.pause();
      paused = true;
      stopKeepAlive(); // the keep-alive nudge would resume the engine
    }
  }

  function resume() {
    if (typeof speechSynthesis === "undefined" || !paused) return;
    speechSynthesis.resume();
    paused = false;
    // restart the Chrome keep-alive: onstart does not fire again after resume
    stopKeepAlive();
    keepAlive = setInterval(() => {
      if (speechSynthesis.speaking) {
        speechSynthesis.pause();
        speechSynthesis.resume();
      } else {
        stopKeepAlive();
      }
    }, 10000);
  }

  // cancel everything and clear any queued words (works from the paused state too)
  function stopAll() {
    if (typeof speechSynthesis === "undefined") return;
    if (paused) {
      try { speechSynthesis.resume(); } catch (e) { /* ignore */ }
      paused = false;
    }
    speechSynthesis.cancel();
    stopKeepAlive();
    speakToken++;
  }

  return { speak, speakSlow, speakList, speakExamples, loadVoices, detectLang,
           pause, resume, stopAll, isActive, isPaused };
})();
