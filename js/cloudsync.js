// Cloud sync via GitHub Gist (free, private).
// User provides a GitHub token with "gist" scope. Progress auto-syncs to a private Gist.
window.CloudSync = (function () {
  const TOKEN_KEY = "englishCoach.ghToken";
  const GIST_KEY = "englishCoach.ghGistId";
  const GIST_FILENAME = "progress.json";
  const API = "https://api.github.com";

  let syncing = false;
  let lastSync = 0;

  function getToken() { return localStorage.getItem(TOKEN_KEY) || ""; }
  function getGistId() { return localStorage.getItem(GIST_KEY) || ""; }

  function setToken(t) {
    if (t) localStorage.setItem(TOKEN_KEY, t.trim());
    else localStorage.removeItem(TOKEN_KEY);
  }
  function setGistId(id) {
    if (id) localStorage.setItem(GIST_KEY, id.trim());
    else localStorage.removeItem(GIST_KEY);
  }

  function headers() {
    return {
      "Authorization": "Bearer " + getToken(),
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json"
    };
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
      progress: data,
      placement: placement ? JSON.parse(placement) : null,
      examHistory: examHistory ? JSON.parse(examHistory) : [],
      dailyWords: dailyWords ? JSON.parse(dailyWords) : null
    };
  }

  // Apply a payload to local storage
  function applyPayload(payload) {
    if (!payload || payload.app !== "english-coach" || !payload.progress) return false;
    localStorage.setItem("englishCoach.v1", JSON.stringify(payload.progress));
    if (payload.placement) localStorage.setItem("englishCoach.lastPlacement", JSON.stringify(payload.placement));
    if (payload.examHistory) localStorage.setItem("englishCoach.examHistory", JSON.stringify(payload.examHistory));
    // older payloads have no daily words → keep whatever this device has
    if (payload.dailyWords) localStorage.setItem("englishCoach.dw.v1", JSON.stringify(payload.dailyWords));
    return true;
  }

  // Find an existing Gist for english-coach, or create one
  async function findOrCreateGist() {
    const existing = getGistId();
    if (existing) {
      // verify it still exists
      try {
        const r = await fetch(API + "/gists/" + existing, { headers: headers() });
        if (r.ok) return existing;
      } catch { /* fall through to search */ }
    }
    // search our gists for the filename
    try {
      const r = await fetch(API + "/gists?per_page=100", { headers: headers() });
      if (r.ok) {
        const gists = await r.json();
        const found = gists.find(g => g.files && g.files[GIST_FILENAME]);
        if (found) { setGistId(found.id); return found.id; }
      }
    } catch { /* ignore */ }
    // create new private gist
    const r = await fetch(API + "/gists", {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        description: "English Coach progress (auto-sync)",
        public: false,
        files: { [GIST_FILENAME]: { content: JSON.stringify(buildPayload(), null, 2) } }
      })
    });
    if (!r.ok) throw new Error("Could not create Gist: " + r.status);
    const g = await r.json();
    setGistId(g.id);
    return g.id;
  }

  // Push current local progress to the Gist
  async function push() {
    if (!getToken()) throw new Error("No GitHub token configured.");
    if (syncing) return { skipped: true };
    syncing = true;
    try {
      const id = await findOrCreateGist();
      const r = await fetch(API + "/gists/" + id, {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({
          files: { [GIST_FILENAME]: { content: JSON.stringify(buildPayload(), null, 2) } }
        })
      });
      if (!r.ok) throw new Error("Push failed: " + r.status);
      lastSync = Date.now();
      return { ok: true, gistId: id };
    } finally {
      syncing = false;
    }
  }

  // Pull progress from the Gist (if it's newer than local)
  async function pull() {
    if (!getToken()) throw new Error("No GitHub token configured.");
    if (syncing) return { skipped: true };
    syncing = true;
    try {
      const id = await findOrCreateGist();
      const r = await fetch(API + "/gists/" + id, { headers: headers() });
      if (!r.ok) throw new Error("Pull failed: " + r.status);
      const g = await r.json();
      const file = g.files && g.files[GIST_FILENAME];
      if (!file || !file.content) return { ok: true, empty: true };
      const payload = JSON.parse(file.content);
      // compare timestamps — keep whichever is newer
      const localSynced = (Storage.load().lastStudyDate) || "";
      const remoteSynced = payload.syncedAt || "";
      const applied = applyPayload(payload);
      lastSync = Date.now();
      return { ok: true, applied, remoteSynced };
    } finally {
      syncing = false;
    }
  }

  // Sync: push local, but first pull if remote is newer (simple last-write-wins by syncedAt)
  async function sync() {
    if (!getToken()) return { ok: false, needsToken: true };
    try {
      // try pull first to merge
      const id = await findOrCreateGist();
      const r = await fetch(API + "/gists/" + id, { headers: headers() });
      if (r.ok) {
        const g = await r.json();
        const file = g.files && g.files[GIST_FILENAME];
        if (file && file.content) {
          const remote = JSON.parse(file.content);
          const localData = Storage.load();
          const localTs = localData.lastStudyDate || "";
          const remoteTs = (remote.syncedAt || "").slice(0, 10);
          // if remote was studied more recently, pull it
          if (remoteTs > localTs) {
            applyPayload(remote);
            return { ok: true, action: "pulled", remoteSynced: remote.syncedAt };
          }
        }
      }
      // otherwise push local
      const pr = await fetch(API + "/gists/" + id, {
        method: "PATCH",
        headers: headers(),
        body: JSON.stringify({
          files: { [GIST_FILENAME]: { content: JSON.stringify(buildPayload(), null, 2) } }
        })
      });
      if (!pr.ok) throw new Error("Sync push failed: " + pr.status);
      lastSync = Date.now();
      return { ok: true, action: "pushed" };
    } finally {
      syncing = false;
    }
  }

  // Auto-sync hook: call this at the end of every session (fire and forget)
  function autoSync() {
    if (!getToken()) return;
    // throttle: at most once every 60s
    if (Date.now() - lastSync < 60000) return;
    sync().catch(() => { /* silent */ });
  }

  // On app load: if token exists, try a silent pull
  async function bootSync() {
    if (!getToken()) return;
    try {
      await sync();
    } catch { /* silent */ }
  }

  // UI: render the sync settings card (to be embedded in Stats or Settings)
  function syncCardHTML() {
    const hasToken = !!getToken();
    const gist = getGistId();
    return `
      <div class="card">
        <div style="font-weight:800;margin-bottom:4px">☁️ Cloud sync (GitHub Gist)</div>
        <p style="color:var(--gray-text);font-size:13px;margin-bottom:12px;line-height:1.5">
          Auto-syncs your progress to a private GitHub Gist. Works across phone and PC.
          ${hasToken ? '<span style="color:var(--green-dark);font-weight:700">✓ Connected</span>' : ""}
          ${gist ? `<br><span style="font-size:12px;color:var(--gray-text)">Gist: ${gist.slice(0, 8)}…</span>` : ""}
        </p>
        ${hasToken ? `
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-check" id="btn-cloud-sync" style="background:var(--blue);flex:1;min-width:140px">🔄 Sync now</button>
            <button class="btn-check" id="btn-cloud-pull" style="background:var(--green);flex:1;min-width:140px">⬇️ Pull from cloud</button>
            <button class="btn-check" id="btn-cloud-disconnect" style="background:var(--gray-border);color:var(--text);flex:1;min-width:140px">Disconnect</button>
          </div>
          <div id="cloud-status" style="margin-top:10px;font-size:13px;color:var(--gray-text)"></div>
        ` : `
          <ol style="padding-left:18px;font-size:13px;color:var(--gray-text);line-height:1.8;margin-bottom:12px">
            <li>Go to <a href="https://github.com/settings/tokens" target="_blank" rel="noopener" style="color:var(--blue)">github.com/settings/tokens</a></li>
            <li>Generate a token (classic) with scope <b>gist</b></li>
            <li>Paste it below</li>
          </ol>
          <div style="display:flex;gap:8px">
            <input type="password" id="gh-token-input" placeholder="ghp_..." style="flex:1;padding:10px;border:2px solid var(--gray-border);border-radius:10px;font-family:inherit;font-size:14px;background:var(--card-bg);color:var(--text)">
            <button class="btn-check" id="btn-cloud-connect" style="background:var(--green);max-width:120px">Connect</button>
          </div>
          <div id="cloud-status" style="margin-top:10px;font-size:13px;color:var(--gray-text)"></div>
        `}
      </div>`;
  }

  function bindSyncCard() {
    const status = document.getElementById("cloud-status");
    const connect = document.getElementById("btn-cloud-connect");
    const input = document.getElementById("gh-token-input");
    if (connect && input) {
      connect.addEventListener("click", async () => {
        const t = input.value.trim();
        if (!t) { if (status) status.textContent = "Paste a token first."; return; }
        setToken(t);
        if (status) status.textContent = "Connecting…";
        try {
          const id = await findOrCreateGist();
          if (status) status.innerHTML = '<span style="color:var(--green-dark)">✓ Connected! Gist created. Progress will auto-sync.</span>';
          setTimeout(() => { if (typeof viewStats === "function") viewStats(); else location.reload(); }, 1200);
        } catch (e) {
          setToken("");
          if (status) status.innerHTML = '<span style="color:var(--red)">✗ ' + e.message + '</span>';
        }
      });
      input.addEventListener("keydown", e => { if (e.key === "Enter") connect.click(); });
    }
    const syncBtn = document.getElementById("btn-cloud-sync");
    if (syncBtn) syncBtn.addEventListener("click", async () => {
      if (status) status.textContent = "Syncing…";
      try {
        const r = await sync();
        if (status) status.innerHTML = '<span style="color:var(--green-dark)">✓ ' + (r.action === "pulled" ? "Pulled newer progress from cloud" : "Pushed progress to cloud") + '</span>';
      } catch (e) {
        if (status) status.innerHTML = '<span style="color:var(--red)">✗ ' + e.message + '</span>';
      }
    });
    const pullBtn = document.getElementById("btn-cloud-pull");
    if (pullBtn) pullBtn.addEventListener("click", async () => {
      if (!confirm("Pull progress from cloud? This REPLACES local progress.")) return;
      if (status) status.textContent = "Pulling…";
      try {
        await pull();
        if (status) status.innerHTML = '<span style="color:var(--green-dark)">✓ Pulled from cloud</span>';
        setTimeout(() => location.reload(), 800);
      } catch (e) {
        if (status) status.innerHTML = '<span style="color:var(--red)">✗ ' + e.message + '</span>';
      }
    });
    const disc = document.getElementById("btn-cloud-disconnect");
    if (disc) disc.addEventListener("click", () => {
      if (!confirm("Disconnect cloud sync? Your token will be removed from this device.")) return;
      setToken(""); setGistId("");
      location.reload();
    });
  }

  return { getToken, setToken, push, pull, sync, autoSync, bootSync, syncCardHTML, bindSyncCard, isConfigured: () => !!getToken() };
})();
