// api/oral-grade.js — grades ONE spoken answer of the oral exam.
//
// The AI key never reaches the browser: it lives in Vercel env vars.
// Access is gated by a passphrase (only its SHA-256 hash is stored), so only
// the owner of the app can spend the quota. The client sends:
//   { pass, ping }                      → verify the passphrase, no AI call
//   { pass, question, transcript, modelAnswer, keys, session } → grade it
//
// Provider order: OpenCode Go (the subscriber's own quota) first, Google
// Gemini free tier as fallback when Go is out of allowance or unreachable.
const crypto = require("crypto");

const GO_URL = "https://opencode.ai/inference/go/openai/v1/chat/completions";
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent";

const SYSTEM = [
  "You are an examiner for spoken English in a job-interview setting.",
  "The learner is a Spanish-speaking developer answering in English.",
  "The transcript comes from speech recognition, so it may contain small",
  "errors: judge the intended words, not the typos of the engine.",
  "",
  "Grade these criteria (integers 0-100):",
  "- grammar: grammatical accuracy (tenses, articles, agreement).",
  "- vocabulary: range and precision of work-appropriate vocabulary.",
  "- fluency: sentence length, connectors and flow (very short or",
  "  fragmentary answers score low).",
  "- relevance: how well the answer addresses the question.",
  "score = round(0.30*grammar + 0.25*vocabulary + 0.25*fluency + 0.20*relevance).",
  "cefr from score: >=85 C1, >=70 B2, >=55 B1, else A2.",
  "",
  "Also produce:",
  "- feedbackEs: 2 or 3 sentences in Spanish, concrete and direct: what was",
  "  good and what to fix next.",
  "- corrections: up to 3 items {\"got\":\"their words\",\"fix\":\"better words\"}",
  "  quoting short fragments of the transcript. [] when nothing important.",
  "- betterAnswer: a natural improved version of THEIR answer (same ideas),",
  "  2 or 3 sentences of US English.",
  "",
  "Respond with ONLY one JSON object, no markdown fences, with exactly these",
  "keys: score, grammar, vocabulary, fluency, relevance, cefr, feedbackEs,",
  "corrections, betterAnswer."
].join("\n");

// best effort: one window per deployment instance
const rl = { day: "", n: 0, max: 60 };

function sha256(s) {
  return crypto.createHash("sha256").update(String(s)).digest();
}

function passMatches(given, storedHex) {
  if (!storedHex || storedHex.length !== 64) return false;
  let stored;
  try { stored = Buffer.from(storedHex, "hex"); } catch (e) { return false; }
  const a = sha256(given);
  return a.length === stored.length && crypto.timingSafeEqual(a, stored);
}

function userText(p) {
  return JSON.stringify({
    question: p.question,
    modelAnswer: p.modelAnswer || "",
    keyPoints: p.keys || [],
    transcript: p.transcript
  });
}

// The model must answer with bare JSON; be tolerant anyway (fences, prose).
function parseGrade(text) {
  if (!text) return null;
  let s = String(text).trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) s = fence[1];
  const a = s.indexOf("{"), b = s.lastIndexOf("}");
  if (a === -1 || b <= a) return null;
  let g;
  try { g = JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
  if (!g || typeof g !== "object") return null;
  const num = v => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : null;
  };
  const score = num(g.score);
  if (score === null) return null;
  const corrections = Array.isArray(g.corrections)
    ? g.corrections.slice(0, 3).map(c => ({
        got: String((c && c.got) || "").slice(0, 160),
        fix: String((c && c.fix) || "").slice(0, 160)
      })).filter(c => c.got && c.fix)
    : [];
  return {
    score,
    grammar: num(g.grammar) === null ? score : num(g.grammar),
    vocabulary: num(g.vocabulary) === null ? score : num(g.vocabulary),
    fluency: num(g.fluency) === null ? score : num(g.fluency),
    relevance: num(g.relevance) === null ? score : num(g.relevance),
    cefr: /A2|B1|B2|C1/.test(String(g.cefr || "")) ? String(g.cefr).match(/A2|B1|B2|C1/)[0] : "",
    feedbackEs: String(g.feedbackEs || "").slice(0, 600),
    corrections,
    betterAnswer: String(g.betterAnswer || "").slice(0, 600)
  };
}

async function gradeWithGo(p, session) {
  const key = process.env.OPENCODE_GO_KEY;
  if (!key) return null;
  try {
    const r = await fetch(GO_URL, {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + key,
        "Content-Type": "application/json",
        "User-Agent": "english-coach-oralexam/1.0",
        // Go asks stable clients to identify their sessions
        "x-opencode-session": session || "english-coach-oralexam"
      },
      body: JSON.stringify({
        model: process.env.OPENCODE_GO_MODEL || "kimi-k3",
        temperature: 0.2,
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: userText(p) }
        ]
      })
    });
    if (!r.ok) return null;
    const j = await r.json();
    const text = j && j.choices && j.choices[0] && j.choices[0].message &&
      j.choices[0].message.content;
    const g = parseGrade(text);
    if (g) g.provider = "go";
    return g;
  } catch (e) {
    return null;
  }
}

async function gradeWithGemini(p) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  try {
    const r = await fetch(GEMINI_URL + "?key=" + encodeURIComponent(key), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{
          role: "user",
          parts: [{ text: SYSTEM + "\n\n" + userText(p) }]
        }],
        generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
      })
    });
    if (!r.ok) return null;
    const j = await r.json();
    const cand = j && j.candidates && j.candidates[0];
    const text = cand && cand.content && cand.content.parts &&
      cand.content.parts[0] && cand.content.parts[0].text;
    const g = parseGrade(text);
    if (g) g.provider = "gemini";
    return g;
  } catch (e) {
    return null;
  }
}

module.exports = async (req, res) => {
  try {
    if (req.method !== "POST") {
      res.status(405).json({ error: "method-not-allowed" });
      return;
    }
    const body = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    const stored = process.env.ORAL_EXAM_PASS_SHA256 || "";
    if (!stored) {
      res.status(503).json({ error: "not-configured" });
      return;
    }
    if (!passMatches(body.pass, stored)) {
      res.status(401).json({ error: "bad-pass" });
      return;
    }
    if (body.ping) {
      res.status(200).json({
        ok: true,
        configured: !!(process.env.OPENCODE_GO_KEY || process.env.GEMINI_API_KEY)
      });
      return;
    }
    const day = new Date().toISOString().slice(0, 10);
    if (rl.day !== day) { rl.day = day; rl.n = 0; }
    if (rl.n >= rl.max) {
      res.status(429).json({ error: "daily-limit", detail: rl.max + " graded answers per day" });
      return;
    }
    const question = String(body.question || "").trim().slice(0, 600);
    const transcript = String(body.transcript || "").trim().slice(0, 4000);
    if (!question || !transcript) {
      res.status(400).json({ error: "missing-question-or-transcript" });
      return;
    }
    const session = /^[a-z0-9-]{8,64}$/i.test(String(body.session || ""))
      ? String(body.session) : "english-coach-oralexam";
    const p = {
      question,
      transcript,
      modelAnswer: String(body.modelAnswer || "").slice(0, 1500),
      keys: Array.isArray(body.keys) ? body.keys.slice(0, 20).map(k => String(k).slice(0, 60)) : []
    };
    rl.n++;
    const out = (await gradeWithGo(p, session)) || (await gradeWithGemini(p));
    if (!out) {
      res.status(503).json({ error: "ai-unavailable" });
      return;
    }
    res.status(200).json(out);
  } catch (e) {
    res.status(500).json({ error: "server", detail: String((e && e.message) || e).slice(0, 200) });
  }
};

// grading can take a while on a cold start: allow up to 60s
module.exports.config = { maxDuration: 60 };
