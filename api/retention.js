// Daily streak-retention email (the "tu racha está en peligro" nudge).
//
// Flow: as service_role (SigV4-signed with the environment's own credentials,
// no keys in env vars) it reads the light at-risk filter from `progress`
// (streak > 2, nobody home in 48h), skips whoever already got today's email
// (the `retention_sent` event), looks the address up in the auth users list
// (the Data API does not expose auth."user"), and sends one email each
// through Amazon SES in this region.
//
// Inert by design: /api/retention answers 503 until RETENTION_SECRET is set,
// and SES answers an error until the environment role gets ses:SendEmail —
// both are activation steps, see ops/RETENTION.md.
const { createClient } = require("@aws-amplifygen3/backend-client-js");
const { createServerAdmin } = require("@aws-amplifygen3/auth-js/server");
const { fromNodeProviderChain } = require("@aws-sdk/credential-providers");
const { SESv2Client, SendEmailCommand } = require("@aws-sdk/client-sesv2");

const APP_URL = "https://mantienglish.amplify.app";
const INACTIVE_HOURS = 48; // no app open for two days
const MIN_STREAK = 3;      // worth saving (fresh accounts are not nagged)
const MAX_PER_RUN = 500;   // safety cap per day

function backendUrl() {
  return process.env.AMPLIFY_BACKEND_URL || "";
}

// The admin API returns users in whatever casing the SDK uses; accept both.
function pick(u, ...names) {
  for (const n of names) if (u && u[n] != null) return u[n];
  return "";
}

async function listAllUsers(admin) {
  const users = [];
  const pageSize = 50;
  for (let offset = 0; ; offset += pageSize) {
    const r = await admin.listUsers({ limit: pageSize, offset });
    if (r && r.error) throw new Error("listUsers: " + JSON.stringify(r.error));
    const batch = (r && r.data && r.data.users) || [];
    users.push.apply(users, batch);
    const total = (r && r.data && r.data.total) || users.length;
    if (batch.length === 0 || users.length >= total) break;
  }
  return users;
}

function emailHtml(streak, name) {
  return [
    '<div style="font-family:Arial,Helvetica,sans-serif;max-width:520px;margin:0 auto;color:#3c3c3c">',
    '<h2 style="margin-bottom:8px">English Coach 🎓</h2>',
    `<p>Hola${name ? " " + esc(name) + "," : ","}</p>`,
    `<p>Hace unos días que no abres English Coach y <b>tu racha de ${streak} días está en peligro</b>. ` +
      "Una lección corta (5 minutos) la mantiene viva.</p>",
    `<p style="text-align:center;margin:22px 0"><a href="${APP_URL}" ` +
      'style="background:#58cc02;color:#fff;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:bold">Continuar mi racha →</a></p>',
    `<p style="font-size:14px">Abre la app y sigue donde lo dejaste: <a href="${APP_URL}">${APP_URL}</a></p>`,
    '<p style="color:#888;font-size:12px;margin-top:24px">Te escribimos solo cuando tu racha corre riesgo ' +
      "(máximo un correo al día). Responde a este correo si quieres darte de baja.</p>",
    "</div>"
  ].join("");
}

function emailText(streak) {
  return (
    `English Coach\n\nHola,\n\nHace unos días que no abres English Coach y tu racha de ${streak} ` +
    `días está en peligro. Una lección corta (5 minutos) la mantiene viva.\n\nContinuar: ${APP_URL}\n\n` +
    "Te escribimos solo cuando tu racha corre riesgo (máximo un correo al día). " +
    "Responde a este correo si quieres darte de baja."
  );
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// opts.dryRun: read everything, send nothing (used by ops/retention-dryrun.js)
async function runRetention(opts) {
  opts = opts || {};
  const url = backendUrl();
  if (!url) throw new Error("AMPLIFY_BACKEND_URL is not set");

  const creds = fromNodeProviderChain();
  const data = createClient(url, { awsCredentialsProvider: creds }); // service_role
  const auth = createServerAdmin({ baseUrl: url + "/auth" });        // service_role

  // 1) at-risk rows: a streak worth keeping, nobody home for two days
  const cutoff = new Date(Date.now() - INACTIVE_HOURS * 3600 * 1000).toISOString();
  const risk = await data
    .from("progress")
    .select("owner_id, streak, updated_at")
    .gt("streak", MIN_STREAK - 1)
    .lt("updated_at", cutoff)
    .limit(MAX_PER_RUN);
  if (risk && risk.error) throw new Error("progress: " + JSON.stringify(risk.error));
  const candidates = (risk && risk.data) || [];

  // 2) who already got today's email (one per day, ever)
  const dayStart = new Date().toISOString().slice(0, 10) + "T00:00:00.000Z";
  const sent = await data
    .from("events")
    .select("owner_id")
    .eq("name", "retention_sent")
    .gte("created_at", dayStart)
    .limit(MAX_PER_RUN);
  if (sent && sent.error) throw new Error("events: " + JSON.stringify(sent.error));
  const alreadySent = new Set(((sent && sent.data) || []).map(e => e.owner_id));

  // 3) id -> email/name (auth."user" is not exposed by the Data API)
  const users = await listAllUsers(auth);
  const byId = {};
  users.forEach(u => { byId[pick(u, "id", "Id")] = u; });

  const from = process.env.RETENTION_FROM || "";
  const ses = new SESv2Client({ region: process.env.AWS_REGION || "eu-north-1" });

  let queued = 0, delivered = 0, skipped = 0, failed = 0, noEmail = 0;
  for (const row of candidates) {
    if (alreadySent.has(row.owner_id)) { skipped++; continue; }
    const u = byId[row.owner_id];
    const email = pick(u, "email", "Email");
    const verified = pick(u, "emailVerified", "EmailVerified");
    if (!email || verified === false) { noEmail++; continue; }
    queued++;
    if (opts.dryRun) continue;
    if (!from) throw new Error("RETENTION_FROM is not set");
    try {
      await ses.send(new SendEmailCommand({
        FromAddress: from,
        Destination: { ToAddresses: [email] },
        Content: {
          Simple: {
            Subject: { Data: `🔥 Tu racha de ${row.streak} días te espera`, Charset: "UTF-8" },
            Body: {
              Html: { Data: emailHtml(row.streak, pick(u, "name", "Name")), Charset: "UTF-8" },
              Text: { Data: emailText(row.streak), Charset: "UTF-8" }
            }
          }
        }
      }));
      delivered++;
      // one row per sent email: today's dedup + a signal for the admin dashboard
      const log = await data.from("events").insert({
        owner_id: row.owner_id,
        name: "retention_sent",
        props: { streak: row.streak }
      });
      if (log && log.error) console.error("[retention] log insert failed: " + JSON.stringify(log.error));
    } catch (e) {
      failed++;
      console.error("[retention] send failed for " + row.owner_id + ": " + ((e && e.message) || e));
      if (failed >= 5) break; // broken configuration: stop burning attempts
    }
  }

  return {
    candidates: candidates.length,
    alreadySent: skipped,
    queued,
    delivered,
    failed,
    noEmail,
    dryRun: !!opts.dryRun
  };
}

module.exports = { runRetention };
