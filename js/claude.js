/**
 * Component generation with Claude, using the visitor's own API key.
 *
 * The key goes straight from this browser to api.anthropic.com. It is held in
 * memory by the caller and never stored or sent anywhere else. The SDK is a
 * pinned copy in vendor/, so no third-party CDN runs code next to the key.
 */
export const MODELS = [
  { id: "claude-opus-5-6", name: "Claude Opus 5.6", fallbacks: true },
  { id: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", fallbacks: true },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", fallbacks: false },
];

const SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string", description: "Short component name in sentence case" },
    html: { type: "string", description: "Markup with exactly one root element, no style or script tags" },
    css: { type: "string", description: "All styles, scoped under the root element's class" },
    js: { type: "string", description: "Browser JavaScript, or an empty string when CSS is enough" },
  },
  required: ["name", "html", "css", "js"],
  additionalProperties: false,
};

/** The brief every AI service gets. */
export const SYSTEM = `You write small animated UI components for AnimateItNow, an open-source library people copy and paste from.

Return one self-contained component as HTML, CSS and JavaScript.
- Plain HTML, CSS and JavaScript. No frameworks, imports, external fonts, images or network requests. Draw artwork with CSS or inline SVG.
- One root element. Scope every selector and keyframe name to its class so it cannot collide with a host page.
- Put colours, duration and radius in custom properties on the root.
- Prefer CSS over JavaScript. Animate transform and opacity where possible.
- Work with keyboard as well as pointer, use correct roles and labels, show visible focus, and keep text contrast at 4.5:1 or better.
- Stop the motion under prefers-reduced-motion.
- It is previewed centred in a panel about 700 by 380 pixels and must also fit a 320 pixel wide screen.`;

export class GenerationError extends Error {}

/** What the visitor asked for, with the current code when they want it changed. */
export function request(prompt, current) {
  return current
    ? `Change this component as asked, and keep everything else as it is.\n\nRequest: ${prompt}\n\nHTML:\n${current.html}\n\nCSS:\n${current.css}\n\nJavaScript:\n${current.js || "(none)"}`
    : prompt;
}

/** @param {{apiKey: string, model: string, prompt: string, current?: object, onProgress?: Function, signal?: AbortSignal, fetch?: Function}} options */
export async function generate({ apiKey, model, prompt, current, onProgress, signal, fetch }) {
  const { Anthropic } = await import("../vendor/anthropic-sdk.js");
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true, ...(fetch && { fetch }) });
  const chosen = MODELS.find((m) => m.id === model) || MODELS[0];

  try {
    const stream = client.beta.messages.stream(
      {
        model: chosen.id,
        max_tokens: 64000,
        system: SYSTEM,
        messages: [{ role: "user", content: request(prompt, current) }],
        output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
        // If a safety classifier declines by mistake, the API retries on another model.
        ...(chosen.fallbacks && { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }),
      },
      { signal }
    );
    let length = 0;
    stream.on("text", (delta) => onProgress?.((length += delta.length)));
    return read(await stream.finalMessage());
  } catch (error) {
    if (error instanceof GenerationError) throw error;
    if (error instanceof Anthropic.APIUserAbortError) throw new GenerationError("Stopped.");
    if (error instanceof Anthropic.AuthenticationError) throw new GenerationError("Anthropic rejected this API key. Check it in the Claude Console and paste it again.");
    if (error instanceof Anthropic.PermissionDeniedError) throw new GenerationError(`This API key cannot use ${chosen.name}. Choose another model.`);
    if (error instanceof Anthropic.RateLimitError) throw new GenerationError("This API key has reached its rate limit. Wait a minute, then try again.");
    if (error instanceof Anthropic.APIConnectionError) throw new GenerationError("Could not reach api.anthropic.com. Check your connection or ad blocker.");
    if (error instanceof Anthropic.APIError) throw new GenerationError(`The Claude API returned an error: ${error.message}`);
    throw error;
  }
}

function read(message) {
  if (message.stop_reason === "refusal") throw new GenerationError("Claude declined this request. Try describing the component differently.");
  if (message.stop_reason === "max_tokens") throw new GenerationError("The component was too long to finish. Ask for something smaller.");
  if (message.stop_reason !== "end_turn") throw new GenerationError("Claude did not return a usable component. Try again.");
  // After a fallback, only the text that follows the last switch is the answer.
  const start = message.content.findLastIndex((block) => block.type === "fallback") + 1;
  const text = message.content.slice(start).filter((block) => block.type === "text").map((block) => block.text).join("");
  let data;
  try { data = JSON.parse(text); } catch { throw new GenerationError("Claude did not return a usable component. Try again."); }
  if (!["name", "html", "css", "js"].every((key) => typeof data[key] === "string") || !data.html.trim()) {
    throw new GenerationError("Claude did not return a usable component. Try again.");
  }
  return data;
}
