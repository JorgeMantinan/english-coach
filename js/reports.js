// User-facing bug reports: stored in this browser and exportable as Markdown
// (no backend — the file is downloaded and handed over for review).
window.Reports = (function () {
  const KEY = "englishCoach.reports";
  // Moment of the last "borrar todo": the cloud would otherwise merge every
  // old report straight back on the next sync.
  const CLEARED_KEY = "englishCoach.reportsClearedAt";
  const FILENAME = "informes-english-coach.md";

  const CATEGORIES = [
    { id: "traduccion", label: "🌐 Translation", labelEs: "🌐 Traducción" },
    { id: "audio", label: "🔊 Audio ≠ text", labelEs: "🔊 Audio ≠ texto" },
    { id: "contenido", label: "❌ Answer / content", labelEs: "❌ Respuesta / contenido" },
    { id: "ui", label: "🎨 Interface", labelEs: "🎨 Interfaz" },
    { id: "otro", label: "⚠️ Other", labelEs: "⚠️ Otro" }
  ];

  function labelFor(id) {
    const c = CATEGORIES.find(x => x.id === id);
    return c ? Lang.s(c.label, c.labelEs) : Lang.s("⚠️ Other", "⚠️ Otro");
  }

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }

  function persist(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(-200))); } catch (e) { /* quota */ }
  }

  function count() { return load().length; }

  // ISO moment of the last clear ("" when never cleared).
  function clearedAt() {
    try { return localStorage.getItem(CLEARED_KEY) || ""; } catch (e) { return ""; }
  }

  // The tombstone is shared between devices: the newest one wins, so a clear
  // done on the phone also stops the PC from sending the old reports back.
  function absorbClearedAt(ts) {
    if (!ts) return clearedAt();
    const cur = clearedAt();
    if (String(ts) > cur) {
      try { localStorage.setItem(CLEARED_KEY, String(ts)); } catch (e) { /* quota */ }
    }
    return clearedAt();
  }

  // Is this report older than the last "borrar todo"? Strict "<" so a report
  // written in the very same millisecond as the clear survives it.
  function beforeClear(r) {
    const cut = clearedAt();
    if (!cut) return false; // never cleared → nothing is old enough to drop
    return String((r && r.ts) || "") < cut;
  }

  function clear() {
    try {
      localStorage.setItem(CLEARED_KEY, new Date().toISOString());
      localStorage.removeItem(KEY);
    } catch (e) { /* quota */ }
  }

  function add(report) {
    const list = load();
    const entry = Object.assign({ id: "r" + Date.now(), ts: new Date().toISOString() }, report);
    list.push(entry);
    persist(list);
    return entry;
  }

  // Union with another device's list (cloud sync): reports are append-only, so
  // every id is kept once and the newest 200 survive. Anything older than the
  // last "borrar todo" is dropped, otherwise the cloud would undo the clear.
  function merge(list) {
    const cur = load().filter(r => !beforeClear(r));
    const seen = new Set(cur.map(r => r && r.id));
    (Array.isArray(list) ? list : []).forEach(r => {
      if (!r || !r.id || seen.has(r.id) || beforeClear(r)) return;
      seen.add(r.id);
      cur.push(r);
    });
    cur.sort((a, b) => String((a && a.ts) || "").localeCompare(String((b && b.ts) || "")));
    persist(cur);
    return cur;
  }

  // ---------- what the learner is looking at right now ----------
  function text(sel, root) {
    const el = (root || document).querySelector(sel);
    return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : "";
  }

  function capture() {
    const body = document.getElementById("session-body");
    const options = [];
    const spoken = [];
    if (body) {
      body.querySelectorAll(".mc-row").forEach(row => {
        const t = row.querySelector(".mc-option");
        const a = row.querySelector(".btn-opt-audio");
        if (t) options.push({
          text: String(t.textContent || "").trim(),
          // what the 🔊 actually says — differs from the text when IPA,
          // contractions or "(e.g. …)" were stripped
          say: a && a.dataset.say ? a.dataset.say : ""
        });
      });
      body.querySelectorAll("[data-say]").forEach(b => spoken.push(b.dataset.say));
    }
    const footer = document.getElementById("session-footer");
    const progress = document.getElementById("progress-fill");
    const active = document.querySelector(".nav-btn.active");
    const main = document.getElementById("app-main");
    return {
      url: location.href,
      ua: navigator.userAgent,
      theme: document.body.classList.contains("dark") ? "dark" : "light",
      view: active && active.dataset ? active.dataset.view : "",
      progress: progress ? progress.style.width : "",
      prompt: text("#session-body .q-prompt"),
      sentence: text("#session-body .q-sent"),
      sub: text("#session-body .q-sub"),
      options,
      feedback: footer ? String(footer.textContent || "").replace(/\s+/g, " ").trim() : "",
      spoken,
      viewText: main ? String(main.textContent || "").replace(/\s+/g, " ").trim().slice(0, 700) : ""
    };
  }

  // ---------- Markdown export ----------
  function toMarkdown(list) {
    const lines = [
      Lang.s("# Reports — English Coach", "# Informes — English Coach"),
      "",
      Lang.s(`Exported: ${new Date().toLocaleString()} · total **${list.length}**`,
             `Exportados: ${new Date().toLocaleString()} · total **${list.length}**`),
      "",
      Lang.s("> Each block carries the statement, the options, **what is written and what is heard** so audio and text can be compared, plus the translation shown.",
             "> Cada bloque lleva el enunciado, las opciones, **lo escrito y lo que suena** para comparar audio y texto, más la traducción mostrada."),
      ""
    ];
    list.slice().reverse().forEach((r, i) => {
      const n = list.length - i;
      lines.push(`## [${n}] ${String(r.ts || "").replace("T", " ").slice(0, 16)} — ${labelFor(r.category)}`);
      if (r.note) lines.push("", Lang.s(`**Note:** ${r.note}`, `**Nota:** ${r.note}`));
      const c = r.ctx || {};
      lines.push("");
      lines.push(Lang.s(`- **Screen:** ${c.view || "?"}${c.progress ? " · progress " + c.progress : ""}`,
                        `- **Pantalla:** ${c.view || "?"}${c.progress ? " · progreso " + c.progress : ""}`));
      lines.push(`- **URL:** ${c.url || ""}`);
      lines.push(Lang.s(`- **Theme:** ${c.theme || "?"} · **Browser:** ${c.ua || ""}`,
                        `- **Tema:** ${c.theme || "?"} · **Navegador:** ${c.ua || ""}`));
      if (c.session) lines.push(Lang.s(`- **Session:** question ${c.session.idx} of ${c.session.total} · type \`${c.session.type}\``,
                                       `- **Sesión:** pregunta ${c.session.idx} de ${c.session.total} · tipo \`${c.session.type}\``));
      if (c.prompt) lines.push("", Lang.s(`**Statement:** ${c.prompt}`, `**Enunciado:** ${c.prompt}`));
      if (c.sentence) lines.push(Lang.s(`**Sentence:** ${c.sentence}`, `**Frase:** ${c.sentence}`));
      if (c.sub) lines.push(Lang.s(`**Subtitle:** ${c.sub}`, `**Subtítulo:** ${c.sub}`));
      if (c.options && c.options.length) {
        lines.push("", Lang.s("**Options** (written → what is heard):", "**Opciones** (escrito → lo que suena):"));
        c.options.forEach(o => {
          const diff = o.say && o.say !== o.text;
          lines.push(`- “${o.text}”${diff ? `  🔊 ${Lang.s("says", "dice")}: “${o.say}”` : ""}`);
        });
      }
      if (c.feedback) lines.push("", Lang.s(`**Result:** ${c.feedback}`, `**Resultado:** ${c.feedback}`));
      if (c.spoken && c.spoken.length) {
        lines.push("", Lang.s(`**Available audio:** ${c.spoken.map(s => `“${s}”`).join(" · ")}`,
                              `**Audios disponibles:** ${c.spoken.map(s => `“${s}”`).join(" · ")}`));
      }
      if (c.viewText && !c.prompt) lines.push("", Lang.s(`**View:** ${c.viewText}`, `**Vista:** ${c.viewText}`));
      lines.push("");
    });
    return lines.join("\n");
  }

  function download(text, filename) {
    const blob = new Blob(["﻿" + text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || FILENAME;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  function downloadAll() {
    const list = load();
    if (!list.length) return false;
    download(toMarkdown(list), FILENAME);
    return true;
  }

  // ---------- dialog ----------
  function toast(msg) {
    let t = document.getElementById("report-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "report-toast";
      t.className = "report-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2600);
  }

  let openDialog = null;

  function open(opts) {
    opts = opts || {};
    close();
    const ctx = opts.ctx || capture();
    let category = opts.category || "otro";

    const overlay = document.createElement("div");
    overlay.className = "report-overlay";
    overlay.innerHTML = `
      <div class="report-modal" role="dialog" aria-modal="true" aria-label="${Lang.s("Report a problem", "Reportar un problema")}">
        <div class="report-head">
          <span class="report-title">⚠️ ${Lang.s("Report a problem", "Reportar un problema")}</span>
          <button class="btn-close" data-act="cancel" title="${Lang.s("Close", "Cerrar")}">✕</button>
        </div>
        <div class="report-chips">
          ${CATEGORIES.map(c => `<button class="report-chip ${c.id === category ? "active" : ""}" data-cat="${c.id}">${Lang.s(c.label, c.labelEs)}</button>`).join("")}
        </div>
        <div class="report-ctx-wrap">
          <div class="report-ctx-label">${Lang.s("What you're reporting", "Lo que vas a reportar")}</div>
          <pre class="report-ctx"></pre>
        </div>
        <textarea class="report-note" rows="3" placeholder="${Lang.s("What's happening? (optional if you already picked a category)", "¿Qué ocurre? (opcional si ya has elegido una categoría)")}"></textarea>
        <div class="report-actions">
          <button class="report-btn ghost" data-act="cancel">${Lang.s("Cancel", "Cancelar")}</button>
          <button class="report-btn" data-act="save">${Lang.s("Save", "Guardar")}</button>
          <button class="report-btn primary" data-act="save-dl">${Lang.s("Save and download .md", "Guardar y descargar .md")}</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    document.body.classList.add("no-scroll-modal");
    openDialog = overlay;

    const ctxEl = overlay.querySelector(".report-ctx");
    const noteEl = overlay.querySelector(".report-note");
    const preview = ctx;
    ctxEl.textContent = [
      preview.prompt ? Lang.s("Statement: ", "Enunciado: ") + preview.prompt : "",
      preview.sentence ? Lang.s("Sentence: ", "Frase: ") + preview.sentence : "",
      preview.sub ? Lang.s("Subtitle: ", "Subtítulo: ") + preview.sub : "",
      ...(preview.options || []).map(o => {
        const diff = o.say && o.say !== o.text;
        return Lang.s(`Option: “${o.text}”`, `Opción: “${o.text}”`) + (diff ? `  🔊 ${Lang.s("says", "dice")}: “${o.say}”` : "");
      }),
      preview.feedback ? Lang.s("Result: ", "Resultado: ") + preview.feedback : "",
      "URL: " + (preview.url || ""),
      Lang.s("Screen: ", "Pantalla: ") + (preview.view || "") + (preview.session ? ` (${Lang.s("question", "pregunta")} ${preview.session.idx}/${preview.session.total})` : "")
    ].filter(Boolean).join("\n") || Lang.s("(no question context)", "(sin contexto de pregunta)");

    overlay.querySelectorAll(".report-chip").forEach(b => {
      b.addEventListener("click", () => {
        category = b.dataset.cat;
        overlay.querySelectorAll(".report-chip").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
      });
    });

    overlay.addEventListener("click", e => {
      const act = e.target.getAttribute && e.target.getAttribute("data-act");
      if (!act && e.target === overlay) { close(); return; }
      if (act === "cancel") { close(); return; }
      if (act === "save" || act === "save-dl") {
        const note = noteEl.value.trim();
        if (!note && category === "otro") {
          noteEl.classList.add("error");
          noteEl.focus();
          return;
        }
        const entry = add({ category, note, ctx });
        // straight to the other device: reports are part of the sync payload
        if (window.CloudSync && typeof CloudSync.autoSync === "function") CloudSync.autoSync();
        // and to the developer's feed (one row per report; RLS: author + admin)
        if (window.CloudSync && typeof CloudSync.feedReport === "function") CloudSync.feedReport(entry);
        const total = count();
        if (act === "save-dl") downloadAll();
        close();
        toast(act === "save-dl"
          ? Lang.s(`✓ Report saved · ${total} in total · file downloaded`, `✓ Informe guardado · ${total} en total · archivo descargado`)
          : Lang.s(`✓ Report saved (${total})`, `✓ Informe guardado (${total})`));
        if (opts.onSaved) opts.onSaved(entry, total);
      }
    });

    setTimeout(() => noteEl.focus(), 30);
  }

  function close() {
    if (openDialog) { openDialog.remove(); openDialog = null; }
    document.body.classList.remove("no-scroll-modal");
  }

  function isOpen() { return !!openDialog; }

  return { CATEGORIES, capture, load, add, merge, count, clear, clearedAt, absorbClearedAt, toMarkdown, download, downloadAll, open, close, isOpen, toast, FILENAME };
})();
