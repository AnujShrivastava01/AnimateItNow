# Contributing to AnimateItNow

New components, bug fixes, accessibility improvements and docs are all welcome. If this is your first pull request, adding a component is a good place to start: it is one entry in one file.

## Set up

```bash
git clone https://github.com/YOUR_USERNAME/AnimateItNow.git
cd AnimateItNow
git checkout -b my-change
python -m http.server 8000
```

Open <http://localhost:8000>. There is no build step and nothing to install. The tests need Node 22 or later.

## Add a component

Add one `add(...)` entry to [`registry/components.js`](registry/components.js):

```js
add("pulse-dot", "Pulse dot", "Feedback", "A dot that breathes slowly.",
  ["pulse", "dot", "breathe"],                      // words people might type in the prompt box
  { label: "Online", speed: 1.6, radius: 999 },     // defaults for the studio controls
  '<span class="&" role="status" aria-label="{{label}}"></span>',
  `
& { width: calc(16px * var(--scale)); aspect-ratio: 1; background: var(--c); border-radius: var(--radius); animation: ain-pulse-dot var(--speed) ease-in-out infinite; }
@keyframes ain-pulse-dot { 50% { transform: scale(1.4); } }`);
```

The library, the studio and the prompt box pick it up from there.

- `&` is the component's own class. Start every selector with it.
- Start keyframe names with `ain-`.
- Use the variables, not fixed values: `--c` main colour, `--on` text on it, `--c2` second colour, `--ink` text, `--paper` surface, `--speed`, `--radius`, `--scale`.
- Use CSS first. If you need JavaScript, pass it as the last argument. It receives `root` and must stay inside it.
- Make it work with a keyboard. Reduced motion is handled for you.

Run `npm test`. It checks all of this and names what to fix.

## Change the site

Pages take their colours, type and shapes from the tokens in [`designs.css`](designs.css). Check your change in at least two designs, light and dark, and at phone width. The tests check the contrast of every palette.

## Open a pull request

Push your branch to your fork and open a pull request against `main`. Say what changed and why, and add a screenshot or short recording if it is visible. Keep each pull request to one change.

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems as described in [SECURITY.md](SECURITY.md).
