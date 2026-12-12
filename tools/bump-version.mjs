// Stamp every local CSS/JS link with a fresh ?v= so browsers fetch new files after each update.
// Run before committing: node tools/bump-version.mjs
import { readFileSync, writeFileSync } from "node:fs";

const v = new Date().toISOString().replace(/\D/g, "").slice(0, 12);
const files = ["index.html", "js/main.js", "js/os.js", "website/index.html", "website/cv.js"];
const local = /((?:href|src)="(?:(?:css|js)\/)?[\w-]+\.(?:css|js)|from "\.{1,2}\/(?:js\/)?[\w-]+\.js|import\("\.\/[\w-]+\.js)(?:\?v=\d+)?"/g;

for (const f of files) {
  const before = readFileSync(f, "utf8");
  const after = before.replace(local, (_, path) => `${path}?v=${v}"`);
  writeFileSync(f, after);
  console.log(f, (after.match(/\?v=\d+/g) || []).length, "links");
}
console.log("version", v);
