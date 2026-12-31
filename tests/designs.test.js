// WCAG AA contrast for each of the six designs, light and dark.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { contrast } = require("../engine.js");

const css = fs.readFileSync(path.join(__dirname, "../designs.css"), "utf8");
const DESIGNS = ["keyframe", "cel", "cyanotype", "riso", "projector", "kinetic"];
const PAIRS = [
  ...["--bg", "--bg-secondary", "--surface", "--surface-raised"].flatMap((bg) => [["--text", bg, 4.5], ["--text-light", bg, 4.5], ["--text-muted", bg, 4.5]]),
  ["--text", "--bg-tertiary", 4.5],
  ["--on-primary", "--primary", 4.5],
  ["--on-primary", "--primary-dark", 4.5],
  ["--on-accent", "--accent", 4.5],
  ["--primary", "--surface", 4.5],
  ["--footer-text", "--footer-bg", 4.5],
];

function tokens(selector) {
  const start = css.indexOf(`${selector}, ${selector} body {`);
  assert.notEqual(start, -1, `no block for ${selector}`);
  const block = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map((m) => [m[1], m[2]]));
}

for (const design of DESIGNS) {
  const light = tokens(`[data-design="${design}"]`);
  const dark = { ...light, ...tokens(`[data-design="${design}"][data-theme="dark"]`) };
  for (const [theme, t] of Object.entries({ light, dark })) {
    test(`${design} ${theme}`, () => {
      const low = PAIRS.map(([fg, bg, min]) => ({ fg, bg, min, got: contrast(t[fg], t[bg]) })).filter((p) => !(p.got >= p.min));
      assert.deepEqual(low.map((p) => `${p.fg} on ${p.bg}: ${Number(p.got).toFixed(2)}`), []);
    });
  }
}
