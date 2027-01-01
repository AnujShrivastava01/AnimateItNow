// The free AI services with a fake network. No key and no request leaves the machine.
import test from "node:test";
import assert from "node:assert/strict";
import { generate, PROVIDERS } from "../js/ai.js";
import { MODELS } from "../js/claude.js";

const free = PROVIDERS.filter((p) => p.free);
const answer = 'Name: Glow dot\n```html\n<div class="g">Hi</div>\n```\n```css\n.g { color: red; }\n```\n```js\n```\n';

function stream(text, { finish = "stop", size = 7 } = {}) {
  let body = ": keep-alive\n\n";
  for (let i = 0; i < text.length; i += 5) body += `data: ${JSON.stringify({ choices: [{ delta: { content: text.slice(i, i + 5) } }] })}\n\n`;
  body += `data: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: finish }] })}\n\ndata: [DONE]\n\n`;
  const bytes = new TextEncoder().encode(body);
  // Chunks that ignore line and character boundaries, as a real network does.
  return new Response(new ReadableStream({
    start(controller) {
      for (let i = 0; i < bytes.length; i += size) controller.enqueue(bytes.slice(i, i + size));
      controller.close();
    },
  }));
}
const run = (reply, extra) => generate({ provider: "gemini", apiKey: "test-key", prompt: "glow", fetch: async () => reply, ...extra });
const failure = (status, message = "no") => new Response(JSON.stringify({ error: { message } }), { status });

for (const p of free) {
  test(`${p.name} gets its own key and nothing else does`, async () => {
    const calls = [], progress = [];
    const result = await run(null, { provider: p.id, model: p.models[1].id, onProgress: (n) => progress.push(n), fetch: async (url, init) => { calls.push({ url, init }); return stream(answer); } });
    assert.deepEqual(result, { name: "Glow dot", html: '<div class="g">Hi</div>', css: ".g { color: red; }", js: "" });
    assert.equal(calls.length, 1);
    assert.equal(new URL(calls[0].url).host, p.host);
    assert.equal(new URL(calls[0].url).protocol, "https:");
    assert.ok(!calls[0].url.includes("test-key"));
    assert.equal(calls[0].init.headers.Authorization, "Bearer test-key");
    const body = JSON.parse(calls[0].init.body);
    assert.equal(body.model, p.models[1].id);
    assert.ok(!calls[0].init.body.includes("test-key"));
    assert.equal(progress.at(-1), answer.length);
  });
}

test("Claude is listed with its own models", () => {
  assert.equal(PROVIDERS.find((p) => p.id === "claude").models, MODELS);
  assert.equal(new Set(PROVIDERS.map((p) => p.id)).size, PROVIDERS.length);
});

test("refining sends the current code", async () => {
  let body;
  await run(null, { current: { html: "<b>old</b>", css: "", js: "" }, fetch: async (_, init) => { body = init.body; return stream(answer); } });
  assert.ok(body.includes("Change this component") && body.includes("<b>old</b>"));
});

test("untidy replies still work", async () => {
  const thought = "<think>```html\nno\n```</think>\n**Name:** Émoji ✨\n```HTML\n<style>.a{}</style><p class=\"a\">x</p><script>go()</script>\n```";
  assert.deepEqual(await run(stream(thought, { size: 3 })), { name: "Émoji ✨", html: '<p class="a">x</p>', css: ".a{}", js: "go()" });
});

test("problems become plain messages", async () => {
  await assert.rejects(run(failure(401)), /rejected this API key/);
  await assert.rejects(run(new Response('[{"error":{"message":"API key not valid."}}]', { status: 400 })), /rejected this API key/);
  await assert.rejects(run(failure(400, "bad field")), /bad field/);
  await assert.rejects(run(failure(403)), /cannot use/);
  await assert.rejects(run(failure(404)), /no longer offers/);
  await assert.rejects(run(failure(413)), /too much/);
  await assert.rejects(run(failure(429)), /free limit/);
  await assert.rejects(run(failure(503)), /busy/);
  await assert.rejects(run(new Response('data: {"error":{"code":429,"message":"slow down"}}\n\n')), /free limit/);
  await assert.rejects(run(stream(answer, { finish: "length" })), /too long/);
  await assert.rejects(run(stream("", { finish: "content_filter" })), /declined/);
  await assert.rejects(run(stream("Sorry, no.")), /usable component/);
  await assert.rejects(run(null, { fetch: async () => { throw new TypeError("failed"); } }), /Could not reach generativelanguage/);
  await assert.rejects(run(null, { provider: "nope" }), /Choose an AI service/);
  const stop = new AbortController();
  stop.abort();
  await assert.rejects(run(null, { signal: stop.signal, fetch: async () => { throw stop.signal.reason; } }), /Stopped/);
});
