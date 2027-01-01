// Every entry in registry/components.js must follow the authoring rules at the top of that file.
const test = require("node:test");
const assert = require("node:assert/strict");
const registry = require("../registry/components.js");
const engine = require("../js/engine.js");

const CATEGORIES = ["Buttons", "Loaders", "Cards", "Text", "Inputs", "Navigation", "Feedback", "Backgrounds"];

/** Selectors of the style rules in `css`, looking inside @media but not inside @keyframes. */
function selectors(css) {
  const found = [];
  let depth = 0, start = 0, skipFrom = null;
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") {
      const head = text.slice(start, i).trim();
      if (skipFrom === null) {
        if (head.startsWith("@keyframes")) skipFrom = depth;
        else if (!head.startsWith("@")) found.push(head);
      }
      depth++; start = i + 1;
    } else if (text[i] === "}") {
      depth--; start = i + 1;
      if (skipFrom === depth) skipFrom = null;
    } else if (text[i] === ";") start = i + 1;
  }
  assert.equal(depth, 0, "unbalanced braces");
  return found;
}
/** Split a selector list on commas that are not inside parentheses. */
const split = (list) => list.split(/,(?![^(]*\))/).map((s) => s.trim());

test("ids and names are unique", () => {
  for (const key of ["id", "name"]) assert.equal(new Set(registry.map((c) => c[key])).size, registry.length);
});

for (const c of registry) {
  test(c.id, () => {
    assert.match(c.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(CATEGORIES.includes(c.category), `unknown category ${c.category}`);
    assert.ok(c.description.length > 10 && c.description.endsWith("."), "description must be a sentence");
    assert.ok(c.words.length >= 3, "needs at least three search words");
    assert.ok(c.defaults.speed > 0, "needs a default speed");

    assert.match(c.html, /^<[a-z]+[^>]*class="&[ "]/, "the first element must have the class &");
    assert.doesNotMatch(c.html, /<(script|style|link)\b|\son\w+=/i, "no scripts, styles or inline handlers in html");
    assert.doesNotMatch(c.css, /@import|url\(\s*['"]?https?:/i, "no external files");
    for (const s of selectors(c.css).flatMap(split)) assert.ok(s.startsWith("&"), `"${s}" is not scoped to &`);
    for (const [, name] of c.css.matchAll(/@keyframes\s+([\w-]+)/g)) assert.match(name, /^ain-/, "keyframe names start with ain-");
    if (c.js) {
      assert.doesNotThrow(() => new Function("root", c.js));
      assert.doesNotMatch(c.js, /\b(document\.(querySelector|getElementById|body|cookie)|localStorage|fetch)\b/, "js must stay inside root");
    }

    const built = engine.build(c, {});
    for (const part of ["html", "css", "js"]) assert.doesNotMatch(built[part], /\{\{|undefined|NaN/, `${part} has an unfilled value`);
    assert.match(built.css, /prefers-reduced-motion/, "must stop for reduced motion");
    assert.equal(engine.interpret(c.name).component.id, c.id, "typing its name must find it");
  });
}
