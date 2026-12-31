# AnimateItNow

Describe the motion you want in a sentence. Get a working animated component, scrub through its keyframes, and copy the code.

[Open the site](https://animate-it-now.netlify.app/) · [Add a component](CONTRIBUTING.md#add-a-component) · [Report a problem](https://github.com/AnujShrivastava01/AnimateItNow/issues)

[![Test](https://github.com/AnujShrivastava01/AnimateItNow/actions/workflows/test.yml/badge.svg)](https://github.com/AnujShrivastava01/AnimateItNow/actions/workflows/test.yml)

![The homepage in its six designs](images/designs.jpg)

## What it does

- **Studio.** Type "a slow wave loader in teal" and adjust the result. The built-in engine matches your words to the library, works offline and is free. You can switch to Claude, with your own API key, to have something new written from scratch.
- **Keyframe timeline.** Pause any component, drag the playhead, or slow it to a tenth of its speed.
- **43 components.** Buttons, loaders, cards, text, inputs, navigation, feedback and backgrounds. They respect reduced motion and need no library.
- **Exports.** HTML, CSS and JavaScript, a React component, a complete page, or a prompt for your coding agent.
- **Six site designs, light and dark.** One set of markup, themed with CSS variables. Pick one in the navbar or add `?design=riso` to a URL.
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
| [`claude.js`](claude.js) | Component generation with Claude. |
| [`designs.css`](designs.css) | The six designs as CSS variables. |
| [`site.js`](site.js) | The navbar, footer, and design and theme switchers on every page. |
| [`tests/`](tests) | Component rules, colour contrast, exports, the Claude client and links. |

## Your API key

The Claude option sends your key from your browser straight to Anthropic. It is held in memory and forgotten when you close the page. Generated code runs in a sandboxed frame with no network access. [SECURITY.md](SECURITY.md) has the details.

## Contributing

A new component is one entry in one file, and `npm test` tells you what to fix. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

More than 180 people have contributed so far, many through GirlScript Summer of Code 2025. [See them all](https://github.com/AnujShrivastava01/AnimateItNow/graphs/contributors).

## License

[MIT](LICENSE)
