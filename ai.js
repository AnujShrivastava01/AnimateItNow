/**
 * The AI services the studio can write a component with, using the visitor's own key.
 *
 * A key goes straight from this browser to the service it belongs to. The caller
 * holds it in memory, and it is never stored or sent anywhere else. Claude has its
 * own module; the free services all speak the same chat completions format.
 */
import { generate as claude, MODELS, SYSTEM, GenerationError, request } from "./claude.js";

export const PROVIDERS = [
  {
    id: "gemini", name: "Google Gemini", free: true, host: "generativelanguage.googleapis.com",
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    keys: "https://aistudio.google.com/apikey", keyHint: "AIza…",
    note: "Free with a Google account. On the free tier, Google may use what you type to improve its products.",
    models: [
      { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash" },
      { id: "gemini-3.6-flash", name: "Gemini 3.6 Flash" },
      { id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite, fastest" },
    ],
  },
  {
    id: "groq", name: "Groq", free: true, host: "api.groq.com",
    url: "https://api.groq.com/openai/v1/chat/completions",
    keys: "https://console.groq.com/keys", keyHint: "gsk_…",
    note: "Free and very fast, with a low limit per minute. Best for small components.",
    models: [
      { id: "openai/gpt-oss-120b", name: "GPT-OSS 120B" },
      { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B" },
      { id: "openai/gpt-oss-20b", name: "GPT-OSS 20B, fastest" },
    ],
  },
  {
    id: "openrouter", name: "OpenRouter", free: true, host: "openrouter.ai",
    url: "https://openrouter.ai/api/v1/chat/completions",
    keys: "https://openrouter.ai/settings/keys", keyHint: "sk-or-…",
    note: "Free models from several companies, with a daily limit. Some of them may keep what you type.",
    models: [
      { id: "openrouter/free", name: "Any free model" },
      { id: "z-ai/glm-5.3:free", name: "GLM 5.3" },
      { id: "google/gemma-4-31b-it:free", name: "Gemma 4 31B" },
      { id: "nvidia/nemotron-3-ultra-550b-a55b:free", name: "Nemotron 3 Ultra" },
    ],
  },
  {
    id: "claude", name: "Claude", free: false, host: "api.anthropic.com",
    keys: "https://platform.claude.com/settings/keys", keyHint: "sk-ant-…",
    note: "Paid by use, through your own Claude Console account.",
    models: MODELS,
  },
];

const FORMAT = `

Reply in exactly this shape and write nothing else:
Name: a short component name in sentence case
\`\`\`html
the markup, with no style or script tags
\`\`\`
\`\`\`css
all the styles
\`\`\`
\`\`\`js
the JavaScript, or leave this block empty when CSS is enough
\`\`\``;

/** @param {{provider: string, apiKey: string, model: string, prompt: string, current?: object, onProgress?: Function, signal?: AbortSignal, fetch?: Function}} options */
export async function generate({ provider, ...options }) {
  const service = PROVIDERS.find((p) => p.id === provider);
  if (!service) throw new GenerationError("Choose an AI service first.");
  return service.id === "claude" ? claude(options) : chat(service, options);
}

async function chat(service, { apiKey, model, prompt, current, onProgress, signal, fetch: send = globalThis.fetch }) {
  const chosen = service.models.find((m) => m.id === model) || service.models[0];
  let text = "", finish = "";
  try {
    const response = await send(service.url, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: chosen.id,
        stream: true,
        messages: [{ role: "system", content: SYSTEM + FORMAT }, { role: "user", content: request(prompt, current) }],
      }),
    });
    if (!response.ok) throw problem(service, chosen, response.status, detail(await response.text()));
    for await (const event of events(response.body)) {
      if (event.error) throw problem(service, chosen, Number(event.error.code) || 500, event.error.message);
      const choice = event.choices?.[0];
      if (choice?.delta?.content) {
        text += choice.delta.content;
        onProgress?.(text.length);
      }
      finish = choice?.finish_reason || finish;
    }
  } catch (error) {
    if (error instanceof GenerationError) throw error;
    if (signal?.aborted) throw new GenerationError("Stopped.");
    throw new GenerationError(`Could not reach ${service.host}. Check your connection or ad blocker.`);
  }
  if (finish === "length") throw new GenerationError("The component was too long to finish. Ask for something smaller.");
  if (finish === "content_filter") throw new GenerationError(`${service.name} declined this request. Try describing the component differently.`);
  return parse(text, service);
}

/** Server-sent events, one JSON object at a time. Lines can be split across chunks. */
async function* events(body) {
  const reader = body.getReader(), decoder = new TextDecoder();
  let rest = "";
  for (;;) {
    const { done, value } = await reader.read();
    rest += done ? decoder.decode() + "\n" : decoder.decode(value, { stream: true });
    const lines = rest.split(/\r?\n/);
    rest = lines.pop();
    for (const line of lines) {
      const data = line.startsWith("data:") ? line.slice(5).trim() : "";
      if (!data || data === "[DONE]") continue;
      try { yield JSON.parse(data); } catch (error) { if (!(error instanceof SyntaxError)) throw error; }
    }
    if (done) return;
  }
}

function detail(body) {
  try {
    const data = JSON.parse(body);
    return String((Array.isArray(data) ? data[0] : data).error.message);
  } catch { return ""; }
}

function problem(service, model, status, message = "") {
  if (status === 401 || (status === 400 && /api key/i.test(message))) return new GenerationError(`${service.name} rejected this API key. Check it and paste it again.`);
  if (status === 403) return new GenerationError(`This API key cannot use ${model.name}. Choose another model.`);
  if (status === 404) return new GenerationError(`${service.name} no longer offers ${model.name}. Choose another model.`);
  if (status === 413) return new GenerationError(`That is too much for the free limit on ${service.name}. Start over instead of changing the current component, or choose another service.`);
  if (status === 402 || status === 429) return new GenerationError(`You have reached the free limit on ${service.name}. Wait a minute, or choose another model or service.`);
  if (status >= 500) return new GenerationError(`${model.name} is busy or down right now. Try again, or choose another model.`);
  return new GenerationError(`${service.name} returned an error${message ? `: ${message.slice(0, 200)}` : "."}`);
}

function parse(text, service) {
  // Some models print their reasoning first. Only what follows it is the answer.
  const answer = text.replace(/^[\s\S]*<\/think>/, "");
  const block = (names) => answer.match(new RegExp("```(?:" + names + ")[^\\S\\n]*\\r?\\n([\\s\\S]*?)```", "i"))?.[1].trim() ?? "";
  const css = [block("css")], js = [block("js|javascript")];
  // Move styles and scripts out of the markup if a model put them there anyway.
  const html = block("html")
    .replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, (_, code) => (css.push(code.trim()), ""))
    .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, (_, code) => (js.push(code.trim()), ""))
    .trim();
  if (!html) throw new GenerationError(`${service.name} did not return a usable component. Try again, or choose another model.`);
  const name = answer.match(/^[\s*#]*name:[\s*]*(.+)$/im)?.[1].replace(/[*`"]/g, "").trim().slice(0, 60);
  const join = (parts) => parts.filter(Boolean).join("\n\n");
  return { name: name || "New component", html, css: join(css), js: join(js) };
}
