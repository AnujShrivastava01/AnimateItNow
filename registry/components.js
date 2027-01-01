/**
 * AnimateItNow component registry.
 *
 * One entry per component. The library page, the studio, the homepage and the
 * tests all read this file, so adding a component here is all it takes.
 *
 * Authoring rules (enforced by tests/registry.test.js):
 *  - In `css`, `&` stands for the root class, `.ain-<id>`. Every selector starts with it.
 *  - Use the shared variables so the studio can restyle the component:
 *      --c main colour   --on text on --c   --c2 second colour
 *      --ink text        --paper surface    --speed duration
 *      --radius corners  --scale size multiplier
 *  - `js` receives `root` (the component element) and must not touch anything outside it.
 *  - `{{label}}` in `html` is replaced with the user's text.
 */
(function (scope) {
  "use strict";
  var list = [];
  function add(id, name, category, description, words, defaults, html, css, js) {
    list.push({
      id: id, name: name, category: category, description: description, words: words,
      defaults: defaults, html: html.trim(), css: css.trim(), js: (js || "").trim()
    });
  }

  /* ------------------------------ Buttons ------------------------------ */
  add("shine-button", "Shine button", "Buttons", "A band of light crosses the button every few seconds.",
    ["shine", "shiny", "shimmer button", "gloss", "sweep", "button", "cta"], { label: "Get started", speed: 2.6, radius: 12 },
    '<button class="&" type="button">{{label}}</button>',
    `
& { position: relative; overflow: hidden; padding: calc(14px * var(--scale)) calc(28px * var(--scale)); font-family: inherit; font-size: calc(16px * var(--scale)); font-weight: 700; line-height: 1.2; color: var(--on); background: var(--c); border: 0; border-radius: var(--radius); cursor: pointer; }
&::after { content: ""; position: absolute; inset: -20% auto -20% 0; width: 34%; background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.55), transparent); transform: translateX(-160%) skewX(-18deg); animation: ain-shine var(--speed) ease-in-out infinite; }
&:active { transform: scale(0.97); }
@keyframes ain-shine { 0%, 35% { transform: translateX(-160%) skewX(-18deg); } 80%, 100% { transform: translateX(420%) skewX(-18deg); } }`);

  add("beam-button", "Border beam button", "Buttons", "A beam of colour runs around the outline.",
    ["beam", "border", "outline", "rotating border", "neon", "button"], { label: "Launch project", speed: 3, radius: 14 },
    '<button class="&" type="button"><span class="&__label">{{label}}</span></button>',
    `
& { position: relative; overflow: hidden; padding: 2px; font-family: inherit; color: var(--ink); background: color-mix(in srgb, var(--ink) 18%, transparent); border: 0; border-radius: var(--radius); cursor: pointer; }
&::before { content: ""; position: absolute; top: 50%; left: 50%; width: 140%; aspect-ratio: 1; margin: -70% 0 0 -70%; background: conic-gradient(transparent 0 62%, var(--c2) 78%, var(--c) 92%, transparent); animation: ain-beam var(--speed) linear infinite; }
&__label { position: relative; display: block; padding: calc(13px * var(--scale)) calc(27px * var(--scale)); font-size: calc(16px * var(--scale)); font-weight: 700; line-height: 1.2; background: var(--paper); border-radius: calc(var(--radius) - 2px); }
@keyframes ain-beam { to { transform: rotate(1turn); } }`);

  add("magnetic-button", "Magnetic button", "Buttons", "Leans toward the pointer and springs back when it leaves.",
    ["magnetic", "magnet", "follow cursor", "attract", "button"], { label: "Hover near me", speed: 0.5, radius: 999 },
    '<button class="&" type="button"><span class="&__label">{{label}}</span></button>',
    `
& { padding: calc(18px * var(--scale)) calc(34px * var(--scale)); font-family: inherit; font-size: calc(16px * var(--scale)); font-weight: 700; color: var(--on); background: var(--c); border: 0; border-radius: var(--radius); cursor: pointer; transform: translate(var(--x, 0), var(--y, 0)); transition: transform var(--speed) cubic-bezier(0.2, 1.6, 0.4, 1); }
&__label { display: block; transform: translate(calc(var(--x, 0px) * 0.4), calc(var(--y, 0px) * 0.4)); transition: inherit; }`,
    `
root.addEventListener("pointermove", (event) => {
  const box = root.getBoundingClientRect();
  root.style.setProperty("--x", (event.clientX - box.left - box.width / 2) * 0.35 + "px");
  root.style.setProperty("--y", (event.clientY - box.top - box.height / 2) * 0.45 + "px");
});
root.addEventListener("pointerleave", () => {
  root.style.setProperty("--x", "0px");
  root.style.setProperty("--y", "0px");
});`);

  add("ripple-button", "Ripple button", "Buttons", "A ripple grows from exactly where you press.",
    ["ripple", "material", "click", "press", "tap", "button"], { label: "Press me", speed: 0.7, radius: 10 },
    '<button class="&" type="button">{{label}}</button>',
    `
& { position: relative; overflow: hidden; padding: calc(14px * var(--scale)) calc(28px * var(--scale)); font-family: inherit; font-size: calc(16px * var(--scale)); font-weight: 700; color: var(--on); background: var(--c); border: 0; border-radius: var(--radius); cursor: pointer; }
&__wave { position: absolute; width: 20px; height: 20px; margin: -10px 0 0 -10px; background: currentColor; border-radius: 50%; opacity: 0.4; pointer-events: none; animation: ain-ripple var(--speed) ease-out forwards; }
@keyframes ain-ripple { to { transform: scale(26); opacity: 0; } }`,
    `
root.addEventListener("click", (event) => {
  const box = root.getBoundingClientRect();
  const wave = document.createElement("span");
  wave.className = "&__wave";
  // Keyboard clicks report 0,0, so start those from the centre.
  wave.style.left = (event.detail ? event.clientX - box.left : box.width / 2) + "px";
  wave.style.top = (event.detail ? event.clientY - box.top : box.height / 2) + "px";
  wave.addEventListener("animationend", () => wave.remove());
  root.append(wave);
});`);

  add("roll-button", "Rolling label button", "Buttons", "The label rolls up and a copy rolls in from below.",
    ["roll", "rolling", "swap", "slide text", "text roll", "button"], { label: "View work", speed: 0.4, radius: 8 },
    '<button class="&" type="button" aria-label="{{label}}"><span class="&__track" aria-hidden="true"><span>{{label}}</span><span>{{label}}</span></span></button>',
    `
& { padding: calc(15px * var(--scale)) calc(28px * var(--scale)); font-family: inherit; font-size: calc(16px * var(--scale)); font-weight: 700; line-height: 1.4; color: var(--on); background: var(--c); border: 0; border-radius: var(--radius); cursor: pointer; }
&__track { display: block; height: 1.4em; overflow: hidden; }
&__track span { display: block; transition: transform var(--speed) cubic-bezier(0.7, 0, 0.2, 1); }
&:hover &__track span, &:focus-visible &__track span { transform: translateY(-100%); }`);

  add("fill-button", "Liquid fill button", "Buttons", "Colour rises from the bottom edge like liquid.",
    ["liquid", "fill", "rise", "water", "outline button", "ghost", "button"], { label: "Read the docs", speed: 0.5, radius: 999 },
    '<button class="&" type="button"><span class="&__label">{{label}}</span></button>',
    `
& { position: relative; overflow: hidden; padding: calc(13px * var(--scale)) calc(27px * var(--scale)); font-family: inherit; font-size: calc(16px * var(--scale)); font-weight: 700; color: var(--ink); background: transparent; border: 2px solid var(--c); border-radius: var(--radius); cursor: pointer; transition: color var(--speed); }
&::before { content: ""; position: absolute; inset: 0 -10%; background: var(--c); border-radius: 50% 50% 0 0 / 60% 60% 0 0; transform: translateY(102%); transition: transform var(--speed) cubic-bezier(0.3, 0, 0.2, 1), border-radius var(--speed); }
&:hover, &:focus-visible { color: var(--on); }
&:hover::before, &:focus-visible::before { transform: none; border-radius: 0; }
&__label { position: relative; }`);

  add("confirm-button", "Save and confirm button", "Buttons", "Shrinks to a spinner, then draws a tick.",
    ["submit", "save", "success", "confirm", "tick", "loading button", "send", "button"], { label: "Save changes", speed: 0.9, radius: 12 },
    `
<button class="&" type="button" data-state="idle">
  <span class="&__label">{{label}}</span>
  <svg class="&__tick" viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5 10 17.5 19 7.5"/></svg>
</button>`,
    `
& { position: relative; display: grid; place-items: center; min-width: calc(170px * var(--scale)); height: calc(50px * var(--scale)); padding: 0 24px; font-family: inherit; font-size: calc(16px * var(--scale)); font-weight: 700; color: var(--on); background: var(--c); border: 0; border-radius: var(--radius); cursor: pointer; transition: min-width 0.35s, padding 0.35s, border-radius 0.35s; }
&__label { white-space: nowrap; transition: opacity 0.2s; }
&__tick { position: absolute; width: 24px; fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; opacity: 0; }
&:not([data-state="idle"]) &__label { position: absolute; opacity: 0; }
&[data-state="busy"] { min-width: calc(50px * var(--scale)); padding: 0; border-radius: 99px; }
&[data-state="busy"]::after { content: ""; position: absolute; width: 22px; height: 22px; border: 3px solid currentColor; border-right-color: transparent; border-radius: 50%; animation: ain-confirm-spin var(--speed) linear infinite; }
&[data-state="done"] &__tick { opacity: 1; stroke-dashoffset: 0; transition: stroke-dashoffset 0.4s 0.1s ease-out; }
@keyframes ain-confirm-spin { to { transform: rotate(1turn); } }`,
    `
root.addEventListener("click", () => {
  if (root.dataset.state !== "idle") return;
  root.dataset.state = "busy";
  // Replace this timer with your own request.
  setTimeout(() => { root.dataset.state = "done"; }, 1400);
  setTimeout(() => { root.dataset.state = "idle"; }, 3200);
});`);

  add("like-button", "Like burst button", "Buttons", "The heart pops and throws a ring of sparks.",
    ["like", "heart", "favourite", "favorite", "love", "burst", "button"], { label: "Like", speed: 0.6, radius: 999 },
    `
<button class="&" type="button" aria-pressed="false" aria-label="{{label}}">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5 4.2 12.8a4.9 4.9 0 0 1 7-6.9l.8.8.8-.8a4.9 4.9 0 0 1 7 6.9z"/></svg>
</button>`,
    `
& { position: relative; display: grid; place-items: center; width: calc(72px * var(--scale)); height: calc(72px * var(--scale)); padding: 0; background: var(--paper); border: 2px solid color-mix(in srgb, var(--ink) 18%, transparent); border-radius: var(--radius); cursor: pointer; }
& svg { width: 50%; fill: transparent; stroke: var(--ink); stroke-width: 1.8; }
&::after { content: ""; position: absolute; inset: 0; border-radius: 50%; opacity: 0; background: radial-gradient(circle, var(--c2) 3px, transparent 4px) 50% 0 / 10px 10px no-repeat, radial-gradient(circle, var(--c) 3px, transparent 4px) 100% 30% / 10px 10px no-repeat, radial-gradient(circle, var(--c2) 3px, transparent 4px) 85% 95% / 10px 10px no-repeat, radial-gradient(circle, var(--c) 3px, transparent 4px) 15% 95% / 10px 10px no-repeat, radial-gradient(circle, var(--c2) 3px, transparent 4px) 0 30% / 10px 10px no-repeat; }
&[aria-pressed="true"] svg { fill: var(--c); stroke: var(--c); animation: ain-like-pop var(--speed) cubic-bezier(0.2, 1.8, 0.4, 1); }
&[aria-pressed="true"]::after { animation: ain-like-burst var(--speed) ease-out; }
@keyframes ain-like-pop { 0% { transform: scale(0.3); } 100% { transform: scale(1); } }
@keyframes ain-like-burst { 0% { transform: scale(0.5); opacity: 1; } 100% { transform: scale(1.5); opacity: 0; } }`,
    `
root.addEventListener("click", () => {
  root.setAttribute("aria-pressed", String(root.getAttribute("aria-pressed") !== "true"));
});`);

  /* ------------------------------ Loaders ------------------------------ */
  add("wave-loader", "Wave loader", "Loaders", "Seven bars rise and fall in sequence.",
    ["wave", "bars", "equalizer", "audio", "sound", "loader", "loading"], { label: "Loading", speed: 1.4, radius: 6 },
    '<div class="&" role="status" aria-label="{{label}}"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>',
    `
& { display: flex; align-items: center; gap: calc(8px * var(--scale)); height: calc(96px * var(--scale)); }
& i { width: calc(14px * var(--scale)); height: 100%; background: var(--c); border-radius: var(--radius); transform: scaleY(0.25); animation: ain-wave var(--speed) ease-in-out infinite; }
& i:nth-child(even) { background: var(--c2); }
& i:nth-child(2) { animation-delay: calc(var(--speed) * 0.08); }
& i:nth-child(3) { animation-delay: calc(var(--speed) * 0.16); }
& i:nth-child(4) { animation-delay: calc(var(--speed) * 0.24); }
& i:nth-child(5) { animation-delay: calc(var(--speed) * 0.32); }
& i:nth-child(6) { animation-delay: calc(var(--speed) * 0.4); }
& i:nth-child(7) { animation-delay: calc(var(--speed) * 0.48); }
@keyframes ain-wave { 0%, 60%, 100% { transform: scaleY(0.25); } 30% { transform: scaleY(1); } }`);

  add("orbit-loader", "Orbit loader", "Loaders", "Two satellites circle a core at different speeds.",
    ["orbit", "planet", "satellite", "circle", "spinner", "loader", "loading"], { label: "Loading", speed: 2, radius: 999 },
    '<div class="&" role="status" aria-label="{{label}}"><i></i><i></i><b></b></div>',
    `
& { position: relative; display: grid; place-items: center; width: calc(100px * var(--scale)); height: calc(100px * var(--scale)); }
& b { width: 26%; height: 26%; background: var(--c); border-radius: var(--radius); }
& i { position: absolute; inset: 0; border: 2px solid color-mix(in srgb, var(--c) 28%, transparent); border-radius: 50%; animation: ain-orbit var(--speed) linear infinite; }
& i::after { content: ""; position: absolute; top: -8px; left: calc(50% - 7px); width: 14px; height: 14px; background: var(--c); border-radius: var(--radius); }
& i:nth-child(2) { inset: 20%; animation-duration: calc(var(--speed) * 0.6); animation-direction: reverse; }
& i:nth-child(2)::after { background: var(--c2); }
@keyframes ain-orbit { to { transform: rotate(1turn); } }`);

  add("morph-loader", "Shape morph loader", "Loaders", "One shape becomes a square, a leaf and a circle.",
    ["morph", "shape", "blob", "transform", "square", "loader", "loading"], { label: "Loading", speed: 3, radius: 4 },
    '<div class="&" role="status" aria-label="{{label}}"></div>',
    `
& { width: calc(84px * var(--scale)); height: calc(84px * var(--scale)); background: var(--c); animation: ain-morph var(--speed) cubic-bezier(0.7, 0, 0.3, 1) infinite; }
@keyframes ain-morph {
  0%, 100% { border-radius: var(--radius); transform: rotate(0); background: var(--c); }
  25% { border-radius: 50% 0; transform: rotate(90deg) scale(0.85); background: var(--c2); }
  50% { border-radius: 50%; transform: rotate(180deg) scale(1.1); background: var(--c); }
  75% { border-radius: 0 50%; transform: rotate(270deg) scale(0.85); background: var(--c2); }
}`);

  add("dots-loader", "Typing dots", "Loaders", "Three dots hop, like someone is typing.",
    ["dots", "typing indicator", "chat", "bounce", "three", "loader", "loading"], { label: "Typing", speed: 1.1, radius: 999 },
    '<div class="&" role="status" aria-label="{{label}}"><i></i><i></i><i></i></div>',
    `
& { display: inline-flex; gap: calc(9px * var(--scale)); padding: calc(20px * var(--scale)) calc(24px * var(--scale)); background: color-mix(in srgb, var(--c) 16%, var(--paper)); border-radius: 22px 22px 22px 5px; }
& i { width: calc(13px * var(--scale)); height: calc(13px * var(--scale)); background: var(--c); border-radius: var(--radius); animation: ain-dots var(--speed) ease-in-out infinite; }
& i:nth-child(2) { animation-delay: calc(var(--speed) * 0.13); }
& i:nth-child(3) { animation-delay: calc(var(--speed) * 0.26); }
@keyframes ain-dots { 0%, 55%, 100% { transform: none; } 28% { transform: translateY(-75%); } }`);

  add("ring-loader", "Ring loader", "Loaders", "A stroke chases its own tail round a ring.",
    ["ring", "spinner", "circular", "spin", "loader", "loading"], { label: "Loading", speed: 1.5, radius: 999 },
    '<svg class="&" viewBox="0 0 50 50" role="status" aria-label="{{label}}"><circle class="&__rail" cx="25" cy="25" r="20"/><circle class="&__run" cx="25" cy="25" r="20" pathLength="100"/></svg>',
    `
& { width: calc(76px * var(--scale)); fill: none; stroke-width: 5; animation: ain-ring-turn calc(var(--speed) * 1.4) linear infinite; }
&__rail { stroke: color-mix(in srgb, var(--c) 20%, transparent); }
&__run { stroke: var(--c); stroke-linecap: round; stroke-dasharray: 5 95; animation: ain-ring-run var(--speed) ease-in-out infinite; }
@keyframes ain-ring-turn { to { transform: rotate(1turn); } }
@keyframes ain-ring-run { 0% { stroke-dasharray: 5 95; stroke-dashoffset: 0; } 50% { stroke-dasharray: 65 35; stroke-dashoffset: -20; } 100% { stroke-dasharray: 5 95; stroke-dashoffset: -100; } }`);

  add("skeleton", "Skeleton card", "Loaders", "Placeholder lines shimmer while content loads.",
    ["skeleton", "placeholder", "shimmer", "content loading", "loading card"], { label: "Loading content", speed: 1.8, radius: 10 },
    '<div class="&" role="status" aria-label="{{label}}"><i></i><i></i><i></i><i></i></div>',
    `
& { display: grid; gap: 12px; width: min(100%, calc(260px * var(--scale))); padding: 18px; background: var(--paper); border: 1px solid color-mix(in srgb, var(--ink) 14%, transparent); border-radius: calc(var(--radius) + 6px); }
& i { height: 13px; background: linear-gradient(100deg, color-mix(in srgb, var(--c) 16%, var(--paper)) 35%, color-mix(in srgb, var(--c) 42%, var(--paper)) 50%, color-mix(in srgb, var(--c) 16%, var(--paper)) 65%) 100% 0 / 300% 100%; border-radius: var(--radius); animation: ain-skeleton var(--speed) linear infinite; }
& i:first-child { height: 104px; }
& i:last-child { width: 60%; }
@keyframes ain-skeleton { to { background-position: 0 0; } }`);

  add("progress-bar", "Striped progress bar", "Loaders", "Stripes travel along a bar as it fills.",
    ["progress", "stripe", "upload", "percent", "download", "bar", "loading"], { label: "Uploading", speed: 4, radius: 999 },
    '<div class="&" role="progressbar" aria-label="{{label}}"><span></span></div>',
    `
& { width: min(100%, calc(280px * var(--scale))); height: calc(20px * var(--scale)); padding: 4px; background: color-mix(in srgb, var(--ink) 14%, transparent); border-radius: var(--radius); }
& span { display: block; height: 100%; background: repeating-linear-gradient(115deg, var(--c) 0 12px, var(--c2) 12px 24px); background-size: 200% 100%; border-radius: inherit; animation: ain-progress var(--speed) ease-in-out infinite, ain-progress-run var(--speed) linear infinite; }
@keyframes ain-progress { 0% { width: 6%; } 70%, 100% { width: 100%; } }
@keyframes ain-progress-run { to { background-position: -200px 0; } }`);

  /* ------------------------------- Cards ------------------------------- */
  add("tilt-card", "Tilt card", "Cards", "Turns in 3D as the pointer moves across it.",
    ["tilt", "3d", "perspective", "parallax", "card"], { label: "Tilt me", speed: 0.3, radius: 18 },
    '<article class="&"><div class="&__art"></div><h3>{{label}}</h3><p>Move across the card.</p></article>',
    `
& { width: calc(240px * var(--scale)); padding: 18px; color: var(--ink); background: var(--paper); border: 1px solid color-mix(in srgb, var(--ink) 14%, transparent); border-radius: var(--radius); transform: perspective(700px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transform-style: preserve-3d; transition: transform var(--speed) ease-out; }
&__art { height: 120px; background: radial-gradient(circle at 72% 35%, var(--c2) 0 22%, transparent 23%), var(--c); border-radius: calc(var(--radius) * 0.6); transform: translateZ(40px); }
& h3 { margin: 18px 0 4px; font-size: 19px; line-height: 1.2; transform: translateZ(28px); }
& p { margin: 0; font-size: 15px; line-height: 1.4; transform: translateZ(28px); }`,
    `
root.addEventListener("pointermove", (event) => {
  const box = root.getBoundingClientRect();
  root.style.setProperty("--ry", ((event.clientX - box.left) / box.width - 0.5) * 26 + "deg");
  root.style.setProperty("--rx", (0.5 - (event.clientY - box.top) / box.height) * 26 + "deg");
});
root.addEventListener("pointerleave", () => {
  root.style.setProperty("--rx", "0deg");
  root.style.setProperty("--ry", "0deg");
});`);

  add("spotlight-card", "Spotlight card", "Cards", "A pool of light follows the pointer under the text.",
    ["spotlight", "light", "glow", "hover card", "cursor", "card"], { label: "Follow the light", speed: 0.4, radius: 18 },
    '<article class="&"><h3>{{label}}</h3><p>The light sits behind the words, so they stay easy to read.</p></article>',
    `
& { position: relative; overflow: hidden; isolation: isolate; width: calc(260px * var(--scale)); padding: 28px 24px; color: var(--ink); background: var(--paper); border: 1px solid color-mix(in srgb, var(--ink) 16%, transparent); border-radius: var(--radius); }
&::before { content: ""; position: absolute; z-index: -1; top: var(--my, 20%); left: var(--mx, 80%); width: 300px; height: 300px; margin: -150px 0 0 -150px; background: radial-gradient(closest-side, var(--c), transparent); opacity: 0.35; transition: opacity var(--speed); }
&:hover::before { opacity: 0.6; }
& h3 { margin: 0 0 8px; font-size: 20px; line-height: 1.2; }
& p { margin: 0; font-size: 15px; line-height: 1.5; }`,
    `
root.addEventListener("pointermove", (event) => {
  const box = root.getBoundingClientRect();
  root.style.setProperty("--mx", event.clientX - box.left + "px");
  root.style.setProperty("--my", event.clientY - box.top + "px");
});`);

  add("flip-card", "Flip card", "Cards", "Turns over to show the back on hover or focus.",
    ["flip", "turn", "back", "rotate card", "card"], { label: "Front side", speed: 0.7, radius: 16 },
    '<div class="&" tabindex="0"><div class="&__inner"><div class="&__face">{{label}}</div><div class="&__face &__face--back">And here is the back.</div></div></div>',
    `
& { width: calc(220px * var(--scale)); height: calc(150px * var(--scale)); perspective: 900px; border-radius: var(--radius); }
&__inner { position: relative; height: 100%; transform-style: preserve-3d; transition: transform var(--speed) cubic-bezier(0.6, 0, 0.2, 1); }
&:hover &__inner, &:focus &__inner { transform: rotateY(180deg); }
&__face { position: absolute; inset: 0; display: grid; place-items: center; padding: 20px; font-size: 19px; font-weight: 700; line-height: 1.3; text-align: center; color: var(--on); background: var(--c); border-radius: var(--radius); backface-visibility: hidden; }
&__face--back { color: var(--ink); background: var(--paper); border: 2px solid var(--c); transform: rotateY(180deg); }`);

  add("fan-cards", "Fanned cards", "Cards", "A stack opens into a hand of cards.",
    ["stack", "fan", "deck", "spread", "gallery", "card"], { label: "Open the deck", speed: 0.5, radius: 12 },
    '<div class="&" tabindex="0" role="group" aria-label="{{label}}"><i></i><i></i><i></i></div>',
    `
& { position: relative; width: calc(220px * var(--scale)); height: calc(170px * var(--scale)); border-radius: var(--radius); }
& i { position: absolute; inset: 8% 26%; background: var(--c); border: 3px solid var(--paper); border-radius: var(--radius); transform-origin: 50% 110%; transition: transform var(--speed) cubic-bezier(0.2, 1.4, 0.4, 1); }
& i:nth-child(1) { background: var(--c2); transform: rotate(-5deg); }
& i:nth-child(2) { background: color-mix(in srgb, var(--c), var(--c2)); }
& i:nth-child(3) { transform: rotate(5deg); }
&:hover i:nth-child(1), &:focus i:nth-child(1) { transform: rotate(-24deg); }
&:hover i:nth-child(2), &:focus i:nth-child(2) { transform: translateY(-6px); }
&:hover i:nth-child(3), &:focus i:nth-child(3) { transform: rotate(24deg); }`);

  add("reveal-card", "Caption reveal card", "Cards", "A caption slides over the picture.",
    ["reveal", "caption", "image", "photo", "overlay", "picture", "card"], { label: "Morning hills", speed: 0.45, radius: 16 },
    '<figure class="&" tabindex="0"><div class="&__art"></div><figcaption><strong>{{label}}</strong><span>Swap the art for your own image.</span></figcaption></figure>',
    `
& { position: relative; overflow: hidden; width: calc(250px * var(--scale)); height: calc(180px * var(--scale)); margin: 0; border-radius: var(--radius); }
&__art { height: 100%; background: radial-gradient(circle at 70% 30%, var(--c2) 0 14%, transparent 15%), radial-gradient(ellipse at 25% 115%, color-mix(in srgb, var(--c) 70%, #000) 0 45%, transparent 46%), radial-gradient(ellipse at 85% 120%, var(--c) 0 55%, transparent 56%), color-mix(in srgb, var(--c) 30%, #fff); transition: transform calc(var(--speed) * 2) ease-out; }
& figcaption { position: absolute; inset: auto 0 0; padding: 14px 18px; color: var(--ink); background: var(--paper); transform: translateY(calc(100% - 48px)); transition: transform var(--speed) cubic-bezier(0.3, 0, 0.2, 1); }
& strong, & span { display: block; font-size: 15px; line-height: 20px; }
& span { margin-top: 10px; }
&:hover &__art, &:focus &__art { transform: scale(1.1); }
&:hover figcaption, &:focus figcaption { transform: none; }`);

  /* -------------------------------- Text -------------------------------- */
  add("wave-text", "Wave text", "Text", "Letters ride a wave, one after another.",
    ["wave text", "letters", "bounce text", "heading", "title", "headline", "text"], { label: "Make it move", speed: 1.8, radius: 0 },
    '<p class="&">{{label}}</p>',
    `
& { margin: 0; font-size: calc(44px * var(--scale)); font-weight: 800; line-height: 1.3; color: var(--c); text-align: center; }
& b { display: inline-block; font-weight: inherit; }
& span { display: inline-block; animation: ain-wave-text var(--speed) ease-in-out infinite; animation-delay: calc(var(--i) * var(--speed) * 0.05); }
@keyframes ain-wave-text { 0%, 50%, 100% { transform: none; color: var(--c); } 25% { transform: translateY(-0.32em); color: var(--c2); } }`,
    `
const text = root.textContent;
root.setAttribute("aria-label", text);
root.textContent = "";
let i = 0;
// Each word is its own box, so a line can only break between words.
for (const part of text.split(/( +)/)) {
  if (!part.trim()) { root.append(part); i += part.length; continue; }
  const word = document.createElement("b");
  word.ariaHidden = "true";
  for (const letter of part) {
    const span = document.createElement("span");
    span.textContent = letter;
    span.style.setProperty("--i", i++);
    word.append(span);
  }
  root.append(word);
}`);

  add("typewriter", "Typewriter", "Text", "Types a line, waits, deletes it and starts again.",
    ["typewriter", "typing", "type", "cursor", "caret", "terminal", "text"], { label: "Hello, world", speed: 0.09, radius: 0 },
    '<p class="&" aria-label="{{label}}"><span aria-hidden="true">{{label}}</span></p>',
    `
& { min-height: 1.4em; margin: 0; font-size: calc(32px * var(--scale)); font-weight: 700; line-height: 1.4; color: var(--ink); }
& span::after { content: ""; display: inline-block; width: 0.1em; height: 1em; margin-left: 0.1em; vertical-align: -0.12em; background: var(--c); animation: ain-caret 1s steps(1) infinite; }
@keyframes ain-caret { 50% { opacity: 0; } }`,
    `
const line = root.querySelector("span");
const full = line.textContent;
const delay = parseFloat(getComputedStyle(root).getPropertyValue("--speed")) * 1000 || 90;
let count = 0;
let step = 1;
(function tick() {
  if (!root.isConnected) return;
  count += step;
  line.textContent = full.slice(0, count);
  let wait = delay;
  if (count >= full.length) { step = -1; wait = 1600; }
  if (count <= 0) { step = 1; wait = 500; }
  setTimeout(tick, wait);
})();`);

  add("scramble-text", "Scramble text", "Text", "Random characters settle into the real word on hover.",
    ["scramble", "decode", "glitch", "hacker", "cipher", "matrix", "text"], { label: "Decode this", speed: 0.6, radius: 0 },
    '<button class="&" type="button">{{label}}</button>',
    `
& { padding: 8px 0; font-family: ui-monospace, Consolas, monospace; font-size: calc(30px * var(--scale)); font-weight: 700; color: var(--c); background: none; border: 0; cursor: pointer; }`,
    `
const word = root.textContent;
const pool = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&";
root.setAttribute("aria-label", word);
let timer;
function scramble() {
  const total = parseFloat(getComputedStyle(root).getPropertyValue("--speed")) * 1000 || 600;
  const start = performance.now();
  clearInterval(timer);
  timer = setInterval(() => {
    const done = Math.min(1, (performance.now() - start) / total);
    root.textContent = [...word].map((letter, i) =>
      letter === " " || i < done * word.length ? letter : pool[Math.floor(Math.random() * pool.length)]
    ).join("");
    if (done === 1) clearInterval(timer);
  }, 40);
}
root.addEventListener("pointerenter", scramble);
root.addEventListener("focus", scramble);
scramble();`);

  add("highlight-text", "Marker highlight", "Text", "A marker stroke is drawn behind the words.",
    ["highlight", "marker", "underline text", "emphasis", "text"], { label: "worth remembering", speed: 2.8, radius: 6 },
    '<p class="&">Something <mark>{{label}}</mark></p>',
    `
& { margin: 0; font-size: calc(30px * var(--scale)); font-weight: 700; line-height: 1.5; color: var(--ink); text-align: center; }
& mark { padding: 0.05em 0.25em; color: inherit; background: linear-gradient(color-mix(in srgb, var(--c2) 60%, transparent) 0 0) 0 60% / 0 70% no-repeat; border-radius: var(--radius); animation: ain-highlight var(--speed) ease-in-out infinite; }
@keyframes ain-highlight { 0%, 10% { background-size: 0 70%; } 45%, 90% { background-size: 100% 70%; } 100% { background-size: 100% 0; } }`);

  add("rotating-words", "Rotating words", "Text", "The last word swaps through a short list.",
    ["rotating words", "swap words", "carousel text", "changing", "cycle", "text"], { label: "Design", speed: 6, radius: 0 },
    '<p class="&">{{label}} that <span class="&__window"><span class="&__list"><b>moves</b><b>bounces</b><b>glides</b><b aria-hidden="true">moves</b></span></span></p>',
    `
& { margin: 0; font-size: calc(32px * var(--scale)); font-weight: 700; line-height: 1.4; color: var(--ink); }
&__window { display: inline-block; height: 1.4em; overflow: hidden; vertical-align: bottom; }
&__list { display: block; animation: ain-words var(--speed) cubic-bezier(0.7, 0, 0.2, 1) infinite; }
& b { display: block; height: 1.4em; color: var(--c); }
@keyframes ain-words { 0%, 25% { transform: none; } 33%, 58% { transform: translateY(-25%); } 66%, 91% { transform: translateY(-50%); } 100% { transform: translateY(-75%); } }`);

  add("counter", "Counting number", "Text", "Counts up to a figure and eases into it.",
    ["counter", "count up", "number", "stat", "statistic", "figure", "metric"], { label: "2048", speed: 2, radius: 0 },
    '<p class="&" data-to="{{label}}">{{label}}</p>',
    `
& { margin: 0; font-size: calc(68px * var(--scale)); font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; color: var(--c); }`,
    `
const target = parseFloat(root.dataset.to.replace(/[^0-9.-]/g, "")) || 0;
const length = parseFloat(getComputedStyle(root).getPropertyValue("--speed")) * 1000 || 2000;
const began = performance.now();
(function frame(now) {
  const t = Math.min(1, Math.max(0, (now - began) / length));
  root.textContent = Math.round(target * (1 - Math.pow(1 - t, 4))).toLocaleString();
  if (t < 1 && root.isConnected) requestAnimationFrame(frame);
})(began);`);

  /* ------------------------------- Inputs ------------------------------- */
  add("toggle", "Squash toggle", "Inputs", "The thumb stretches as it travels.",
    ["toggle", "switch", "on off", "checkbox switch", "setting", "input"], { label: "Notifications", speed: 0.35, radius: 999 },
    '<label class="&"><input type="checkbox" checked><span class="&__track"></span><span>{{label}}</span></label>',
    `
& { display: inline-flex; align-items: center; gap: 14px; font-size: calc(17px * var(--scale)); font-weight: 600; color: var(--ink); cursor: pointer; }
& input { position: absolute; opacity: 0; }
&__track { position: relative; width: calc(66px * var(--scale)); height: calc(36px * var(--scale)); background: color-mix(in srgb, var(--ink) 28%, var(--paper)); border-radius: var(--radius); transition: background var(--speed); }
&__track::after { content: ""; position: absolute; top: 4px; bottom: 4px; left: 4px; right: calc(34px * var(--scale)); background: #fff; border-radius: var(--radius); transition: left var(--speed) cubic-bezier(0.6, 0, 0.2, 1) 0.06s, right var(--speed) cubic-bezier(0.6, 0, 0.2, 1); }
& input:checked + &__track { background: var(--c); }
& input:checked + &__track::after { left: calc(34px * var(--scale)); right: 4px; }
& input:focus-visible + &__track { outline: 3px solid var(--c2); outline-offset: 3px; }`);

  add("check-draw", "Drawn checkbox", "Inputs", "The tick is drawn and the label is struck through.",
    ["checkbox", "check", "todo", "task", "tick", "strike", "input"], { label: "Ship the update", speed: 0.4, radius: 7 },
    '<label class="&"><input type="checkbox"><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5 10 17.5 19 7.5"/></svg><span>{{label}}</span></label>',
    `
& { position: relative; display: inline-flex; align-items: center; gap: 13px; font-size: calc(19px * var(--scale)); font-weight: 600; color: var(--ink); cursor: pointer; }
& input { position: absolute; opacity: 0; }
& svg { width: calc(30px * var(--scale)); fill: none; stroke: var(--on); stroke-width: 3.4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; stroke-dashoffset: 1; border: 2px solid color-mix(in srgb, var(--ink) 55%, transparent); border-radius: var(--radius); transition: stroke-dashoffset var(--speed), background var(--speed), border-color var(--speed); }
& span { background: linear-gradient(currentColor 0 0) 0 55% / 0 2px no-repeat; transition: background-size var(--speed) 0.1s; }
& input:checked + svg { background: var(--c); border-color: var(--c); stroke-dashoffset: 0; }
& input:checked ~ span { background-size: 100% 2px; }
& input:focus-visible + svg { outline: 3px solid var(--c2); outline-offset: 3px; }`);

  add("float-field", "Floating label field", "Inputs", "The label moves out of the way when you type.",
    ["floating label", "field", "text field", "form", "email", "textbox", "input"], { label: "Email address", speed: 0.2, radius: 10 },
    '<label class="&"><input type="text" placeholder=" "><span>{{label}}</span></label>',
    `
& { position: relative; display: block; width: min(100%, calc(280px * var(--scale))); color: var(--ink); }
& input { box-sizing: border-box; width: 100%; padding: 26px 16px 10px; font: inherit; font-size: calc(16px * var(--scale)); color: inherit; background: var(--paper); border: 2px solid color-mix(in srgb, var(--ink) 45%, transparent); border-radius: var(--radius); outline: 0; transition: border-color var(--speed), box-shadow var(--speed); }
& input:focus { border-color: var(--c); box-shadow: 0 0 0 4px color-mix(in srgb, var(--c) 28%, transparent); }
& span { position: absolute; top: 19px; left: 18px; font-size: calc(16px * var(--scale)); line-height: 1.3; transform-origin: 0 0; pointer-events: none; transition: transform var(--speed); }
& input:focus + span, & input:not(:placeholder-shown) + span { transform: translateY(-11px) scale(0.76); }`);

  add("search-expand", "Expanding search", "Inputs", "An icon opens into a full search field.",
    ["search", "expand", "find", "magnifier", "input"], { label: "Search components", speed: 0.45, radius: 999 },
    '<label class="&"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><input type="search" placeholder="{{label}}" aria-label="{{label}}"></label>',
    `
& { display: inline-flex; align-items: center; width: calc(56px * var(--scale)); height: calc(56px * var(--scale)); overflow: hidden; color: var(--on); background: var(--c); border-radius: var(--radius); cursor: pointer; transition: width var(--speed) cubic-bezier(0.6, 0, 0.2, 1); }
& svg { flex: none; width: calc(24px * var(--scale)); margin: 0 calc(16px * var(--scale)); fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; }
& input { flex: 1; min-width: 0; padding: 0 20px 0 0; font: inherit; font-size: calc(16px * var(--scale)); color: inherit; background: none; border: 0; outline: 0; }
& input::placeholder { color: inherit; opacity: 0.8; }
&:hover, &:focus-within { width: min(100%, calc(290px * var(--scale))); }`);

  add("rating", "Star rating", "Inputs", "Stars fill in a quick cascade.",
    ["star", "rating", "review", "rate", "score", "input"], { label: "Rating", speed: 0.3, radius: 0 },
    `
<div class="&" role="radiogroup" aria-label="{{label}}">
  <button type="button" role="radio" aria-checked="false" aria-label="1 star">★</button>
  <button type="button" role="radio" aria-checked="false" aria-label="2 stars">★</button>
  <button type="button" role="radio" aria-checked="true" aria-label="3 stars">★</button>
  <button type="button" role="radio" aria-checked="false" aria-label="4 stars">★</button>
  <button type="button" role="radio" aria-checked="false" aria-label="5 stars">★</button>
</div>`,
    `
& { display: flex; }
& button { padding: 2px; font-size: calc(40px * var(--scale)); line-height: 1; color: color-mix(in srgb, var(--ink) 25%, transparent); background: none; border: 0; cursor: pointer; transition: color var(--speed), transform var(--speed) cubic-bezier(0.2, 2, 0.4, 1); }
& button.is-on { color: var(--c); transform: scale(1.08); }
& button:nth-child(2) { transition-delay: 0.04s; }
& button:nth-child(3) { transition-delay: 0.08s; }
& button:nth-child(4) { transition-delay: 0.12s; }
& button:nth-child(5) { transition-delay: 0.16s; }`,
    `
const stars = [...root.children];
function rate(value) {
  stars.forEach((star, i) => {
    star.classList.toggle("is-on", i < value);
    star.setAttribute("aria-checked", String(i === value - 1));
  });
}
stars.forEach((star, i) => star.addEventListener("click", () => rate(i + 1)));
rate(3);`);

  /* ----------------------------- Navigation ----------------------------- */
  add("slide-tabs", "Sliding tabs", "Navigation", "The selected pill glides between tabs.",
    ["tabs", "tab", "segmented", "pill", "switcher", "navigation", "menu"], { label: "Day", speed: 0.4, radius: 999 },
    '<div class="&" role="group" aria-label="View"><i></i><button type="button" aria-pressed="true">{{label}}</button><button type="button" aria-pressed="false">Week</button><button type="button" aria-pressed="false">Month</button></div>',
    `
& { position: relative; display: inline-flex; padding: 5px; background: color-mix(in srgb, var(--ink) 12%, var(--paper)); border-radius: var(--radius); }
& i { position: absolute; top: 5px; bottom: 5px; left: 0; width: var(--w, 0); background: var(--c); border-radius: var(--radius); transform: translateX(var(--x, 5px)); transition: transform var(--speed) cubic-bezier(0.3, 1.3, 0.4, 1), width var(--speed); }
& button { position: relative; padding: calc(10px * var(--scale)) calc(20px * var(--scale)); font: inherit; font-size: calc(15px * var(--scale)); font-weight: 700; color: var(--ink); background: none; border: 0; border-radius: var(--radius); cursor: pointer; transition: color var(--speed); }
& button[aria-pressed="true"] { color: var(--on); }`,
    `
const tabs = [...root.querySelectorAll("button")];
function select(tab) {
  tabs.forEach((item) => item.setAttribute("aria-pressed", String(item === tab)));
  root.style.setProperty("--x", tab.offsetLeft + "px");
  root.style.setProperty("--w", tab.offsetWidth + "px");
}
tabs.forEach((tab) => tab.addEventListener("click", () => select(tab)));
requestAnimationFrame(() => select(tabs[0]));`);

  add("dock", "Magnifying dock", "Navigation", "Icons swell as the pointer passes over them.",
    ["dock", "mac", "macos", "magnify", "icons", "toolbar", "navigation"], { label: "Apps", speed: 0.15, radius: 14 },
    '<nav class="&" aria-label="{{label}}"><a href="#home" aria-label="Home">⌂</a><a href="#write" aria-label="Write">✎</a><a href="#mail" aria-label="Mail">✉</a><a href="#music" aria-label="Music">♫</a><a href="#stars" aria-label="Stars">★</a></nav>',
    `
& { display: inline-flex; align-items: flex-end; gap: 9px; height: calc(48px * var(--scale)); padding: 10px 12px; background: color-mix(in srgb, var(--c) 18%, var(--paper)); border-radius: calc(var(--radius) + 8px); }
& a { display: grid; place-items: center; width: calc(48px * var(--scale)); height: calc(48px * var(--scale)); font-size: calc(23px * var(--scale)); line-height: 1; color: var(--on); text-decoration: none; background: var(--c); border-radius: var(--radius); transform: scale(var(--m, 1)); transform-origin: 50% 100%; margin: 0 calc((var(--m, 1) - 1) * 22px); transition: transform var(--speed) ease-out, margin var(--speed) ease-out; }`,
    `
const icons = [...root.children];
root.addEventListener("pointermove", (event) => {
  icons.forEach((icon) => {
    const box = icon.getBoundingClientRect();
    const gap = Math.abs(event.clientX - box.left - box.width / 2);
    icon.style.setProperty("--m", 1 + Math.max(0, 1 - gap / 110) * 0.6);
  });
});
root.addEventListener("pointerleave", () => icons.forEach((icon) => icon.style.setProperty("--m", 1)));
root.addEventListener("click", (event) => event.preventDefault());`);

  add("menu-morph", "Menu to close icon", "Navigation", "Three lines fold into a cross.",
    ["hamburger", "burger", "menu icon", "close", "mobile menu", "navigation"], { label: "Menu", speed: 0.4, radius: 14 },
    '<button class="&" type="button" aria-expanded="false" aria-label="{{label}}"><i></i><i></i><i></i></button>',
    `
& { position: relative; width: calc(68px * var(--scale)); height: calc(68px * var(--scale)); background: var(--c); border: 0; border-radius: var(--radius); cursor: pointer; }
& i { position: absolute; top: calc(50% - 2px); left: 25%; width: 50%; height: 4px; background: var(--on); border-radius: 4px; transition: transform var(--speed) cubic-bezier(0.6, 0, 0.2, 1), opacity var(--speed); }
& i:nth-child(1) { transform: translateY(-11px); }
& i:nth-child(3) { transform: translateY(11px); }
&[aria-expanded="true"] i:nth-child(1) { transform: rotate(45deg); }
&[aria-expanded="true"] i:nth-child(2) { transform: scaleX(0); opacity: 0; }
&[aria-expanded="true"] i:nth-child(3) { transform: rotate(-45deg); }`,
    `
root.addEventListener("click", () => {
  root.setAttribute("aria-expanded", String(root.getAttribute("aria-expanded") !== "true"));
});`);

  add("line-menu", "Underline menu", "Navigation", "A line grows under each link from the left.",
    ["underline", "links", "navbar", "nav bar", "header", "navigation", "menu"], { label: "Work", speed: 0.35, radius: 2 },
    '<nav class="&" aria-label="Main"><a href="#work">{{label}}</a><a href="#studio">Studio</a><a href="#contact">Contact</a></nav>',
    `
& { display: flex; gap: calc(28px * var(--scale)); }
& a { padding: 6px 0; font-size: calc(19px * var(--scale)); font-weight: 700; color: var(--ink); text-decoration: none; background: linear-gradient(var(--c) 0 0) 100% 100% / 0 3px no-repeat; transition: background-size var(--speed) cubic-bezier(0.6, 0, 0.2, 1); }
& a:hover, & a:focus-visible { background-position: 0 100%; background-size: 100% 3px; }`,
    `
root.addEventListener("click", (event) => event.preventDefault()); // Remove once the links go somewhere.`);

  add("accordion", "Smooth accordion", "Navigation", "Sections open to their natural height.",
    ["accordion", "faq", "collapse", "expand section", "details", "question"], { label: "Does it work without JavaScript?", speed: 0.35, radius: 12 },
    '<div class="&"><details open><summary>{{label}}</summary><p>Yes. This one is plain HTML and CSS.</p></details><details><summary>Can I restyle it?</summary><p>Change the variables at the top of the CSS.</p></details></div>',
    `
& { width: min(100%, calc(320px * var(--scale))); color: var(--ink); interpolate-size: allow-keywords; }
& details { margin-bottom: 8px; background: var(--paper); border: 1px solid color-mix(in srgb, var(--ink) 18%, transparent); border-radius: var(--radius); }
& summary { display: flex; justify-content: space-between; gap: 12px; padding: 14px 16px; font-size: 16px; font-weight: 700; line-height: 1.4; list-style: none; cursor: pointer; }
& summary::after { content: "+"; font-size: 22px; line-height: 1; color: var(--c); transition: transform var(--speed); }
& details[open] summary::after { transform: rotate(135deg); }
& details::details-content { height: 0; overflow: hidden; transition: height var(--speed) ease, content-visibility var(--speed) allow-discrete; }
& details[open]::details-content { height: auto; }
& p { margin: 0; padding: 0 16px 16px; font-size: 15px; line-height: 1.5; }`);

  /* ------------------------------ Feedback ------------------------------ */
  add("toast", "Toast message", "Feedback", "Slides in, waits with a countdown line, then leaves.",
    ["toast", "notification", "snackbar", "alert", "message", "banner"], { label: "Changes saved", speed: 5, radius: 12 },
    '<div class="&" role="status"><b aria-hidden="true">✓</b><span>{{label}}</span></div>',
    `
& { position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 13px; padding: calc(15px * var(--scale)) calc(24px * var(--scale)) calc(17px * var(--scale)) calc(15px * var(--scale)); font-size: calc(16px * var(--scale)); font-weight: 700; color: var(--ink); background: var(--paper); border: 1px solid color-mix(in srgb, var(--ink) 16%, transparent); border-radius: var(--radius); box-shadow: 0 14px 30px -12px rgb(0 0 0 / 0.35); animation: ain-toast var(--speed) cubic-bezier(0.2, 1, 0.3, 1) infinite; }
& b { display: grid; place-items: center; width: 28px; height: 28px; color: var(--on); background: var(--c); border-radius: 50%; }
&::after { content: ""; position: absolute; inset: auto 0 0; height: 4px; background: var(--c); transform-origin: 0 0; animation: ain-toast-line var(--speed) linear infinite; }
@keyframes ain-toast { 0% { transform: translateY(80px); opacity: 0; } 12%, 88% { transform: none; opacity: 1; } 100% { transform: translateY(-30px); opacity: 0; } }
@keyframes ain-toast-line { 0%, 12% { transform: scaleX(1); } 88%, 100% { transform: scaleX(0); } }`);

  add("bell", "Ringing bell", "Feedback", "Swings, settles, and pops its unread badge.",
    ["bell", "notification bell", "badge", "ring", "unread", "alert", "shake"], { label: "3", speed: 2.6, radius: 999 },
    '<button class="&" type="button" aria-label="{{label}} unread notifications"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6c0 6-2.5 7-2.5 8h17c0-1-2.5-2-2.5-8a6 6 0 0 0-6-6zM10 20a2 2 0 0 0 4 0z"/></svg><b>{{label}}</b></button>',
    `
& { position: relative; width: calc(84px * var(--scale)); height: calc(84px * var(--scale)); padding: 0; background: none; border: 0; cursor: pointer; }
& svg { width: 80%; fill: var(--c); transform-origin: 50% 12%; animation: ain-bell var(--speed) ease-in-out infinite; }
& b { position: absolute; top: 0; right: 0; display: grid; place-items: center; min-width: 28px; height: 28px; font-size: 15px; color: #111; background: var(--c2); border-radius: var(--radius); animation: ain-bell-badge var(--speed) ease-in-out infinite; }
@keyframes ain-bell { 0%, 45%, 100% { transform: rotate(0); } 6% { transform: rotate(20deg); } 14% { transform: rotate(-17deg); } 22% { transform: rotate(12deg); } 30% { transform: rotate(-7deg); } 38% { transform: rotate(3deg); } }
@keyframes ain-bell-badge { 0%, 30%, 100% { transform: scale(1); } 12% { transform: scale(1.3); } }`);

  add("tooltip", "Springy tooltip", "Feedback", "Pops up from the point it describes.",
    ["tooltip", "hint", "popover", "bubble", "help"], { label: "Copied to clipboard", speed: 0.3, radius: 8 },
    '<span class="&"><button type="button" aria-describedby="ain-tip">Hover or focus</button><span id="ain-tip" role="tooltip">{{label}}</span></span>',
    `
& { position: relative; display: inline-block; margin-top: 44px; }
& button { padding: calc(12px * var(--scale)) calc(20px * var(--scale)); font: inherit; font-size: calc(16px * var(--scale)); font-weight: 700; color: var(--ink); background: var(--paper); border: 2px solid var(--c); border-radius: var(--radius); cursor: pointer; }
& [role="tooltip"] { position: absolute; bottom: calc(100% + 12px); left: 50%; padding: 8px 13px; font-size: 14px; font-weight: 600; line-height: 1.4; white-space: nowrap; color: var(--on); background: var(--c); border-radius: var(--radius); opacity: 0; transform: translate(-50%, 8px) scale(0.7); transform-origin: 50% 120%; pointer-events: none; transition: transform var(--speed) cubic-bezier(0.2, 1.8, 0.4, 1), opacity calc(var(--speed) / 2); }
& [role="tooltip"]::after { content: ""; position: absolute; top: 100%; left: calc(50% - 6px); border: 6px solid transparent; border-top-color: var(--c); }
& button:hover + [role="tooltip"], & button:focus-visible + [role="tooltip"] { opacity: 1; transform: translate(-50%, 0) scale(1); }`);

  add("pulse-dot", "Live status pulse", "Feedback", "Rings spread from a status dot.",
    ["pulse", "live", "status", "online", "ping", "radar", "dot"], { label: "All systems running", speed: 2, radius: 999 },
    '<p class="&"><i></i>{{label}}</p>',
    `
& { display: inline-flex; align-items: center; gap: 18px; margin: 0; font-size: calc(18px * var(--scale)); font-weight: 700; line-height: 1.3; color: var(--ink); }
& i { position: relative; flex: none; width: calc(16px * var(--scale)); height: calc(16px * var(--scale)); background: var(--c); border-radius: var(--radius); }
& i::before, & i::after { content: ""; position: absolute; inset: 0; background: var(--c); border-radius: inherit; animation: ain-pulse var(--speed) ease-out infinite; }
& i::after { animation-delay: calc(var(--speed) * -0.5); }
@keyframes ain-pulse { from { transform: scale(1); opacity: 0.6; } to { transform: scale(3.4); opacity: 0; } }`);

  /* ----------------------------- Backgrounds ----------------------------- */
  add("aurora", "Aurora background", "Backgrounds", "Soft colour drifts behind your content.",
    ["aurora", "gradient", "northern lights", "blur", "hero background", "background"], { label: "Your content here", speed: 14, radius: 18 },
    '<section class="&"><i></i><i></i><i></i><p>{{label}}</p></section>',
    `
& { position: relative; overflow: hidden; display: grid; place-items: center; width: 100%; height: calc(220px * var(--scale)); background: var(--paper); border-radius: var(--radius); }
& i { position: absolute; width: 70%; aspect-ratio: 1; background: var(--c); border-radius: 50%; filter: blur(46px); opacity: 0.55; animation: ain-aurora var(--speed) ease-in-out infinite alternate; }
& i:nth-child(1) { top: -60%; left: -10%; }
& i:nth-child(2) { bottom: -70%; right: -10%; background: var(--c2); animation-duration: calc(var(--speed) * 0.7); animation-direction: alternate-reverse; }
& i:nth-child(3) { top: 10%; left: 40%; width: 40%; background: color-mix(in srgb, var(--c), var(--c2)); animation-duration: calc(var(--speed) * 0.85); }
& p { position: relative; margin: 0; padding: 16px; font-size: 21px; font-weight: 700; text-align: center; color: var(--ink); }
@keyframes ain-aurora { from { transform: translate(-12%, -8%) scale(0.9); } to { transform: translate(22%, 18%) scale(1.25); } }`);

  add("grid-drift", "Drifting grid", "Backgrounds", "A perspective floor rolls toward the viewer.",
    ["grid", "retro", "synthwave", "perspective grid", "lines", "floor", "background"], { label: "Moving floor", speed: 2, radius: 18 },
    '<section class="&"><i></i><p>{{label}}</p></section>',
    `
& { position: relative; overflow: hidden; width: 100%; height: calc(220px * var(--scale)); background: linear-gradient(var(--paper) 45%, color-mix(in srgb, var(--c2) 45%, var(--paper))); border-radius: var(--radius); perspective: 200px; }
& i { position: absolute; inset: 45% -60% -60%; background: linear-gradient(var(--c) 2px, transparent 2px) 0 0 / 100% 40px, linear-gradient(90deg, var(--c) 2px, transparent 2px) 50% 0 / 40px 100%; transform: rotateX(62deg); transform-origin: 50% 0; animation: ain-grid var(--speed) linear infinite; }
& p { position: relative; margin: 0; padding-top: 46px; font-size: 23px; font-weight: 800; text-align: center; color: var(--ink); }
@keyframes ain-grid { to { background-position: 0 40px, 50% 0; } }`);

  add("marquee", "Endless marquee", "Backgrounds", "A strip of text loops and pauses on hover.",
    ["marquee", "ticker", "scrolling text", "logos", "loop", "strip", "infinite scroll"], { label: "Free and open source", speed: 14, radius: 0 },
    '<div class="&"><div class="&__track"><span>{{label}} ✦ {{label}} ✦ </span><span aria-hidden="true">{{label}} ✦ {{label}} ✦ </span></div></div>',
    `
& { width: 100%; overflow: hidden; color: var(--on); background: var(--c); border-radius: var(--radius); }
&__track { display: flex; width: max-content; padding: 14px 0; font-size: calc(24px * var(--scale)); font-weight: 800; line-height: 1.3; animation: ain-marquee var(--speed) linear infinite; }
&__track span { white-space: pre; }
&:hover &__track { animation-play-state: paused; }
@keyframes ain-marquee { to { transform: translateX(-50%); } }`);

  /* ----------------------- Marquees, glass and foil ----------------------- */
  add("logo-marquee", "Two-way chip marquee", "Backgrounds", "Two rows of chips run in opposite directions and pause on hover.",
    ["two-way marquee", "chips", "logo marquee", "logo cloud", "logos", "tags", "marquee"], { label: "Design, Motion, Type, Colour, Code, Sound", speed: 22, radius: 999 },
    '<div class="&"><div class="&__row"><span>{{label}}</span></div><div class="&__row"><span>{{label}}</span></div></div>',
    `
& { display: grid; gap: 14px; width: 100%; overflow: hidden; color: var(--ink); mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); }
&__row { display: flex; width: max-content; animation: ain-chips var(--speed) linear infinite; }
&__row:nth-child(2) { animation-direction: reverse; animation-duration: calc(var(--speed) * 1.25); }
&:hover &__row { animation-play-state: paused; }
&__row span { flex: none; margin-right: 14px; padding: calc(10px * var(--scale)) calc(20px * var(--scale)); font-size: calc(18px * var(--scale)); font-weight: 700; line-height: 1.3; background: color-mix(in srgb, var(--c) 14%, var(--paper)); border: 2px solid var(--c); border-radius: var(--radius); }
&__row:nth-child(2) span { background: color-mix(in srgb, var(--c2) 24%, var(--paper)); border-color: var(--c2); }
@keyframes ain-chips { to { transform: translateX(-50%); } }`,
    `
// Turns the comma-separated text into chips, then repeats them so the loop has no seam.
[...root.children].forEach((row) => {
  const words = row.textContent.split(",").map((word) => word.trim()).filter(Boolean);
  const lap = [];
  while (lap.length < 12) lap.push(...words);
  row.replaceChildren(...[...lap, ...lap].map((word, index) => {
    const chip = document.createElement("span");
    chip.textContent = word;
    if (index >= words.length) chip.setAttribute("aria-hidden", "true");
    return chip;
  }));
});`);

  add("tilt-wall", "3D marquee wall", "Backgrounds", "Columns of cards scroll past each other on a tilted plane.",
    ["3d marquee", "marquee wall", "vertical marquee", "columns", "perspective wall", "wall"], { label: "Card wall", speed: 16, radius: 12 },
    '<div class="&" role="img" aria-label="{{label}}"><div class="&__plane">' +
      new Array(5).join('<div class="&__col">' + new Array(9).join("<i></i>") + "</div>") + "</div></div>",
    `
& { display: grid; place-items: center; width: 100%; height: calc(240px * var(--scale)); overflow: hidden; perspective: 700px; mask-image: linear-gradient(transparent, #000 22%, #000 78%, transparent); }
&__plane { display: grid; grid-template-columns: repeat(4, 96px); gap: 14px; height: 420px; transform: rotateX(38deg) rotateZ(-24deg); }
&__col { animation: ain-wall var(--speed) linear infinite; }
&__col:nth-child(even) { animation-direction: reverse; animation-duration: calc(var(--speed) * 1.3); }
& i { display: block; height: 74px; margin-bottom: 14px; background: linear-gradient(var(--ink) 0 0) 12px 48px / 44px 5px no-repeat, linear-gradient(var(--ink) 0 0) 12px 58px / 26px 5px no-repeat, linear-gradient(color-mix(in srgb, var(--c) 40%, var(--paper)) 40px, var(--paper) 0); border: 2px solid color-mix(in srgb, var(--ink) 30%, transparent); border-radius: var(--radius); }
& i:nth-child(4n + 2) { background-image: linear-gradient(var(--ink) 0 0), linear-gradient(var(--ink) 0 0), linear-gradient(var(--c2) 40px, var(--paper) 0); }
& i:nth-child(4n + 3) { background-image: linear-gradient(var(--ink) 0 0), linear-gradient(var(--ink) 0 0), linear-gradient(var(--c) 40px, var(--paper) 0); }
@keyframes ain-wall { to { transform: translateY(-50%); } }`);

  add("film-strip", "Film strip", "Backgrounds", "Frames of a bouncing ball run past like film through a gate.",
    ["film strip", "film", "movie", "frames", "cinema", "reel", "marquee"], { label: "Film strip of a bouncing ball", speed: 12, radius: 6 },
    '<div class="&" role="img" aria-label="{{label}}"><div class="&__film">' + new Array(17).join("<i></i>") + "</div></div>",
    `
& { width: 100%; overflow: hidden; }
&__film { display: flex; width: max-content; padding: 16px 0; background: repeating-linear-gradient(90deg, transparent 0 6px, var(--paper) 6px 16px, transparent 16px 20px) 0 5px / 100% 7px no-repeat, repeating-linear-gradient(90deg, transparent 0 6px, var(--paper) 6px 16px, transparent 16px 20px) 0 calc(100% - 5px) / 100% 7px no-repeat, var(--ink); animation: ain-film var(--speed) linear infinite; }
& i { --y: 0px; position: relative; flex: none; width: calc(112px * var(--scale)); height: calc(84px * var(--scale)); margin-right: 8px; background: color-mix(in srgb, var(--c2) 30%, var(--paper)); border-radius: var(--radius); }
& i::after { content: ""; position: absolute; left: 50%; bottom: calc(8px * var(--scale) + var(--y)); width: calc(26px * var(--scale)); height: calc(26px * var(--scale)); transform: translateX(-50%); background: var(--c); border-radius: 50%; }
& i:nth-child(8n + 2), & i:nth-child(8n) { --y: calc(24px * var(--scale)); }
& i:nth-child(8n + 3), & i:nth-child(8n + 7) { --y: calc(39px * var(--scale)); }
& i:nth-child(8n + 4), & i:nth-child(8n + 6) { --y: calc(45px * var(--scale)); }
& i:nth-child(8n + 5) { --y: calc(47px * var(--scale)); }
& i:nth-child(8n + 1)::after { width: calc(36px * var(--scale)); height: calc(17px * var(--scale)); }
@keyframes ain-film { to { transform: translateX(-50%); } }`);

  add("meteors", "Meteor shower", "Backgrounds", "Streaks of light fall across a dark panel.",
    ["meteor", "meteors", "shooting stars", "stars", "rain", "night sky", "background"], { label: "Look up", speed: 4, radius: 18 },
    '<section class="&">' + new Array(10).join("<i></i>") + "<p>{{label}}</p></section>",
    `
& { position: relative; display: grid; place-items: center; width: 100%; height: calc(220px * var(--scale)); overflow: hidden; background: radial-gradient(120% 120% at 50% 110%, color-mix(in srgb, var(--c) 45%, #0b0e1c), #0b0e1c 70%); border-radius: var(--radius); }
& i { position: absolute; top: -10%; left: calc(var(--n) * 13%); width: 110px; height: 2px; background: linear-gradient(90deg, var(--c2), transparent); border-radius: 2px; opacity: 0; transform: rotate(-52deg); animation: ain-meteor var(--speed) linear calc(var(--n) * var(--speed) * -0.37) infinite; }
& i::before { content: ""; position: absolute; top: -1px; left: 0; width: 4px; height: 4px; background: #fff; border-radius: 50%; }
& i:nth-child(1) { --n: 1; } & i:nth-child(2) { --n: 2; } & i:nth-child(3) { --n: 3; } & i:nth-child(4) { --n: 4; } & i:nth-child(5) { --n: 5; } & i:nth-child(6) { --n: 6; } & i:nth-child(7) { --n: 7; } & i:nth-child(8) { --n: 8; } & i:nth-child(9) { --n: 9; }
& p { position: relative; margin: 0; padding: 16px; font-size: 24px; font-weight: 800; text-align: center; color: #fff; }
@keyframes ain-meteor { 0% { opacity: 0; transform: rotate(-52deg) translateX(40px); } 8% { opacity: 1; } 45%, 100% { opacity: 0; transform: rotate(-52deg) translateX(-420px); } }`);

  add("glass-card", "Frosted glass card", "Cards", "Coloured balls drift behind a pane of frosted glass.",
    ["glass", "glassmorphism", "frosted", "blur card", "translucent", "card"], { label: "Frosted glass", speed: 9, radius: 22 },
    '<article class="&"><i></i><i></i><div class="&__pane"><h3>{{label}}</h3><p>The pane blurs whatever passes behind it.</p></div></article>',
    `
& { position: relative; width: min(100%, calc(300px * var(--scale))); padding: 26px; color: var(--ink); }
& i { position: absolute; width: 118px; height: 118px; background: radial-gradient(circle at 32% 28%, color-mix(in srgb, var(--c) 35%, #fff), var(--c) 65%); border-radius: 50%; animation: ain-glass var(--speed) ease-in-out infinite alternate; }
& i:nth-child(1) { top: 0; left: 0; }
& i:nth-child(2) { right: 0; bottom: 0; width: 92px; height: 92px; background: radial-gradient(circle at 32% 28%, color-mix(in srgb, var(--c2) 35%, #fff), var(--c2) 65%); animation-direction: alternate-reverse; animation-duration: calc(var(--speed) * 0.7); }
&__pane { position: relative; padding: calc(24px * var(--scale)); background: color-mix(in srgb, var(--paper) 62%, transparent); backdrop-filter: blur(14px) saturate(1.5); border: 1px solid color-mix(in srgb, var(--paper) 80%, transparent); border-radius: var(--radius); box-shadow: 0 18px 36px -18px rgb(0 0 0 / 0.5); }
& h3 { margin: 0 0 6px; font-family: inherit; font-size: calc(21px * var(--scale)); line-height: 1.25; color: inherit; }
& p { margin: 0; font-size: 15px; line-height: 1.5; color: inherit; }
@keyframes ain-glass { from { transform: translate(0, 0); } to { transform: translate(34px, 26px) scale(1.12); } }`);

  add("holo-card", "Holographic foil card", "Cards", "Rainbow foil slides across the card as the pointer moves.",
    ["holographic", "hologram", "foil", "rainbow", "iridescent", "trading card", "card"], { label: "Rare find", speed: 7, radius: 18 },
    '<article class="&" tabindex="0"><div class="&__art"></div><h3>{{label}}</h3></article>',
    `
& { position: relative; overflow: hidden; width: calc(190px * var(--scale)); padding: 12px 12px 14px; color: var(--ink); background: var(--paper); border: 2px solid var(--c); border-radius: var(--radius); transform: perspective(700px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transition: transform 0.2s; }
&::after { content: ""; position: absolute; inset: -60%; background: repeating-linear-gradient(115deg, #ff9ed8 0 6%, #ffe28a 12%, #9df5d0 18%, #93c8ff 24%, #c9a4ff 30%, #ff9ed8 36%); mix-blend-mode: color-burn; opacity: 0.42; pointer-events: none; animation: ain-holo var(--speed) ease-in-out infinite alternate; }
&__art { height: calc(120px * var(--scale)); background: radial-gradient(circle at 50% 120%, var(--c) 0 45%, transparent 46%), radial-gradient(circle at 74% 28%, #fff 0 11%, transparent 12%), color-mix(in srgb, var(--c2) 60%, #fff); border-radius: calc(var(--radius) * 0.55); }
& h3 { margin: 10px 4px 0; font-family: inherit; font-size: calc(18px * var(--scale)); line-height: 1.3; color: inherit; }
@keyframes ain-holo { from { transform: translate(-14%, -6%); } to { transform: translate(14%, 6%); } }`,
    `
root.addEventListener("pointermove", (event) => {
  const box = root.getBoundingClientRect();
  root.style.setProperty("--ry", ((event.clientX - box.left) / box.width - 0.5) * 26 + "deg");
  root.style.setProperty("--rx", (0.5 - (event.clientY - box.top) / box.height) * 26 + "deg");
});
root.addEventListener("pointerleave", () => {
  root.style.setProperty("--rx", "0deg");
  root.style.setProperty("--ry", "0deg");
});`);

  add("text-ring", "Spinning text ring", "Text", "Words turn in a circle around a mark.",
    ["text ring", "circular text", "text circle", "spinning text", "round text", "stamp", "badge"], { label: "Made by hand, one frame at a time", speed: 14, radius: 0 },
    '<p class="&" role="img" aria-label="{{label}}"><span class="&__ring">{{label}}</span><b></b></p>',
    `
& { position: relative; display: grid; place-items: center; width: calc(190px * var(--scale)); height: calc(190px * var(--scale)); margin: 0; color: var(--ink); }
&__ring { position: absolute; inset: 0; font-size: calc(17px * var(--scale)); font-weight: 800; line-height: 1; animation: ain-ring-text var(--speed) linear infinite; }
&__ring i { position: absolute; top: 0; left: 50%; height: 50%; margin-left: -0.35em; width: 0.7em; font-style: normal; text-align: center; transform: rotate(var(--turn)); transform-origin: 50% 100%; }
& b { width: 38%; height: 38%; background: var(--c); clip-path: polygon(50% 0, 60% 34%, 96% 22%, 70% 50%, 96% 78%, 60% 66%, 50% 100%, 40% 66%, 4% 78%, 30% 50%, 4% 22%, 40% 34%); }
@keyframes ain-ring-text { to { transform: rotate(1turn); } }`,
    `
const ring = root.querySelector("span");
const letters = [...(ring.textContent + "  ")];
ring.replaceChildren(...letters.map((letter, index) => {
  const box = document.createElement("i");
  box.textContent = letter;
  box.style.setProperty("--turn", index / letters.length + "turn");
  return box;
}));`);

  add("gradient-text", "Flowing gradient text", "Text", "Two colours flow through the letters.",
    ["gradient text", "flowing gradient", "colour text", "headline", "gradient heading", "text"], { label: "Colour in motion", speed: 5, radius: 0 },
    '<p class="&">{{label}}</p>',
    `
& { margin: 0; padding: 0.1em 0; font-size: calc(44px * var(--scale)); font-weight: 800; line-height: 1.15; text-align: center; color: transparent; background: linear-gradient(90deg, var(--c), var(--c2), var(--c), var(--c2), var(--c)) 0 0 / 200% 100%; background-clip: text; -webkit-background-clip: text; animation: ain-flow var(--speed) linear infinite; }
@keyframes ain-flow { from { background-position: 100% 0; } to { background-position: 0 0; } }`);

  add("odometer", "Odometer digits", "Text", "Each digit rolls into place like a mileage counter.",
    ["odometer", "rolling digits", "digits", "number ticker", "slot machine", "mileage"], { label: "24,816", speed: 1.8, radius: 10 },
    '<p class="&" role="img" aria-label="{{label}}">{{label}}</p>',
    `
& { display: flex; gap: 4px; margin: 0; font-size: calc(46px * var(--scale)); font-weight: 800; line-height: 1.2; font-variant-numeric: tabular-nums; color: var(--ink); }
&__slot { height: 1.2em; padding: 0 0.14em; overflow: hidden; color: var(--on); background: var(--c); border-radius: var(--radius); }
&__reel { display: grid; transform: translateY(calc(var(--to) * -1.2em)); animation: ain-odometer var(--speed) cubic-bezier(0.2, 0.9, 0.2, 1) calc(var(--n) * 0.09s) backwards; }
@keyframes ain-odometer { from { transform: translateY(0); } }`,
    `
root.replaceChildren(...[...root.textContent].map((character, index) => {
  const slot = document.createElement("span");
  if (!/[0-9]/.test(character)) { slot.textContent = character; return slot; }
  const reel = document.createElement("span");
  slot.className = "&__slot";
  reel.className = "&__reel";
  // Two full turns before the digit it stops on.
  for (let digit = 0; digit <= 20 + Number(character); digit++) {
    const line = document.createElement("span");
    line.textContent = digit % 10;
    reel.append(line);
  }
  reel.style.setProperty("--to", 20 + Number(character));
  reel.style.setProperty("--n", index);
  slot.append(reel);
  return slot;
}));`);

  add("confetti-button", "Confetti button", "Buttons", "Paper confetti bursts out and falls when you press it.",
    ["confetti", "celebrate", "party", "burst button", "success button", "button"], { label: "Celebrate", speed: 1.3, radius: 14 },
    '<button class="&" type="button">{{label}}</button>',
    `
& { position: relative; padding: calc(15px * var(--scale)) calc(30px * var(--scale)); font-family: inherit; font-size: calc(17px * var(--scale)); font-weight: 800; line-height: 1.2; color: var(--on); background: var(--c); border: 0; border-radius: var(--radius); cursor: pointer; transition: transform 0.15s; }
&:active { transform: scale(0.94); }
&__bit { position: absolute; top: 50%; left: 50%; width: 9px; height: 13px; background: var(--c2); pointer-events: none; animation: ain-confetti var(--speed) cubic-bezier(0.15, 0.7, 0.5, 1) forwards; }
&__bit:nth-child(3n) { background: var(--c); }
&__bit:nth-child(3n + 1) { background: var(--ink); border-radius: 50%; }
@keyframes ain-confetti { 45% { opacity: 1; transform: translate(var(--x), var(--y)) rotate(var(--r)); } 100% { opacity: 0; transform: translate(calc(var(--x) * 1.25), calc(var(--y) + 130px)) rotate(calc(var(--r) * 2)); } }`,
    `
root.addEventListener("click", () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let n = 0; n < 26; n++) {
    const bit = document.createElement("i");
    const angle = Math.PI * (1 + Math.random());
    const reach = 60 + Math.random() * 90;
    bit.className = "&__bit";
    bit.style.setProperty("--x", Math.cos(angle) * reach + "px");
    bit.style.setProperty("--y", Math.sin(angle) * reach + "px");
    bit.style.setProperty("--r", Math.random() * 720 - 360 + "deg");
    bit.addEventListener("animationend", () => bit.remove());
    root.append(bit);
  }
});`);

  add("notify-stack", "Notification stack", "Feedback", "Messages pop in one by one with the newest on top.",
    ["notification", "notifications", "stack", "inbox", "activity feed", "animated list", "feed"], { label: "New follower, Build passed, Comment added", speed: 7, radius: 16 },
    '<ul class="&"><li>{{label}}</li></ul>',
    `
& { display: grid; gap: 10px; width: min(100%, calc(290px * var(--scale))); margin: 0; padding: 0; list-style: none; color: var(--ink); }
& li { display: flex; align-items: center; gap: 12px; padding: calc(12px * var(--scale)) 16px; font-size: calc(16px * var(--scale)); font-weight: 700; line-height: 1.3; background: var(--paper); border: 1px solid color-mix(in srgb, var(--ink) 22%, transparent); border-radius: var(--radius); box-shadow: 0 10px 20px -14px rgb(0 0 0 / 0.5); animation: ain-notify var(--speed) cubic-bezier(0.3, 1.4, 0.5, 1) calc(var(--n, 0) * 0.5s) infinite backwards; }
& li::before { content: ""; flex: none; width: 26px; height: 26px; background: var(--c); border-radius: 9px; }
& li:nth-child(even)::before { background: var(--c2); border-radius: 50%; }
@keyframes ain-notify { 0% { opacity: 0; transform: translateY(-34px) scale(0.86); } 9%, 78% { opacity: 1; transform: none; } 86%, 100% { opacity: 0; transform: scale(0.92); } }`,
    `
const notes = root.textContent.split(",").map((note) => note.trim()).filter(Boolean).slice(0, 5);
root.replaceChildren(...notes.map((note, index) => {
  const item = document.createElement("li");
  item.textContent = note;
  item.style.setProperty("--n", notes.length - 1 - index);
  return item;
}));`);

  if (typeof module !== "undefined" && module.exports) module.exports = list;
  else scope.AIN_REGISTRY = list;
})(typeof window !== "undefined" ? window : globalThis);
