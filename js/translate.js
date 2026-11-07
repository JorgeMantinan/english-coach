// Translation EN <-> ES on demand (🌐 buttons) with a local cache.
// Uses free, CORS-open endpoints (Google translate gtx, MyMemory as fallback).
// Nothing is fetched until the user taps a translate button.
window.Translate = (function () {
  const CACHE_KEY = "englishCoach.trCache";
  const MAX_CACHE = 500;
  const CHUNK = 450; // chars per request (MyMemory limit is ~500)

  let cache = {};
  try { cache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}") || {}; } catch (e) { cache = {}; }
  const pending = {};
  let saveTimer = null;

  function persist() {
    if (saveTimer) return;
    saveTimer = setTimeout(function () {
      saveTimer = null;
      try {
        const keys = Object.keys(cache);
        if (keys.length > MAX_CACHE) keys.slice(0, keys.length - MAX_CACHE).forEach(k => delete cache[k]);
        localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      } catch (e) { /* quota / private mode: ignore */ }
    }, 300);
  }

  // ---------- language detection ----------
  const ES_CHARS = /[ñáéíóúü¿¡]/i;
  const ES_WORDS = new RegExp(
    "\\b(el|los|las|una|unos|unas|del|al|que|para|con|por|como|pero|mas|más|esta|este|estas|estos|está|están|estoy|soy|eres|somos|fue|era|hay|son|tiene|tengo|hacen|hacer|puede|deben|debe|solo|sólo|todo|todos|todas|cada|otro|otra|entre|sobre|hasta|desde|muy|mucho|nada|también|tambien|porque|aunque|cuando|donde|significa|significar|quiero|poder|tiempo|persona|pregunta|respuesta|frase|palabra|ejemplo|inglés|ingles|español|espanol|hola|mundo|gracias|volver|vivir|trabajar|estudiar|hablar|encontrar|parecer|quedar|creer|salir|pensar|conocer|llevar|dejar|seguir|llamar|venir|tomar|decir|saber|querer|llegar|pasar|poner|ver|dar|ir|comer|beber|así|asi|atrás|atras|él|ella|ellos|nosotros|ustedes|haber|estar|tener|hacer|trabajo|casa|día|dia|año|anos|vez|forma|parte|manera|siempre|nunca|mejor|peor|grande|pequeño|bueno|malo)\\b",
    "i"
  );

  function detect(text) {
    const t = String(text || "");
    if (!t.trim()) return "en";
    if (ES_CHARS.test(t)) return "es";
    return ES_WORDS.test(t) ? "es" : "en";
  }

  // ---------- endpoints ----------
  function chunkText(text, max) {
    if (text.length <= max) return [text];
    const pieces = String(text).match(/[^.!?]+[.!?]*\s*|.+$/g) || [text];
    const out = [];
    let cur = "";
    pieces.forEach(p => {
      if ((cur + p).length > max && cur) { out.push(cur.trim()); cur = p; }
      else cur += p;
    });
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  async function callGoogle(text, from, to) {
    const parts = chunkText(text, CHUNK);
    const results = [];
    for (const part of parts) {
      const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=" +
        from + "&tl=" + to + "&dt=t&q=" + encodeURIComponent(part);
      const r = await fetch(url);
      if (!r.ok) throw new Error("google " + r.status);
      const data = await r.json();
      if (!Array.isArray(data) || !Array.isArray(data[0])) throw new Error("google: bad payload");
      results.push(data[0].map(seg => (seg && seg[0]) ? seg[0] : "").join(""));
    }
    return results.join(" ");
  }

  async function callMyMemory(text, from, to) {
    const url = "https://api.mymemory.translated.net/get?q=" +
      encodeURIComponent(text.slice(0, CHUNK)) + "&langpair=" + from + "|" + to;
    const r = await fetch(url);
    if (!r.ok) throw new Error("mymemory " + r.status);
    const j = await r.json();
    const t = j && j.responseData && j.responseData.translatedText;
    if (!t) throw new Error("mymemory: empty");
    return t;
  }

  // ---------- public API ----------
  function translate(text, opts) {
    opts = opts || {};
    const from = opts.from || "en";
    const to = opts.to || "es";
    const src = String(text || "");
    if (!src.trim()) return Promise.resolve("");
    const key = from + "|" + to + "|" + src;
    if (cache[key]) return Promise.resolve(cache[key]);
    if (pending[key]) return pending[key];

    pending[key] = (async function () {
      let lastErr = null;
      const providers = from === "es" ? [callMyMemory, callGoogle] : [callGoogle, callMyMemory];
      for (const fn of providers) {
        try {
          const out = await fn(src, from, to);
          if (out && out.trim()) {
            cache[key] = out;
            persist();
            return out;
          }
        } catch (e) { lastErr = e; }
      }
      throw lastErr || new Error("translation failed");
    })().then(
      out => { delete pending[key]; return out; },
      err => { delete pending[key]; throw err; }
    );
    return pending[key];
  }

  // Auto direction: ES text -> English, anything else -> Spanish
  function auto(text) {
    const from = detect(text) === "es" ? "es" : "en";
    return translate(text, { from, to: from === "es" ? "en" : "es" });
  }

  // ---------- UI helpers ----------
  const GLOBE_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="9"></circle><path d="M3 12h18"></path>' +
    '<path d="M12 3c2.6 3.2 2.6 14.8 0 18"></path><path d="M12 3c-2.6 3.2-2.6 14.8 0 18"></path></svg>';

  // Create a 🌐 button. Set `btn._trText` (text to translate) and optionally
  // `btn._trAnchor` (element the translation panel is inserted after).
  function button(text) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-tr";
    b.title = "Traducir / Translate";
    b.setAttribute("aria-label", "Translate");
    b.innerHTML = GLOBE_SVG;
    b._trText = text;
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      toggle(b);
    });
    return b;
  }

  function toggle(btn) {
    const anchor = btn._trAnchor || btn.parentElement;
    if (!anchor) return;
    const next = anchor.nextElementSibling;
    if (next && next.classList.contains("tr-out")) {
      next.remove();
      btn.classList.remove("tr-on");
      return;
    }
    const out = document.createElement("div");
    out.className = "tr-out";
    out.textContent = "Traduciendo…";
    anchor.insertAdjacentElement("afterend", out);
    btn.classList.add("tr-on");
    auto(btn._trText || "").then(t => {
      out.textContent = t;
    }).catch(() => {
      out.classList.add("tr-err");
      out.textContent = "No se pudo traducir ahora (sin conexión). Inténtalo de nuevo.";
    });
  }

  return { detect, translate, auto, button, GLOBE_SVG };
})();
