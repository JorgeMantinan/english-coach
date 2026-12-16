// Minimal static dev server for `npm run dev` (the script `local run` starts
// and whose origin the local backend then trusts). Serves the site from the
// project root and injects the local backend config into /js/config.js from
// the environment `local run` provides (AMPLIFY_BACKEND_URL,
// AMPLIFY_BACKEND_PUBLISHABLE_KEY) — a browser bundle only sees what the
// server hands it, so the config endpoint is generated per environment.
const http = require("http");
const fs = require("fs");
const path = require("path");

const root = __dirname;

// Make sure the backend bundle exists before serving (same build the
// production build-static.js runs).
try {
  require("esbuild").buildSync({
    entryPoints: [path.join(root, "src", "backend.js")],
    bundle: true,
    format: "iife",
    outfile: path.join(root, "js", "backend.bundle.js"),
    minify: true,
    target: "es2020",
    logLevel: "warning"
  });
} catch (e) {
  console.error("backend bundle build failed:", (e && e.message) || e);
}
const port = Number(process.env.PORT || 3000);
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".map": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8"
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);

  // The app's backend config: local values come from `local run`'s env;
  // in production the committed js/config.js is served instead (dist build).
  if (urlPath === "/js/config.js") {
    const cfg = {
      backendUrl: process.env.AMPLIFY_BACKEND_URL || "",
      publishableKey: process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY || ""
    };
    res.setHeader("Content-Type", "text/javascript; charset=utf-8");
    res.end("window.AMPLIFY_CONFIG = " + JSON.stringify(cfg) + ";\n");
    return;
  }

  let file = path.normalize(path.join(root, urlPath));
  if (!file.startsWith(root)) {
    res.statusCode = 403;
    res.end("Forbidden");
    return;
  }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    file = path.join(file, "index.html");
  }
  if (!fs.existsSync(file)) {
    if (!path.extname(urlPath)) {
      file = path.join(root, "index.html"); // SPA-ish fallback
    } else {
      res.statusCode = 404;
      res.end("Not found");
      return;
    }
  }
  res.setHeader("Content-Type", MIME[path.extname(file)] || "application/octet-stream");
  fs.createReadStream(file).pipe(res);
});

server.listen(port, "localhost", () => {
  console.log("dev server on http://localhost:" + port);
});
