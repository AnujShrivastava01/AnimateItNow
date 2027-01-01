// Every template in the gallery opens in the viewer and follows the site design.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const { list, url } = vm.runInNewContext(read("js/templates-data.js") + "\n;({ list: templateCollection, url: templateUrl })");

test("buttons in the demos only call functions that exist", () => {
  const shared = read("templates/shared/script.js");
  for (const file of fs.readdirSync(path.join(root, "templates")).filter((name) => name.endsWith(".html"))) {
    const html = read("templates/" + file);
    const code = html + (html.includes("shared/script.js") ? shared : "");
    for (const [, name] of html.matchAll(/\son\w+="\s*([A-Za-z_]\w*)\(/g)) {
      assert.match(code, new RegExp(`function\\s+${name}\\b|\\b${name}\\s*=`), `${file} calls ${name}()`);
    }
  }
});

test("template ids and links are unique", () => {
  assert.equal(new Set(list.map((t) => t.id)).size, list.length);
  assert.equal(new Set(list.map((t) => t.link)).size, list.length);
});

for (const t of list) {
  test(`template: ${t.title}`, () => {
    assert.ok(fs.existsSync(path.join(root, t.link.startsWith("templates/") ? "" : "pages", t.link)), `${t.link} is missing`);
    if (!t.link.startsWith("templates/")) return assert.equal(url(t), t.link);
    assert.match(url(t), /^template\.html\?t=[\w-]+$/);
    const html = read(t.link);
    const block = html.match(/<!-- site theme -->([\s\S]*?)<!-- \/site theme -->/);
    assert.ok(block, "no site theme block");
    for (const file of ["../css/tokens.css", "theme.css", "../js/site.js"]) assert.ok(block[1].includes(`"${file}"`), `${file} is not loaded`);
    assert.match(html, /<body data-no-nav data-no-footer/);
  });
}
