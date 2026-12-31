// The Claude path with a fake network. No key and no request leaves the machine.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { generate, MODELS } from "../claude.js";

const good = { name: "Glow", html: '<div class="g">Hi</div>', css: ".g{}", js: "" };

function stream(text, stop = "end_turn") {
  const event = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
  return new Response(
    event("message_start", { message: { id: "m", type: "message", role: "assistant", model: "m", content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 1 } } }) +
      event("content_block_start", { index: 0, content_block: { type: "text", text: "" } }) +
      event("content_block_delta", { index: 0, delta: { type: "text_delta", text } }) +
      event("content_block_stop", { index: 0 }) +
      event("message_delta", { delta: { stop_reason: stop }, usage: { output_tokens: 1 } }) +
      event("message_stop", {}),
    { headers: { "content-type": "text/event-stream" } }
  );
}
const run = (reply, extra) => generate({ apiKey: "test", model: MODELS[0].id, prompt: "glow", fetch: async () => reply, ...extra });
const failure = (status) => new Response('{"type":"error","error":{"type":"x","message":"no"}}', { status, headers: { "content-type": "application/json", "x-should-retry": "false" } });

test("returns the component and sends the key only to Anthropic", async () => {
  const calls = [];
  const result = await run(null, { fetch: async (url, init) => { calls.push({ url: String(url), init }); return stream(JSON.stringify(good)); } });
  assert.deepEqual(result, good);
  assert.equal(calls.length, 1);
  assert.equal(new URL(calls[0].url).origin, "https://api.anthropic.com");
  const body = JSON.parse(calls[0].init.body);
  assert.equal(body.model, "claude-opus-5-6");
  assert.equal(body.output_config.format.type, "json_schema");
  assert.equal(body.fallbacks, "default");
});

test("refining sends the current code", async () => {
  let body;
  await run(null, { current: good, fetch: async (_, init) => { body = init.body; return stream(JSON.stringify(good)); } });
  assert.ok(body.includes("Change this component"));
});

test("problems become plain messages", async () => {
  await assert.rejects(run(failure(401)), /rejected this API key/);
  await assert.rejects(run(failure(403)), /cannot use/);
  await assert.rejects(run(failure(429)), /rate limit/);
  await assert.rejects(run(stream("", "refusal")), /declined/);
  await assert.rejects(run(stream('{"name":', "max_tokens")), /too long/);
  await assert.rejects(run(stream("not json")), /usable component/);
  await assert.rejects(run(stream('{"name":"x"}')), /usable component/);
});

test("the studio offers the same models", () => {
  const studio = fs.readFileSync(new URL("../studio.js", import.meta.url), "utf8");
  for (const m of MODELS) assert.ok(studio.includes(`"${m.id}"`), m.id);
});
