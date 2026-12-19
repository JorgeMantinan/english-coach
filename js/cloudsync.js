// Cloud sync via the Amplify Gen 3 backend: every user's whole payload
// (progress/stats, placement, exam history, daily words, notes, reports and
// the active profile) lives in their own row, protected by row level
// security. Same merge semantics as always: merges, never replaces.
// This replaced the GitHub Gist transport.
window.CloudSync = (function () {
  let syncing = false;
  let lastSync = 0;
  let myProfile = null; // { id, role, email } of the signed-in user
  let profileError = ""; // last profile-create failure, shown in the card

  function backend() {
    return window.Backend && window.Backend.available() ? window.Backend : null;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Build the full progress payload (same shape as export)
  function buildPayload() {
    const data = Storage.load();
    const placement = localStorage.getItem("englishCoach.lastPlacement");
    const examHistory = localStorage.getItem("englishCoach.examHistory");
    const dailyWords = localStorage.getItem("englishCoach.dw.v1");
    return {
      app: "english-coach",
      version: 1,
      syncedAt: new Date().toISOString(),
      device: Storage.deviceId(),
      progress: data,
      placement: placement ? JSON.parse(placement) : null,
      examHistory: examHistory ? JSON.parse(examHistory) : [],
      dailyWords: dailyWords ? JSON.parse(dailyWords) : null,
      reports: window.Reports ? Reports.load() : [],
      reportsClearedAt: window.Reports ? Reports.clearedAt() : "",
      notes: window.Notes ? Notes.load() : [],
      profile: window.Profiles ? Profiles.active() : "",
      volume: window.Settings ? Settings.volume() : 1
    };
  }

  function num(v) { const n = Number(v); return isFinite(n) ? n : 0; }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  // Merge a payload into local storage. NOTHING is overwritten wholesale:
  // progress/daily words/reports merge (see Storage/Reports), placement and
  // exam history keep the newest entry. Replaces the old last-write-wins
  // behaviour that wiped the phone's reports and study time from the PC.
  function applyPayload(payload) {
    if (!payload || payload.app !== "english-coach" || !payload.progress) return false;
    Storage.mergeProgress(payload.progress);
    if (payload.dailyWords) Storage.mergeDw(payload.dailyWords);
    if (window.Reports && payload.reports) {
      // the clear moment travels too, so an old cloud list cannot undo a
      // "borrar todo" done on either device
      if (payload.reportsClearedAt) Reports.absorbClearedAt(payload.reportsClearedAt);
      Reports.merge(payload.reports);
    }
    if (window.Notes && payload.notes) Notes.merge(payload.notes);
    if (window.Profiles && payload.profile && Profiles.DEFS[payload.profile]) {
      try { localStorage.setItem(Profiles.KEY, payload.profile); } catch (e) {}
    }
    // the master volume travels with the account too (newest payload wins)
    if (typeof payload.volume === "number" && isFinite(payload.volume) && window.Settings) {
      Settings.setVolume(payload.volume);
    }

    if (payload.placement) {
      const local = readJson("englishCoach.lastPlacement", null);
      if (!local || num(payload.placement.ts) > num(local.ts)) {
        localStorage.setItem("englishCoach.lastPlacement", JSON.stringify(payload.placement));
      }
    }
    if (payload.examHistory && payload.examHistory.length) {
      const cur = readJson("englishCoach.examHistory", []);
      const key = e => (e && e.ts) ? "t" + e.ts : [e.id, e.date, e.score, e.total].join("|");
      const seen = new Set(cur.map(key));
      payload.examHistory.forEach(e => {
        if (!e || seen.has(key(e))) return;
        seen.add(key(e));
        cur.push(e);
      });
      localStorage.setItem("englishCoach.examHistory", JSON.stringify(cur.slice(-30)));
    }
    return true;
  }

  // This device forgets everything account-scoped (progress, notes, reports,
  // the word queue, exam history, the AI passphrase, the profile) — used on
  // sign-out and when a DIFFERENT account signs in on this browser, so one
  // account's progress is never shown or pushed as another's. Device
  // preferences survive: theme, language and volume.
  function wipeAccountData() {
    const keep = new Set(["englishCoach.theme", "englishCoach.lang", "englishCoach.volume"]);
    const doomed = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.indexOf("englishCoach") === 0 && !keep.has(k)) doomed.push(k);
    }
    doomed.forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
  }

  // ---- session ----
  async function sessionUser() {
    const b = backend();
    if (!b) return null;
    try {
      const { data, error } = await b.session();
      if (error || !data || !data.session) return null;
      return data.session.user || null;
    } catch { return null; }
  }

  // The RLS policies compare against auth.uid(), which is the JWT's `sub`.
  // On social sign-ins session.user.id can be a different identifier, so the
  // profile row is created with the token's own sub — it matches by
  // construction and the with-check can never refuse it.
  function subOf(session) {
    try {
      const jwt = session && (session.access_token || session.token);
      if (!jwt || String(jwt).indexOf(".") === -1) return "";
      const payload = String(jwt).split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const json = JSON.parse(atob(payload));
      return json.sub || "";
    } catch (e) { return ""; }
  }

  // The app writes the profile row once, at first sign-in; the role comes
  // back from the database (the developer's row is flipped to admin there).
  // Order matters: READ first, then create with the JWT's sub (== auth.uid()).
  async function ensureProfile(user) {
    const b = backend();
    if (!b || !user) return null;
    const fallback = { id: user.id, role: "user", email: user.email || "" };
    try {
      let r = await b.getProfile();
      if (r && !r.error && r.data) {
        myProfile = Object.assign({}, r.data, { email: user.email || "" });
        profileError = "";
        return myProfile;
      }
      const raw = await b.session();
      const sub = subOf(raw && raw.data && raw.data.session) || user.id;
      let ins = await b.insertProfile(sub);
      if (ins && ins.error && ins.error.code !== "WRITE_CONFLICT") {
        // the row may already exist under this id: try the merge path
        ins = await b.upsertProfile(sub);
      }
      if (ins && !ins.error && window.Analytics) Analytics.event("signup");
      r = await b.getProfile();
      if (r && !r.error && r.data) {
        myProfile = Object.assign({}, r.data, { email: user.email || "" });
        profileError = "";
      } else {
        myProfile = fallback;
        profileError = (ins && ins.error && (ins.error.code || ins.error.message)) || "row-missing";
        console.error("[sync] profile create failed:", profileError);
      }
    } catch (e) {
      myProfile = fallback;
      profileError = String((e && e.message) || e);
      console.error("[sync] profile create threw:", profileError);
    }
    return myProfile;
  }

  function isAdmin() { return !!(myProfile && myProfile.role === "admin"); }
  function account() { return myProfile; }
  function profileProblem() { return profileError; }

  // ---- transport: one row per user ----
  // Pull the row, merge it into this device, push the merged result back —
  // both directions converge and neither side loses its own work.
  async function sync() {
    const b = backend();
    if (!b) return { ok: false, noBackend: true };
    if (syncing) return { ok: true, skipped: true };
    if (!myProfile) return { ok: false, needsLogin: true };
    syncing = true;
    try {
      let remote = null;
      try {
        const r = await b.getProgressRow();
        if (r && !r.error && r.data && r.data.payload) remote = r.data.payload;
      } catch { /* no readable remote → just push local */ }
      if (remote) applyPayload(remote);
      const payload = buildPayload();
      const w = await b.saveProgress(payload);
      if (w && w.error) throw new Error(w.error.message || w.error.code || "save failed");
      // keep the developer's report feed in step with "borrar todo"
      if (payload.reportsClearedAt) {
        try { await b.clearMyReportsBefore(payload.reportsClearedAt); } catch (e) { /* best effort */ }
      }
      lastSync = Date.now();
      return { ok: true, action: remote ? "merged" : "pushed" };
    } finally {
      syncing = false;
    }
  }

  // One newly saved ⚠️ report → its own row: the developer's feed.
  async function feedReport(report) {
    const b = backend();
    if (!b || !myProfile || !report) return;
    try { await b.insertReport({ payload: report }); } catch (e) { /* silent */ }
    if (window.Analytics) Analytics.event("report_submit", { cat: report.category || "" });
  }

  // Auto-sync hook: call at the end of every session (fire and forget)
  function autoSync() {
    if (!backend() || !myProfile) return;
    if (Date.now() - lastSync < 60000) return;
    sync().catch(() => { /* silent */ });
  }

  async function bootSync() {
    if (!backend()) return;
    try {
      const user = await sessionUser();
      if (!user) return;
      await ensureProfile(user);
      await sync();
    } catch { /* silent */ }
  }

  // ---- mandatory sign-in gate ----
  // "local": no backend configured (the legacy host) — app runs local-only.
  // "login": a backend exists but nobody is signed in.
  // "ready": signed in; profile row ensured.
  async function bootState() {
    if (!backend()) return "local";
    const user = await sessionUser();
    if (!user) return "login";
    await ensureProfile(user);
    return "ready";
  }

  const LOGIN_ERRORS = {
    INVALID_EMAIL_OR_PASSWORD: Lang.s("Wrong email or password.", "Correo o contraseña incorrectos."),
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: Lang.s("An account with that email already exists.", "Ya existe una cuenta con ese correo."),
    PASSWORD_TOO_SHORT: Lang.s("The password is too short.", "La contraseña es demasiado corta."),
    INVALID_EMAIL: Lang.s("That email is not valid.", "Ese correo no es válido."),
    EMAIL_NOT_VERIFIED: Lang.s("Check your email to verify the account.", "Revisa tu correo para verificar la cuenta.")
  };

  function loginStatus(msg, ok) {
    const el = document.getElementById("login-status");
    if (el) {
      el.textContent = msg || "";
      el.style.color = ok ? "var(--green-dark)" : "var(--red)";
    }
  }

  // Renders the sign-in screen and hides the nav until it succeeds.
  function renderLoginGate(onSuccess) {
    const main = document.getElementById("app-main");
    if (!main) { if (onSuccess) onSuccess(); return; }
    document.querySelectorAll(".nav-btn").forEach(b => { b.style.display = "none"; });
    // no personal stats on the welcome screen: nothing is signed in yet
    document.querySelectorAll("#streak-display, .header-stats .stat.xp, #btn-notes-top, #btn-stats-top, #btn-profile-top")
      .forEach(el => { el.style.display = "none"; });
    main.innerHTML = `
      <div class="section-title">👋 ${Lang.s("Welcome", "Bienvenido")}</div>
      <div class="card" style="max-width:460px;margin:0 auto;text-align:center;padding:26px 20px">
        <div style="font-size:40px;margin-bottom:6px">🎓</div>
        <div style="font-weight:800;font-size:17px;margin-bottom:6px">${Lang.s("Sign in to use English Coach", "Inicia sesión para usar English Coach")}</div>
        <p style="color:var(--gray-text);font-size:13.5px;line-height:1.6;margin-bottom:16px">
          ${Lang.s("Your progress, XP, words, notes and reports live <b>in your account</b> and follow you to every device: they merge, they are never lost.",
                   "Tu progreso, XP, palabras, notas y reportes viven <b>en tu cuenta</b> y te siguen a todos tus dispositivos: se fusionan, nunca se pierden.")}
        </p>
        <button class="btn-check" id="btn-login-google" style="background:#ffffff;color:#1f1f1f;border:2px solid var(--gray-border);max-width:300px;width:100%;margin:0 auto 14px">G&nbsp;· ${Lang.s("Continue with Google", "Continuar con Google")}</button>
        <div style="font-size:12px;color:var(--gray-text);margin-bottom:12px">${Lang.s("or with your email", "o con tu correo")}</div>
        <input type="email" id="login-email" placeholder="${Lang.s("you@email.com", "tu@correo.com")}" autocomplete="email"
          style="width:100%;max-width:300px;padding:10px;border:2px solid var(--gray-border);border-radius:10px;margin-bottom:8px;font-size:14px;background:var(--card-bg);color:var(--text)">
        <input type="password" id="login-password" placeholder="${Lang.s("Password", "Contraseña")}" autocomplete="current-password"
          style="width:100%;max-width:300px;padding:10px;border:2px solid var(--gray-border);border-radius:10px;margin-bottom:12px;font-size:14px;background:var(--card-bg);color:var(--text)">
        <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
          <button class="btn-check" id="btn-login-email" style="background:var(--green);max-width:160px">${Lang.s("Sign in", "Entrar")}</button>
          <button class="btn-check" id="btn-login-signup" style="background:var(--blue);max-width:160px">${Lang.s("Create account", "Crear cuenta")}</button>
        </div>
        <div id="login-status" style="margin-top:12px;font-size:13.5px;font-weight:700;min-height:18px"></div>
        <div style="font-size:12px;margin-top:8px">
          <a href="privacy.html" style="color:var(--gray-text);text-decoration:underline">${Lang.s("Privacy policy", "Política de privacidad")}</a>
        </div>
      </div>`;

    const email = document.getElementById("login-email");
    const pass = document.getElementById("login-password");

    const finish = async () => {
      const user = await sessionUser();
      if (!user) { loginStatus(Lang.s("Could not open the session.", "No se pudo abrir la sesión.")); return; }
      // a DIFFERENT account on this browser: forget the previous one's data
      // first, or its progress would be shown (and pushed) as the new user's
      let prev = "";
      try { prev = localStorage.getItem("englishCoach.accountId") || ""; } catch (e) {}
      if (prev && prev !== user.id) wipeAccountData();
      try { localStorage.setItem("englishCoach.accountId", user.id); } catch (e) {}
      await ensureProfile(user);
      if (window.Analytics) Analytics.event("login");
      await sync().catch(() => {});
      document.querySelectorAll(".nav-btn").forEach(b => { b.style.display = ""; });
      document.querySelectorAll("#streak-display, .header-stats .stat.xp, #btn-notes-top, #btn-stats-top, #btn-profile-top")
        .forEach(el => { el.style.display = ""; });
      if (onSuccess) onSuccess();
    };
    const report = (error) => {
      if (!error) { loginStatus(Lang.s("Something went wrong.", "Algo salió mal.")); return; }
      if (error.status === 0) { loginStatus(Lang.s("Cannot reach the server.", "No se puede contactar con el servidor.")); return; }
      loginStatus(LOGIN_ERRORS[error.code] || error.message || ("Error " + (error.code || "")));
    };

    document.getElementById("btn-login-google").addEventListener("click", async () => {
      loginStatus(Lang.s("Opening Google…", "Abriendo Google…"), true);
      const { data, error } = await backend().signInGoogle(location.href.split("#")[0]);
      if (data && data.url) { location.assign(data.url); return; }
      report(error);
    });

    const doEmail = async (signup) => {
      const e = (email.value || "").trim();
      const p = pass.value || "";
      if (!e || !p) { loginStatus(Lang.s("Enter your email and password.", "Escribe correo y contraseña.")); return; }
      loginStatus(signup
        ? Lang.s("Creating account…", "Creando cuenta…")
        : Lang.s("Signing in…", "Entrando…"), true);
      const { data, error } = signup
        ? await backend().signUpEmail(e, p, e.split("@")[0])
        : await backend().signInEmail(e, p);
      if (error) { report(error); return; }
      if (data && data.session) { await finish(); return; }
      loginStatus(Lang.s("Account created. Check your email to verify it.",
                         "Cuenta creada. Revisa tu correo para verificarla."), true);
    };
    document.getElementById("btn-login-email").addEventListener("click", () => doEmail(false));
    document.getElementById("btn-login-signup").addEventListener("click", () => doEmail(true));
    pass.addEventListener("keydown", ev => { if (ev.key === "Enter") doEmail(false); });
  }

  // UI: the account card rendered in Stats
  function syncCardHTML() {
    if (!backend()) {
      return `
        <div class="card">
          <div style="font-weight:800;margin-bottom:4px">☁️ ${Lang.s("Cloud sync", "Sincronización")}</div>
          <p style="color:var(--gray-text);font-size:13px;line-height:1.55">
            ${Lang.s("This copy has no backend configured: progress stays on this device only.",
                     "Esta copia no tiene backend configurado: el progreso se guarda solo en este dispositivo.")}
          </p>
        </div>`;
    }
    const email = (myProfile && myProfile.email) || "";
    const admin = isAdmin();
    return `
      <div class="card">
        <div style="font-weight:800;margin-bottom:4px">👤 ${Lang.s("Account", "Cuenta")}</div>
        <p style="color:var(--gray-text);font-size:13px;margin-bottom:12px;line-height:1.55">
          ${Lang.s("Your progress is saved to your account.",
                   "Tu progreso se guarda asociado a tu correo.")}
          ${email ? `<br><span style="color:var(--green-dark);font-weight:700">✓ ${esc(email)}</span>` : ""}
          ${profileError ? `<br><span style="color:var(--red);font-weight:700">⚠️ profile: ${esc(profileError)}</span>` : ""}
          ${admin ? `<br><span style="color:var(--orange);font-weight:700">👑 Admin</span>` : ""}
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          ${admin ? `<button class="btn-check" id="btn-cloud-sync" style="background:var(--blue);flex:1;min-width:160px">🔄 ${Lang.s("Update progress", "Actualizar progreso")}</button>` : ""}
          <button class="btn-check" id="btn-cloud-signout" style="background:var(--gray-border);color:var(--text);flex:1;min-width:140px">${Lang.s("Sign out", "Cerrar sesión")}</button>
          ${admin ? "" : `<button class="btn-check" id="btn-delete-account" style="background:var(--red);flex:1;min-width:200px">🗑 ${Lang.s("Delete my account", "Borrar mi cuenta")}</button>`}
        </div>
        <div style="margin-top:8px;font-size:12.5px">
          <a href="privacy.html" style="color:var(--gray-text);text-decoration:underline">${Lang.s("Privacy policy", "Política de privacidad")}</a>
        </div>
        <div id="cloud-status" style="margin-top:10px;font-size:13px;color:var(--gray-text)"></div>
      </div>`;
  }

  function bindSyncCard() {
    const status = document.getElementById("cloud-status");
    const syncBtn = document.getElementById("btn-cloud-sync");
    if (syncBtn) syncBtn.addEventListener("click", async () => {
      if (status) status.textContent = Lang.s("Syncing…", "Sincronizando…");
      try {
        const r = await sync();
        if (status) status.innerHTML = r.skipped
          ? `<span style="color:var(--gray-text)">${Lang.s("A sync is already running.", "Ya hay una sincronización en curso.")}</span>`
          : r.ok
            ? `<span style="color:var(--green-dark)">✓ ` + (r.action === "merged"
                ? Lang.s("Merged with the cloud — this device and the cloud both kept everything",
                         "Fusionado con la nube — este dispositivo y la nube lo conservaron todo")
                : Lang.s("Progress pushed to cloud", "Progreso subido a la nube")) + '</span>'
            : `<span style="color:var(--red)">✗ ${Lang.s("Not signed in.", "No has iniciado sesión.")}</span>`;
      } catch (e) {
        if (status) status.innerHTML = '<span style="color:var(--red)">✗ ' + esc(e.message) + '</span>';
      }
    });
    const out = document.getElementById("btn-cloud-signout");
    if (out) out.addEventListener("click", async () => {
      const go = await Dialog.confirm({
        title: Lang.s("Sign out", "Cerrar sesión"),
        message: Lang.s("Sign out? Your progress stays in your account; this device will ask you to sign in again.",
                        "¿Cerrar sesión? Tu progreso se queda en tu cuenta; este dispositivo te pedirá iniciar sesión otra vez."),
        okLabel: Lang.s("Sign out", "Cerrar sesión"),
        cancelLabel: Lang.s("Cancel", "Cancelar")
      });
      if (!go) return;
      // this device forgets the account's data: the next account must not
      // inherit progress, notes, reports or the AI passphrase
      wipeAccountData();
      try { if (backend()) await backend().signOut(); } catch (e) { /* ignore */ }
      location.reload();
    });
    // right to erasure: delete every account-scoped row (RLS scopes it to
    // self), then sign out and wipe this device. Hidden from admins so the
    // owner cannot delete the only admin row by accident.
    const del = document.getElementById("btn-delete-account");
    if (del) del.addEventListener("click", async () => {
      const go = await Dialog.confirm({
        title: Lang.s("Delete my account", "Borrar mi cuenta"),
        message: Lang.s("This permanently deletes your progress, notes, reports and metrics. It cannot be undone. Continue?",
                        "Esto elimina para siempre tu progreso, notas, informes y métricas. No se puede deshacer. ¿Continuar?"),
        okLabel: Lang.s("Delete everything", "Borrar todo"),
        cancelLabel: Lang.s("Cancel", "Cancelar")
      });
      if (!go) return;
      const go2 = await Dialog.confirm({
        title: Lang.s("Are you sure?", "¿Seguro?"),
        message: Lang.s("Last chance: your account cannot be recovered after this.",
                        "Última oportunidad: tu cuenta no se podrá recuperar después."),
        okLabel: Lang.s("Yes, delete it", "Sí, borrarla"),
        cancelLabel: Lang.s("Keep my account", "Conservar mi cuenta")
      });
      if (!go2) return;
      const st = document.getElementById("cloud-status");
      if (st) st.textContent = Lang.s("Deleting…", "Borrando…");
      try {
        if (backend() && typeof backend().deleteMyData === "function") await backend().deleteMyData();
        wipeAccountData();
        try { if (backend()) await backend().signOut(); } catch (e) { /* ignore */ }
      } catch (e) {
        if (st) st.innerHTML = '<span style="color:var(--red)">✗ ' + esc(e.message) + "</span>";
        return;
      }
      location.reload();
    });
  }

  return {
    sync, autoSync, bootSync, bootState, renderLoginGate, feedReport,
    syncCardHTML, bindSyncCard, buildPayload, applyPayload, wipeAccountData,
    isAdmin, account, profileProblem, isConfigured: () => !!backend()
  };
})();
