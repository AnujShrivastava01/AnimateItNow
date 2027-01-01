// Every local file a page points at must exist, with the same letter case GitHub Pages needs.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const pages = ["index.html", ...fs.readdirSync(path.join(root, "pages")).map((f) => "pages/" + f)];
const listings = new Map();

function exists(file) {
  const dir = path.dirname(file);
  if (!listings.has(dir)) listings.set(dir, new Set(fs.existsSync(dir) ? fs.readdirSync(dir) : []));
  return listings.get(dir).has(path.basename(file)) && (dir === root || dir.length <= root.length || exists(dir));
}

for (const page of pages) {
  test(page, () => {
    const html = fs.readFileSync(path.join(root, page), "utf8").replace(/<!--[\s\S]*?-->/g, "").replace(/<script\b(?![^>]*\bsrc=)[\s\S]*?<\/script>/g, "");
    const missing = [];
    for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      if (!url || /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url)) continue;
      assert.ok(!url.startsWith("/"), `${url} breaks under a GitHub Pages sub-path; make it relative`);
      if (!exists(path.join(root, path.dirname(page), decodeURIComponent(url.split(/[?#]/)[0])))) missing.push(url);
    }
    assert.deepEqual(missing, []);
  });
}
