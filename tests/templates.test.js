// Every template in the gallery opens in the viewer and follows the site design.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const { list, url } = vm.runInNewContext(read("templates-data.js") + "\n;({ list: templateCollection, url: templateUrl })");

test("template ids and links are unique", () => {
  assert.equal(new Set(list.map((t) => t.id)).size, list.length);
  assert.equal(new Set(list.map((t) => t.link)).size, list.length);
});

for (const t of list) {
  test(`template: ${t.title}`, () => {
    assert.ok(fs.existsSync(path.join(root, t.link)), `${t.link} is missing`);
    if (!t.link.startsWith("templates/")) return assert.equal(url(t), t.link);
    assert.match(url(t), /^template\.html\?t=[\w-]+$/);
    const html = read(t.link);
    const block = html.match(/<!-- site theme -->([\s\S]*?)<!-- \/site theme -->/);
    assert.ok(block, "no site theme block");
    for (const file of ["../tokens.css", "theme.css", "../site.js"]) assert.ok(block[1].includes(`"${file}"`), `${file} is not loaded`);
    assert.match(html, /<body data-no-nav data-no-footer/);
  });
}
