// Amplify Gen 3 entrypoint (static site + API): Amplify serves the static
// files from dist/, and every request under /api reaches this server.
// It runs the SAME handler Vercel runs (api/oral-grade.js), so the oral
// exam keeps its passphrase gate, OpenCode Go provider and Gemini fallback.
// Secrets come from Amplify environment variables (var set ... --secret)
// and live only here, never in the browser.
const http = require("http");
const oralGrade = require("./api/oral-grade");

// The Vercel handler uses res.status(...).json(...); raw node has neither.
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
