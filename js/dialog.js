// In-app confirm() / alert() dialogs.
//
// The browser's native dialogs cannot be styled, freeze the whole page and
// look out of place inside the app, so every confirmation is rendered here
// instead. Both return a promise:
//
//   Dialog.confirm({ title, message, okLabel, cancelLabel }) → true / false
//   Dialog.alert({ title, message, okLabel })                → resolves on OK
//
// ESC, a click on the backdrop and Cancel all count as "no".
window.Dialog = (function () {
  let current = null; // { overlay, resolve, addedLock, onKey }

  function close(result) {
    if (!current) return;
    const c = current;
    current = null;
    document.removeEventListener("keydown", c.onKey, true);
    c.overlay.remove();
    // Only unlock the page if THIS dialog locked it: a report or the notepad
    // may still be open underneath and needs its own lock.
    if (c.addedLock) document.body.classList.remove("no-scroll-modal");
    c.resolve(result);
  }

  function show(opts) {
    opts = opts || {};
    const cancelValue = opts.cancelValue === undefined ? false : opts.cancelValue;
    if (current) close(cancelValue); // one dialog at a time: the new one wins

    const overlay = document.createElement("div");
    overlay.className = "dlg-overlay";
    const modal = document.createElement("div");
    modal.className = "dlg-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");

    const title = document.createElement("div");
    title.className = "dlg-title";
    title.textContent = opts.title || "";

    const msg = document.createElement("div");
    msg.className = "dlg-msg";
    msg.textContent = opts.message || "";

    const actions = document.createElement("div");
    actions.className = "dlg-actions";
    const mkBtn = (label, cls, act) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "report-btn" + (cls ? " " + cls : "");
      b.setAttribute("data-dlg", act);
      b.textContent = label;
      actions.appendChild(b);
      return b;
    };
    if (opts.cancelLabel) mkBtn(opts.cancelLabel, "ghost", "cancel");
    const okBtn = mkBtn(opts.okLabel || "OK", "primary", "ok");

    modal.appendChild(title);
    modal.appendChild(msg);
    modal.appendChild(actions);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    const addedLock = !document.body.classList.contains("no-scroll-modal");
    if (addedLock) document.body.classList.add("no-scroll-modal");

    let resolve;
    const promise = new Promise(r => { resolve = r; });
    const onKey = e => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(cancelValue); }
    };
    current = { overlay, resolve, addedLock, onKey };
    document.addEventListener("keydown", onKey, true);

    overlay.addEventListener("click", e => {
      if (e.target === overlay) { close(cancelValue); return; } // backdrop = cancel
      const act = e.target.getAttribute && e.target.getAttribute("data-dlg");
      if (act === "ok") close(true);
      else if (act === "cancel") close(cancelValue);
    });

    setTimeout(() => { try { okBtn.focus(); } catch (e) { /* gone */ } }, 30);
    return promise;
  }

  function confirm(opts) {
    return show(Object.assign({ cancelValue: false }, opts || {}));
  }

  function alert(opts) {
    opts = opts || {};
    // no Cancel button: only ESC / backdrop dismiss it (still resolves)
    return show({
      title: opts.title, message: opts.message, okLabel: opts.okLabel || "OK",
      cancelValue: true
    });
  }

  return { confirm, alert, close: () => close(false), isOpen: () => !!current };
})();
