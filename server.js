// Amplify Gen 3 entrypoint (static site + API): Amplify serves the static
// files from dist/, and every request under /api reaches this server.
// It runs the same handler as api/oral-grade.js, so the oral
// exam keeps its passphrase gate, OpenCode Go provider and Gemini fallback.
// Secrets come from Amplify environment variables (var set ... --secret)
// and live only here, never in the browser.
const http = require("http");
const oralGrade = require("./api/oral-grade");
const { runRetention } = require("./api/retention");

// client IP behind the Amplify gateway
function clientIp(req) {
  const xfh = req.headers && req.headers["x-forwarded-for"];
  if (typeof xfh === "string" && xfh) return xfh.split(",")[0].trim();
  return (req.socket && req.socket.remoteAddress) || "unknown";
}

// sliding window per key (used for the error-log endpoint)
const windows = new Map();
function hit(key, max, windowMs) {
  const now = Date.now();
  let w = windows.get(key);
  if (!w || now - w.start >= windowMs) { w = { start: now, n: 0 }; windows.set(key, w); }
  w.n++;
  if (windows.size > 5000) {
    windows.forEach((v, k) => { if (now - v.start >= windowMs) windows.delete(k); });
  }
  return w.n <= max;
}

// The handler uses res.status(...).json(...); raw node has neither.
function shims(res) {
  res.status = function (code) {
    this.statusCode = code;
    return this;
  };
  res.json = function (obj) {
    this.setHeader("Content-Type", "application/json; charset=utf-8");
    this.end(JSON.stringify(obj));
  };
  return res;
}

function readBody(req) {
  return new Promise((resolve) => {
    if (req.method !== "POST") {
      resolve(undefined);
      return;
    }
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 1000000) req.destroy();
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : undefined);
      } catch (e) {
        resolve(undefined);
      }
    });
    req.on("error", () => resolve(undefined));
  });
}

const server = http.createServer(async (req, res) => {
  shims(res);
  const path = (req.url || "").split("?")[0];

  // Error beacon from the browser: one line in the server log, which Amplify
  // ships to CloudWatch. Rate-limited per IP so it cannot be used to flood.
  if (path === "/api/log") {
    if (req.method !== "POST") { res.statusCode = 405; res.end(); return; }
    const ip = clientIp(req);
    if (!hit("log:" + ip, 20, 60000)) { res.statusCode = 429; res.end(); return; }
    const body = await readBody(req);
    const line = {
      msg: String((body && body.msg) || "").slice(0, 500),
      stack: String((body && body.stack) || "").slice(0, 1500),
      url: String((body && body.url) || "").slice(0, 300)
    };
    console.log("[client-error] " + JSON.stringify(line));
    res.statusCode = 204;
    res.end();
    return;
  }

  // Daily streak-retention email. Called by the scheduled GitHub Actions
  // workflow with a shared secret; 503 until RETENTION_SECRET exists, 401
  // without it (see ops/RETENTION.md for activation).
  if (path === "/api/retention") {
    if (req.method !== "POST") { res.statusCode = 405; res.end(); return; }
    const secret = process.env.RETENTION_SECRET || "";
    if (!secret) { res.status(503).json({ error: "not-configured" }); return; }
    if (req.headers["x-retention-secret"] !== secret) {
      res.status(401).json({ error: "bad-secret" });
      return;
    }
    if (!hit("retention:" + clientIp(req), 5, 3600000)) {
      res.status(429).json({ error: "rate-limit" });
      return;
    }
    try {
      const summary = await runRetention();
      console.log("[retention] " + JSON.stringify(summary));
      res.status(200).json(summary);
    } catch (e) {
      console.error("[retention] failed: " + ((e && e.message) || e));
      res.status(500).json({ error: "server" });
    }
    return;
  }

  if (path === "/api/oral-grade") {
    try {
      req.body = await readBody(req);
      await oralGrade(req, res);
    } catch (e) {
      if (!res.headersSent) {
        res.status(500).json({ error: "server" });
      }
    }
    return;
  }
  res.statusCode = 404;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end("Not found");
});

const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || "0.0.0.0";
server.listen(port, host, () => {
  console.log("oral-grade api listening on " + host + ":" + port);
});
