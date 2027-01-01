# AnimateItNow

Describe the motion you want in a sentence. Get a working animated component, scrub through its keyframes, and copy the code.

[Open the site](https://animate-it-now.netlify.app/) · [Add a component](CONTRIBUTING.md#add-a-component) · [Report a problem](https://github.com/AnujShrivastava01/AnimateItNow/issues)

[![Test](https://github.com/AnujShrivastava01/AnimateItNow/actions/workflows/test.yml/badge.svg)](https://github.com/AnujShrivastava01/AnimateItNow/actions/workflows/test.yml)

![The homepage in dark and light mode](images/homepage.jpg)

## What it does

- **Studio.** Type "a slow wave loader in teal" and adjust the result. The built-in engine matches your words to the library, works offline and is free. For anything else, switch to AI: Google Gemini, Groq and OpenRouter have free keys, and Claude works with a paid one.
- **Keyframe timeline.** Pause any component, drag the playhead, or slow it to a tenth of its speed.
- **54 components.** Buttons, loaders, cards, text, inputs, navigation, feedback and backgrounds. They respect reduced motion and need no library.
- **Exports.** HTML, CSS and JavaScript, a React component, a complete page, or a prompt for your coding agent.
- **Dark and light.** The site starts dark. The switch in the navbar changes it and remembers your choice, and a button in the footer stops the background motion.
- **Search.** Press Ctrl K (⌘ K on a Mac) on any page to find a component, template or page.
- **Also here.** Full-page templates, a live editor, a CSS generator and a hover-effect playground.

## Run it locally

```bash
git clone https://github.com/AnujShrivastava01/AnimateItNow.git
cd AnimateItNow
python -m http.server 8000
```

Open <http://localhost:8000>. There is no build step and nothing to install.

Run the tests with `npm test` (Node 22 or later).

## How it fits together

| File | Job |
| --- | --- |
| [`registry/components.js`](registry/components.js) | Every component. The library, studio, homepage and tests read this file. |
| [`engine.js`](engine.js) | Turns a prompt into a component, and a component into code. |
| [`stage.js`](stage.js) | Live previews, the timeline and the sandbox for generated code. |
| [`ai.js`](ai.js) | Component generation with Gemini, Groq and OpenRouter, and the list of AI services. |
| [`claude.js`](claude.js) | Component generation with Claude. |
| [`tokens.css`](tokens.css), [`designs.css`](designs.css) | The site's look: dark and light palettes as CSS variables, then the navigation, buttons and panels. |
| [`site.js`](site.js), [`search.js`](search.js) | The navbar, footer, light and dark switch and search on every page. |
| [`index.html`](index.html), [`home.js`](home.js), [`home.css`](home.css) | The homepage. |
| [`community.js`](community.js), [`netlify/functions/community.mjs`](netlify/functions/community.mjs) | Contributors and leaderboard. The function reads GitHub with a token that stays on the server. |
| [`tests/`](tests) | Component rules, colour contrast, exports, the AI clients and links. |

## Your API key

The AI option sends your key from your browser straight to the service it belongs to. It is held in memory and forgotten when you close the page. Generated code runs in a sandboxed frame with no network access. [SECURITY.md](SECURITY.md) has the details.

## Contributor data

The contributors and leaderboard pages show `data/community.json`, which `npm run update-data` writes. On Netlify they then ask a small function for newer numbers, which are shared by all visitors for about five minutes. GitHub allows too few requests for that without a token, so the site owner adds `GITHUB_TOKEN` under Project configuration, Environment variables: a fine-grained token with read-only access to public repositories. It never reaches a browser.

## Contributing

A new component is one entry in one file, and `npm test` tells you what to fix. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

More than 180 people have contributed so far, many through GirlScript Summer of Code 2025. [See them all](https://github.com/AnujShrivastava01/AnimateItNow/graphs/contributors).

## License

[MIT](LICENSE)
