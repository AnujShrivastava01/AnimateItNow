// WCAG AA contrast for both palettes, and the order of search results.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { contrast, search, registry } = require("../js/engine.js");

const css = fs.readFileSync(path.join(__dirname, "..", "css", "tokens.css"), "utf8");
const PAIRS = [
  ...["--bg", "--bg-secondary", "--surface", "--surface-raised"].flatMap((bg) => [["--text", bg], ["--text-light", bg], ["--text-muted", bg], ["--primary", bg]]),
  ["--text", "--bg-tertiary"],
  ["--on-primary", "--primary"],
  ["--on-primary", "--primary-dark"],
  ["--on-accent", "--accent"],
  ["--btn-text", "--btn-bg"],
  ["--footer-text", "--footer-bg"],
  ["--footer-strong", "--footer-bg"],
];

function tokens(selector) {
  const start = css.indexOf(`\n${selector}, ${selector} body {`);
  assert.notEqual(start, -1, `no block for ${selector}`);
  const block = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map((m) => [m[1], m[2]]));
}

const dark = tokens(":root");
for (const [name, t] of Object.entries({ dark, light: { ...dark, ...tokens(':root[data-theme="light"]') } })) {
  test(`${name} palette has readable text`, () => {
    const low = PAIRS.map(([fg, bg]) => ({ fg, bg, got: contrast(t[fg], t[bg]) })).filter((p) => !(p.got >= 4.5));
    assert.deepEqual(low.map((p) => `${p.fg} on ${p.bg}: ${Number(p.got).toFixed(2)}`), []);
  });
}

test("search puts names first and falls back to close matches", () => {
  assert.equal(search("").length, registry.length);
  assert.match(search("tilt")[0].name, /^Tilt/);
  assert.match(search("card")[0].name, /card/i);
  assert.ok(search("something that spins while loading").length > 0);
  assert.equal(search("quantum database").length, 0);
});
