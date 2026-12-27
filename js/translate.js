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
  // Spanish words that never appear in English (incl. 2-letter ones: de, la…)
  const ES_WORDS = new RegExp(
    "\\b(de|la|el|en|al|un|una|unos|unas|del|los|las|que|por|con|sin|para|como|pero|esta|este|estas|estos|está|están|estoy|soy|eres|somos|fue|hay|tiene|tengo|hacen|hacer|puede|deben|debe|sólo|todo|todos|todas|cada|otro|otra|entre|sobre|hasta|desde|muy|mucho|nada|también|tambien|porque|aunque|cuando|donde|significa|significar|quiero|poder|tiempo|persona|pregunta|respuesta|frase|palabra|ejemplo|inglés|ingles|español|espanol|hola|mundo|gracias|volver|vivir|trabajar|estudiar|hablar|encontrar|parecer|quedar|creer|salir|pensar|conocer|llevar|dejar|seguir|llamar|venir|tomar|decir|saber|querer|llegar|pasar|poner|comer|beber|así|asi|atrás|atras|ellos|nosotros|ustedes|haber|estar|tener|trabajo|casa|día|dia|año|anos|vez|forma|parte|manera|siempre|nunca|mejor|peor|grande|pequeño|bueno|malo|estado|inverso|funcionalidad|bandera|responsabilidad|calidad|seguridad|usuario|archivo|código|codigo|reunión|reunion|fecha|límite|limite|mensaje|correo|equipo|proyecto|producto|minimo|mínimo|viable|toda|asegurar|necesitaremos|desafortunadamente|actualmente|sentido|prestado|controlar|grande|pequeña|darse|cuenta|dar|darle|sensato|prudente|tela|tejido|carrera|profesional|biblioteca|ascenso|bono|prima|contrapropuesta|beneficios|pagadas|vacaciones|prestaciones|contexto|contribuidor|persona|objetivos|resultados|clave|trabajo|casa)\\b",
    "gi"
  );
  // English words that carry the sentence structure / the app's UI wording.
  // Short function words count too: they never appear in Spanish and they are
  // what tells "I _____ to Paris last year." from a Spanish sentence.
  // "Example:" is the app's own scaffolding: a Spanish gloss + an English
  // example is mixed text worth translating (Google handles it with sl=en),
  // while a gloss alone is pure Spanish and must not get a 🌐.
  const EN_WORDS = /\b(an|the|and|or|for|with|this|that|what|which|how|does|did|when|where|who|why|if|so|to|of|in|on|at|as|by|from|into|than|then|there|their|they|them|these|those|here|not|but|is|are|was|were|be|been|am|it|we|he|she|my|your|his|her|our|you|i|choose|complete|sentence|correct|word|words|answer|question|listen|hear|heard|pick|type|fill|blank|mean|means|really|fit|fits|phrase|say|said|sound|sounds|vowel|spell|spelling|read|write|give|take|make|have|will|would|could|should|must|one|two|next|please|sure|about|after|before|between|under|over|more|most|some|any|each|every|its|get|got|let|us|can|may|might|shall|need|needs|want|wants|use|used|using|last|year|guitar|dollar|example|examples)\b/gi;

  function detect(text) {
    const t = String(text || "");
    if (!t.trim()) return "en";
    // Structural rule first: "Example:" is the app's own English scaffolding
    // (a Spanish gloss + an English example, e.g. "condición de carrera …
    // Example: “A _____ caused …”"). The worth-translating part is English and
    // Google handles it with sl=en (the Spanish half passes through), while a
    // gloss alone has no "Example:" and stays Spanish → no pointless 🌐.
    if (/\bexamples?\s*:/i.test(t)) return "en";
    const esWords = (t.match(ES_WORDS) || []).length;
    const enWords = (t.match(EN_WORDS) || []).length;
    const accents = ES_CHARS.test(t) ? 2 : 0;
    // Spanish endings (infinitives -ar/-ir, reflexives -arse/-erse, -ción, -dad,
    // -mente…) with no English equivalent — decisive when there is no English
    // wording. "-er" is deliberately excluded: too many English words end in it.
    const suffixes = (t.match(/\w{1,}(ción|siones|sion|dad|tad|mente|ando|iendo|aron|ería|ancia|encia|miento|anza|ura|aje|arse|erse|irse|arle|erle|irle|ados|idos|ivos|ado|ido|ivo|ar|ir)\b/g) || []).length;
    const es = esWords * 2 + accents + suffixes;
    const en = enWords * 2;
    if (es > en) return "es";
    if (en > es) return "en";
    return accents ? "es" : "en"; // tie: an accent decides, else app wording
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

  // ---------- curated glossary: the app's own Spanish wins over machine MT ----------
  // Single words are exactly where MT picks the wrong sense ("hand down" →
  // "dictar" while the data already says "transmitir (legado, normas)").
  let glossaryCache = null;
  // keys are normalized the same way on both sides (a trailing "." must not
  // make "Standup starts at nine thirty every morning." miss its own entry)
  function glossKey(s) {
    return String(s || "").toLowerCase().trim()
      .replace(/^[“"'«»(\[]+/, "")
      .replace(/[”"'«»)\].!?…]+$/, "")
      .replace(/\s+/g, " ");
  }
  function buildGlossary() {
    const g = {};
    const add = (en, es) => {
      if (!en || !es) return;
      const k = glossKey(en);
      if (!k || k.length > 120) return;
      if (!g[k]) g[k] = String(es).trim();
    };
    try {
      const W = window;
      (W.PHRASAL_VERBS || []).forEach(x => add(x.verb, x.es));
      (W.CONNECTORS || []).forEach(x => add(x.connector, x.es));
      (W.TECH_VOCAB || []).forEach(x => add(x.term, x.es));
      (W.TECH_STACK || []).forEach(x => add(x.term, x.es));
      (W.HR_VOCAB || []).forEach(x => add(x.term, x.es));
      (W.IDIOMS || []).forEach(x => add(x.idiom, x.es));
      (W.COLLOCATIONS || []).forEach(x => add(x.first + " " + x.second, x.es));
      (W.FALSE_FRIENDS || []).forEach(x => add(x.en, x.es));
      (W.BUSINESS_EMAIL || []).forEach(x => add(x.phrase, x.es));
      (W.DAILY_LIFE || []).forEach(x => add(x.phrase, x.es));
      (W.LISTENING || []).forEach(x => add(x.text, x.es));
    } catch (e) { /* data not loaded yet */ }
    return g;
  }

  function lookupGlossary(text) {
    // rebuild until the lazy pools arrive: caching an incomplete glossary
    // would drop entries for the whole session
    if (!glossaryCache || (window.DataLoad && !DataLoad.isReady())) glossaryCache = buildGlossary();
    const k = glossKey(text);
    return k ? (glossaryCache[k] || "") : "";
  }

  // A blank removes the very word that decides the sense: "I can't keep _____
  // any longer" comes back as "quedarme con" instead of "seguir". Fill the blank
  // with the answer wrapped in «», translate, then blank it out again. If the
  // markers do not survive the trip the answer could be visible, so the plain
  // (safe) version is translated instead.
  function translateWithBlank(text, answer, opts) {
    const blanks = (String(text).match(/_{3,}/g) || []).length;
    if (!answer || blanks !== 1) return translate(text, opts);
    const filled = String(text).replace(/_{3,}/g, "«" + answer + "»");
    return translate(filled, opts).then(out => {
      if (out.indexOf("«") !== -1 && out.indexOf("»") !== -1) {
        return out.replace(/«[^«»]*»/g, "_____");
      }
      return translate(text, opts);
    }).catch(() => translate(text, opts));
  }

  // ---------- public API ----------
  function translate(text, opts) {
    opts = opts || {};
    const from = opts.from || "en";
    const to = opts.to || "es";
    const src = String(text || "");
    if (!src.trim()) return Promise.resolve("");
    const key = from + "|" + to + "|" + src;
    // The app's own curated Spanish beats machine translation for known texts.
    // It must win over the cache too: a Google result saved before the glossary
    // knew a phrase (or before its data file loaded) would otherwise stick
    // forever — "Standup starts at nine thirty…" kept coming back as
    // "El stand-up empieza…" instead of "La reunión diaria empieza…".
    if (from === "en" && to === "es") {
      const gloss = lookupGlossary(src);
      if (gloss) { cache[key] = gloss; return Promise.resolve(gloss); }
    }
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

  // Prompts quote the term being asked about — "What does the idiom “touch
  // base” mean?" must not come back as "…el modismo “base táctil”…". Only the
  // surrounding wording is translated; the quoted term is passed through.
  function translateKeepingQuotes(text, opts) {
    const src = String(text || "");
    const parts = [];
    const re = /([“"][^”"]*[”"])/g;
    let last = 0, m;
    while ((m = re.exec(src)) !== null) {
      if (m.index > last) parts.push({ t: src.slice(last, m.index), keep: false });
      parts.push({ t: m[0], keep: true });
      last = m.index + m[0].length;
    }
    if (last < src.length) parts.push({ t: src.slice(last), keep: false });
    const todo = parts.filter(p => !p.keep && p.t.trim());
    if (!todo.length) return Promise.resolve(src);
    return Promise.all(todo.map(p => translate(p.t, opts)))
      .then(outs => {
        let i = 0;
        return parts.map(p => (p.keep || !p.t.trim() ? p.t : outs[i++])).join("");
      })
      .catch(() => translate(src, opts)); // fall back to a whole-string pass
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

  // Create a 🌐 button. `btn._trText` is the text to translate, `btn._trAnchor`
  // the element the panel is inserted after, and `btn._trOpts` an optional
  // { from, to } to force the direction (prompts are always EN → ES).
  function button(text, opts) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-tr";
    b.title = "Traducir / Translate";
    b.setAttribute("aria-label", "Translate");
    b.innerHTML = GLOBE_SVG;
    b._trText = text;
    b._trOpts = opts || null;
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
    const o = btn._trOpts || {};
    const text = btn._trText || "";
    const from = o.from || (detect(text) === "es" ? "es" : "en");
    const to = o.to || (from === "es" ? "en" : "es");
    let job;
    if (o.preserveQuotes) job = translateKeepingQuotes(text, { from, to });
    else if (o.blank && from === "en") job = translateWithBlank(text, o.blank, { from, to });
    else job = translate(text, { from, to });
    job.then(t => {
      out.textContent = t;
    }).catch(() => {
      out.classList.add("tr-err");
      out.textContent = Lang.s("Could not translate right now (no connection). Try again.",
                             "No se pudo traducir ahora (sin conexión). Inténtalo de nuevo.");
    });
  }

  return { detect, translate, translateKeepingQuotes, translateWithBlank, lookupGlossary, auto, button, GLOBE_SVG };
})();
