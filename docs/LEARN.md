# Learn how AnimateItNow works

A short tour for new contributors. To send a change, read [CONTRIBUTING.md](CONTRIBUTING.md) next.

## Folders

```
AnimateItNow/
├── index.html      The homepage
├── pages/          Every other page
├── css/            Styles. tokens.css has the colours and type
├── js/             Scripts. engine.js turns a prompt into a component
├── registry/       Every component, in one file
├── templates/      Full-page templates
├── data/           Saved contributor numbers
├── netlify/        The server function behind the contributor pages
├── tests/          Run them with npm test
└── docs/           This guide, contributing, conduct and security
```

## From a sentence to a component

1. You type "a slow wave loader in teal" in the studio.
2. `interpret()` in [`js/engine.js`](../js/engine.js) scores every entry in [`registry/components.js`](../registry/components.js) by the words in your sentence, and picks up colours, speed, size and quoted text on the way.
3. `build()` puts those values into the component's HTML and CSS.
4. [`js/stage.js`](../js/stage.js) shows the result inside a shadow root, so its styles cannot leak into the page, and draws the keyframe timeline.
5. The export buttons turn the same result into HTML and CSS, a React component, a full page or a prompt for a coding agent.

## Good animation habits

- Animate `transform` and `opacity`. They do not make the browser lay the page out again.
- Use motion to show a change or answer an action. Motion that never stops needs a reason.
- Respect `prefers-reduced-motion`. The engine does this for every component.
- Keep the keyboard working, and keep focus visible.

## First changes to try

- Add a component. It is one entry in one file.
- Add search words to a component that the prompt box misses.
- Improve one of the demos in [`templates/`](../templates).

## Read more

- [Using CSS animations](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_animations/Using_CSS_animations) on MDN
- [Animations guide](https://web.dev/articles/animations-guide) on web.dev
