// Copies the static site into dist/ for the Amplify adapter (static site + API).
// The adapter's build runs this first (package.json "build"), then packages
// dist/ plus the server entrypoint (server.js) into .amplify/.
const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const root = __dirname;

// Bundle the Amplify SDK wrapper first: window.Backend must exist before
// app.js boots (the sign-in gate reads it).
esbuild.buildSync({
  entryPoints: [path.join(root, "src", "backend.js")],
  bundle: true,
  format: "iife",
  outfile: path.join(root, "js", "backend.bundle.js"),
  minify: true,
  target: "es2020",
  logLevel: "warning"
});
console.log("bundled src/backend.js -> js/backend.bundle.js");
const dist = path.join(root, "dist");
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
// root files the site serves directly (SEO + privacy + social preview)
for (const f of ["index.html", "privacy.html", "guia.html", "robots.txt", "sitemap.xml",
                 "favicon.ico", "favicon-32.png", "apple-touch-icon.png", "og-image.png"]) {
  if (fs.existsSync(path.join(root, f))) fs.copyFileSync(path.join(root, f), path.join(dist, f));
}
// static content section (the SEO article pages)
if (fs.existsSync(path.join(root, "content"))) {
  fs.cpSync(path.join(root, "content"), path.join(dist, "content"), { recursive: true });
}
for (const dir of ["css", "js"]) {
  fs.cpSync(path.join(root, dir), path.join(dist, dir), { recursive: true });
}
console.log("static site copied to dist/ (root files + css/ + js/)");

// The deployment injects the backend endpoint and publishable key into the
// build: bake them into the SERVED config (the committed js/config.js keeps
// empty values, so a local build never carries a real endpoint).
const backendUrl = process.env.AMPLIFY_BACKEND_URL || "";
const publishableKey = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY || "";
if (backendUrl && publishableKey) {
  fs.writeFileSync(
    path.join(dist, "js", "config.js"),
    "// Generated at build time from the deployment's injected values.\n" +
      "window.AMPLIFY_CONFIG = " +
      JSON.stringify({ backendUrl, publishableKey }, null, 2) +
      ";\n"
  );
  console.log("baked backend config into dist/js/config.js for " + backendUrl);
}
