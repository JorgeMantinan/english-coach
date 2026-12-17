// Notas: the learner's own notepad — words, phrases, mnemonics to review on
// their own ("though - Nota: se dice douh"). Only what the learner types; it
// never shows app-provided answers, so there is nothing to cheat with.
// Kept in this browser and part of the sync payload (merged, never replaced).
window.Notes = (function () {
  const KEY = "englishCoach.notes";
  const MAX = 300;

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }

  function persist(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX))); } catch (e) { /* quota */ }
  }

  function count() { return load().length; }

  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  function stamp() { return new Date().toISOString(); }

  function add(text) {
    const list = load();
    const now = stamp();
    const entry = {
      id: "n" + Date.now() + Math.random().toString(36).slice(2, 6),
      text: String(text == null ? "" : text),
      created: now,
      updated: now
    };
    list.push(entry);
    persist(list);
    return entry;
  }

  function update(id, text) {
    const list = load();
    const n = list.find(x => x && x.id === id);
    if (!n) return null;
    n.text = String(text == null ? "" : text);
    n.updated = stamp();
    persist(list);
    return n;
  }

  function remove(id) {
    const list = load().filter(x => x && x.id !== id);
    persist(list);
    return list;
  }

  // Cloud sync: union by id; when both devices edited the same note, the
  // newest edit wins (reports are append-only, notes are not).
  function merge(list) {
    const cur = load();
    const byId = new Map(cur.map(n => [n && n.id, n]));
    (Array.isArray(list) ? list : []).forEach(n => {
      if (!n || !n.id || typeof n.text !== "string") return;
      const local = byId.get(n.id);
      if (!local) {
        cur.push(n);
        byId.set(n.id, n);
        return;
      }
      const lu = String(local.updated || local.created || "");
      const ru = String(n.updated || n.created || "");
      if (ru > lu) {
        cur[cur.indexOf(local)] = n;
        byId.set(n.id, n);
      }
    });
    cur.sort((a, b) => String((a && a.created) || "").localeCompare(String((b && b.created) || "")));
    persist(cur);
    return cur;
  }

  // ---------- dialog (mirrors the Report dialog's look) ----------
  let openDialog = null;

  function fmtDate(iso) {
    const d = new Date(iso);
    return isNaN(d.getTime()) ? "" : d.toLocaleString();
  }

  function toast(msg) {
    if (window.Reports && typeof Reports.toast === "function") Reports.toast(msg);
  }

  function renderList(overlay) {
    const box = overlay.querySelector(".notes-list");
    if (!box) return;
    const list = load().slice().reverse(); // newest first
    if (!list.length) {
      box.innerHTML = `<p class="notes-empty">${Lang.s("No notes yet — write one above.", "Aún no hay notas — escribe una arriba.")}</p>`;
      return;
    }
    box.innerHTML = list.map(n => `
      <div class="note-item" data-id="${n.id}">
        <div class="note-text"></div>
        <div class="note-meta"></div>
        <div class="note-acts">
          <button class="note-btn" data-act="edit" data-id="${n.id}">✏️ ${Lang.s("Edit", "Editar")}</button>
          <button class="note-btn danger" data-act="del" data-id="${n.id}">🗑 ${Lang.s("Delete", "Borrar")}</button>
        </div>
      </div>`).join("");
    // textContent, never innerHTML: notes are the learner's own words
    box.querySelectorAll(".note-item").forEach(item => {
      const n = list.find(x => x && x.id === item.dataset.id);
      if (!n) return;
      item.querySelector(".note-text").textContent = n.text;
      item.querySelector(".note-meta").textContent = fmtDate(n.updated || n.created);
    });
  }

  function open() {
    close();
    const overlay = document.createElement("div");
    overlay.className = "report-overlay";
    overlay.innerHTML = `
      <div class="report-modal notes-modal" role="dialog" aria-modal="true" aria-label="${Lang.s("Notes", "Notas")}">
        <div class="report-head">
          <span class="report-title">📝 ${Lang.s("Notes", "Notas")}</span>
          <button class="btn-close" data-act="close" title="${Lang.s("Close", "Cerrar")}">✕</button>
        </div>
        <p style="font-size:13px;color:var(--gray-text);margin-bottom:8px">
          ${Lang.s("Jot down words or phrases to review on your own.", "Anota palabras o frases para repasar por tu cuenta.")}
        </p>
        <textarea class="report-note" id="note-new" rows="2"
          placeholder="though - Nota: se dice douh"></textarea>
        <div class="report-actions">
          <button class="report-btn primary" data-act="add">${Lang.s("Save note", "Guardar nota")}</button>
        </div>
        <div class="notes-list"></div>
      </div>`;
    document.body.appendChild(overlay);
    document.body.classList.add("no-scroll-modal");
    openDialog = overlay;
    renderList(overlay);

    function afterChange(msg) {
      renderList(overlay);
      if (window.CloudSync && typeof CloudSync.autoSync === "function") CloudSync.autoSync();
      toast(msg);
    }

    overlay.addEventListener("click", e => {
      const el = e.target.closest ? e.target.closest("[data-act]") : null;
      if (!el) {
        if (e.target === overlay) close();
        return;
      }
      const act = el.dataset.act;
      if (act === "close") { close(); return; }
      if (act === "add") {
        const ta = overlay.querySelector("#note-new");
        const text = ta.value.trim();
        if (!text) { ta.classList.add("error"); ta.focus(); return; }
        add(text);
        ta.value = "";
        ta.classList.remove("error");
        afterChange(Lang.s("✓ Note saved", "✓ Nota guardada"));
        ta.focus();
        return;
      }
      const id = el.dataset.id;
      const item = id ? overlay.querySelector(`.note-item[data-id="${id}"]`) : null;
      if (act === "edit" && item) {
        const note = load().find(n => n && n.id === id);
        if (!note) return;
        item.innerHTML = `
          <textarea class="report-note" rows="2"></textarea>
          <div class="note-acts">
            <button class="note-btn" data-act="save" data-id="${id}">${Lang.s("Save", "Guardar")}</button>
            <button class="note-btn danger" data-act="cancel" data-id="${id}">${Lang.s("Cancel", "Cancelar")}</button>
          </div>`;
        const ta = item.querySelector("textarea");
        ta.value = note.text;
        ta.focus();
        return;
      }
      if (act === "save" && item) {
        const ta = item.querySelector("textarea");
        const text = ta ? ta.value.trim() : "";
        if (!text) { if (ta) ta.classList.add("error"); return; }
        update(id, text);
        afterChange(Lang.s("✓ Note updated", "✓ Nota actualizada"));
        return;
      }
      if (act === "cancel") { renderList(overlay); return; }
      if (act === "del") {
        // asked through the app's own dialog (the native confirm() cannot be
        // styled) — everything else in this handler stays synchronous
        Dialog.confirm({
          title: Lang.s("Delete this note?", "¿Borrar esta nota?"),
          message: Lang.s("Delete this note? This cannot be undone.", "¿Borrar esta nota? No se puede deshacer."),
          okLabel: Lang.s("Delete", "Borrar"),
          cancelLabel: Lang.s("Cancel", "Cancelar")
        }).then(go => {
          if (!go) return;
          remove(id);
          afterChange(Lang.s("✓ Note deleted", "✓ Nota borrada"));
        });
        return;
      }
    });

    setTimeout(() => {
      const ta = overlay.querySelector("#note-new");
      if (ta) ta.focus();
    }, 30);
  }

  function close() {
    if (openDialog) { openDialog.remove(); openDialog = null; }
    document.body.classList.remove("no-scroll-modal");
  }

  function isOpen() { return !!openDialog; }

  return { load, add, update, remove, clear, count, merge, open, close, isOpen };
})();
