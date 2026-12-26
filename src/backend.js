// Amplify Gen 3 backend client for the browser, bundled by esbuild into
// js/backend.bundle.js (window.Backend). Configuration comes from
// js/config.js: locally the dev server injects it, in production the
// committed file holds the deployed endpoint and publishable key.
// The publishable key is safe in a browser: it only grants anon/the
// signed-in user, and every table is protected by row level security.
import { createClient } from "@aws-amplifygen3/backend-client-js";

const cfg = window.AMPLIFY_CONFIG || {};
let client = null;
if (cfg.backendUrl && cfg.publishableKey) {
  try {
    client = createClient(cfg.backendUrl, cfg.publishableKey, { auth: { locale: "es" } });
  } catch (e) {
    console.error("[backend] createClient failed:", (e && e.message) || e);
  }
}

// Only publish window.Backend when there is a real client: a copy without a
// backend config stays Backend-less (the app boots local-only), and the test
// suite can inject its own fake to drive the sign-in gate.
if (client) window.Backend = {
  available: () => !!client,
  endpoint: () => cfg.backendUrl || "",

  // auth (every call resolves { data, error } and never throws, even when
  // the backend is unreachable — error.status 0 then)
  session: () =>
    client ? client.auth.getSession() : Promise.resolve({ data: { session: null } }),
  signInEmail: (email, password) => client.auth.signIn.email({ email, password }),
  signUpEmail: (email, password, name) =>
    client.auth.signUp.email({ email, password, name }),
  signInGoogle: (callbackURL) =>
    client.auth.signIn.social({ provider: "google", callbackURL }),
  signOut: () => (client ? client.auth.signOut() : Promise.resolve({ error: null })),

  // data (PostgREST-style; RLS decides what each caller sees)
  getProfile: () => client.from("profiles").select("*").maybeSingle(),
  // id MUST be the JWT's sub: the RLS with-check compares it against
  // auth.uid(), which is the token's sub — session.user.id can be a
  // different identifier on social sign-ins and silently fails the check.
  insertProfile: (id) => client.from("profiles").insert({ id }),
  upsertProfile: (id) => client.from("profiles").upsert({ id }, { onConflict: "id" }),
  getProgressRow: () => client.from("progress").select("*").maybeSingle(),
  saveProgress: (payload) =>
    client
      .from("progress")
      .upsert(
        {
          payload,
          updated_at: new Date().toISOString(),
          // light copy of the streak for the retention job's filter
          streak: Number(payload && payload.streak) || 0
        },
        { onConflict: "owner_id" }
      ),
  listReports: (limit) =>
    client.from("reports").select("*").order("created_at", { ascending: false }).limit(limit || 200),
  insertReport: (payload) => client.from("reports").insert({ payload }),
  clearMyReportsBefore: (iso) => client.from("reports").delete().lt("created_at", iso),

  // ---- AI grading quota (freemium): one row per successful grading ----
  aiUsageCount: (day) =>
    client.from("ai_usage").select("id", { count: "exact", head: true }).eq("day", day),
  aiUsageLog: () => client.from("ai_usage").insert({}),

  // ---- first-party analytics (cookie-free; RLS scopes every caller) ----
  insertEvent: (name, props) => client.from("events").insert({ name, props: props || {} }),
  adminEventsSince: (iso) =>
    client.from("events").select("*").gte("created_at", iso).limit(20000),
  adminAiUsageSince: (iso) =>
    client.from("ai_usage").select("*").gte("created_at", iso).limit(20000),

  // ---- right to erasure: every account-scoped row, RLS-scoped to self ----
  deleteMyData: () =>
    Promise.all([
      client.from("progress").delete(),
      client.from("reports").delete(),
      client.from("ai_usage").delete(),
      client.from("events").delete(),
      client.from("profiles").delete()
    ])
};
