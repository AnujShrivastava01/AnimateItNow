const test = require("node:test");
const assert = require("node:assert/strict");
const E = require("../js/engine.js");

test("prompts find the right component", () => {
  const cases = {
    "a slow wave loader in teal": "wave-loader",
    "3d tilt card in tomato and gold": "tilt-card",
    'typewriter that says "ship it friday"': "typewriter",
    "button with a border beam": "beam-button",
    'toast that says "Saved"': "toast",
  };
  for (const [prompt, id] of Object.entries(cases)) assert.equal(E.interpret(prompt).component?.id, id, prompt);
});

test("prompts set text, colour and speed", () => {
  const plain = E.interpret("wave loader"), r = E.interpret('slow red wave loader that says "Hold on"');
  assert.equal(r.params.label, "Hold on");
  assert.match(r.params.c, /^#[0-9a-f]{6}$/i);
  assert.ok(E.resolve(r.component, r.params).speed > E.resolve(plain.component, plain.params).speed);
});

test("prompts that match nothing say so", () => {
  for (const p of ["quantum database", "a pricing table", ""]) assert.ok(!E.interpret(p).component, p);
});

test("values from a shared link cannot inject markup or styles", () => {
  const evil = "\"><img src=x onerror=alert(1)></style>";
  for (const c of E.registry) {
    const b = E.build(c, { label: evil, c: "red}</style><script>", c2: evil, speed: "1;}", radius: Infinity, scale: -9 });
    assert.doesNotMatch(b.html, /<img src=x/, c.id);
    assert.doesNotMatch(b.css, /<\/style|<script|<img|NaN|Infinity/, c.id);
  }
});

test("exports are complete", () => {
  for (const c of E.registry) {
    const b = E.build(c, {});
    assert.match(E.toDocument(b), /^<!DOCTYPE html>/i, c.id);
    const react = E.toReact(b);
    assert.match(react, /export /, c.id);
    assert.doesNotMatch(react, /\sclass="|\sfor="|stroke-width=/, `${c.id}: HTML attribute left in JSX`);
    assert.ok(E.toAgentPrompt(b).includes(b.css), c.id);
  }
});
