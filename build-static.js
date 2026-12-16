// Copies the static site into dist/ for the Amplify adapter (static site + API).
// The adapter's build runs this first (package.json "build"), then packages
// dist/ plus the server entrypoint (server.js) into .amplify/.
const fs = require("fs");
const path = require("path");

const root = __dirname;
const dist = path.join(root, "dist");
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.copyFileSync(path.join(root, "index.html"), path.join(dist, "index.html"));
for (const dir of ["css", "js"]) {
  fs.cpSync(path.join(root, dir), path.join(dist, dir), { recursive: true });
}
console.log("static site copied to dist/ (index.html + css/ + js/)");
