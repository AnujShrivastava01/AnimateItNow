<div align="center">

<img src="images/logo.png" alt="" width="76" height="76">

# AnimateItNow

**Describe the motion. Copy the code.**

An open-source studio and library of animated web components.<br>
Write a sentence, adjust the result, and take it as HTML, CSS or React.

[![Test](https://github.com/AnujShrivastava01/AnimateItNow/actions/workflows/test.yml/badge.svg)](https://github.com/AnujShrivastava01/AnimateItNow/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-4f46e5)](LICENSE)
[![Contributors](https://img.shields.io/github/contributors/AnujShrivastava01/AnimateItNow?color=4f46e5)](https://github.com/AnujShrivastava01/AnimateItNow/graphs/contributors)
[![Stars](https://img.shields.io/github/stars/AnujShrivastava01/AnimateItNow?color=4f46e5)](https://github.com/AnujShrivastava01/AnimateItNow/stargazers)
[![GSSoC 2025](https://img.shields.io/badge/GSSoC-2025-f97316)](#girlscript-summer-of-code-2025)

[**Open the site**](https://animate-it-now.netlify.app/) &nbsp;|&nbsp;
[Studio](https://animate-it-now.netlify.app/pages/studio.html) &nbsp;|&nbsp;
[Components](https://animate-it-now.netlify.app/pages/components.html) &nbsp;|&nbsp;
[Docs](https://animate-it-now.netlify.app/pages/documentation.html) &nbsp;|&nbsp;
[Contribute](docs/CONTRIBUTING.md)

<a href="https://animate-it-now.netlify.app/"><img src="images/demo.gif" alt="A tour of the site: the homepage, a wave loader built from a typed sentence in the studio, the component library, and the switch to light mode" width="100%"></a>

</div>

## What you get

<table>
<tr>
<td width="50%" valign="top">

### Prompt to component

Type "slow wave loader in teal". The built-in engine matches your words to the library. It is free and runs in your browser.

</td>
<td width="50%" valign="top">

### AI for everything else

Use your own key for Google Gemini, Groq, OpenRouter or Claude. The first three offer free keys.

</td>
</tr>
<tr>
<td valign="top">

### Keyframe timeline

Pause a component, drag the playhead, or slow it to a tenth of its speed.

</td>
<td valign="top">

### 54 components

Buttons, loaders, cards, text, inputs, navigation, feedback and backgrounds. They need no package and respect reduced motion.

</td>
</tr>
<tr>
<td valign="top">

### Code you can keep

Copy HTML, CSS and JavaScript, a React component, a full page, or a prompt for your coding agent.

</td>
<td valign="top">

### More tools

Full-page templates, a live editor, a CSS generator and a hover-effect playground. Press <kbd>Ctrl</kbd> <kbd>K</kbd> to search them all.

</td>
</tr>
</table>

## Quick start

```bash
git clone https://github.com/AnujShrivastava01/AnimateItNow.git
cd AnimateItNow
python -m http.server 8000
```

Open <http://localhost:8000>. There is no build step and nothing to install. `npm test` runs the checks and needs Node 22 or later.

## Project structure

```text
AnimateItNow/
├── index.html      Homepage
├── pages/          Every other page
├── css/            Styles. tokens.css holds the colours and type
├── js/             Scripts. engine.js turns a prompt into a component
├── registry/       All components, in one file
├── templates/      Full-page templates
├── netlify/        Server function for the contributor pages
├── data/           Saved contributor numbers
├── tests/          Component, contrast, export and link checks
└── docs/           Contributing, learning guide, conduct and security
```

[docs/LEARN.md](docs/LEARN.md) explains how a sentence becomes a component.

<details>
<summary><b>How API keys are handled</b></summary>
<br>

Your key goes from your browser straight to the service it belongs to. The site keeps it in memory only and forgets it when you close the page. Generated code runs in a sandboxed frame with no network access. See [docs/SECURITY.md](docs/SECURITY.md).

</details>

<details>
<summary><b>Hosting your own copy</b></summary>
<br>

Any static host works. On Netlify, the contributors and leaderboard pages also refresh about every five minutes through a small function. For that, add a `GITHUB_TOKEN` environment variable: a fine-grained token with read-only access to public repositories. It stays on the server. Without it, the pages show the numbers saved by `npm run update-data`.

</details>

## Contributing

A new component is one entry in one file, and `npm test` tells you what to fix.

1. Read the [contributing guide](docs/CONTRIBUTING.md).
2. Pick an [open issue](https://github.com/AnujShrivastava01/AnimateItNow/issues), or open one with your idea.
3. Send a pull request.

Everyone here follows the [code of conduct](docs/CODE_OF_CONDUCT.md).

## GirlScript Summer of Code 2025

<div align="center">
<img src="images/gssoc.jpg" alt="GirlScript Summer of Code" width="620">
</div>
<br>

AnimateItNow was part of GSSoC 2025, one of India's largest three-month open-source programs. Contributors could:

- learn from experienced mentors
- work with developers around the world
- earn certificates and swag
- get recognition for their work
- build a portfolio of real projects

The [GSSoC 2025 Leaderboard](https://animate-it-now.netlify.app/pages/leaderboard.html) shows who contributed and what they built.

### Project admin

<a href="https://github.com/AnujShrivastava01"><img src="images/pa.png" alt="Anuj Shrivastava, GirlScript Summer of Code 2025 project admin" width="380"></a>

**Anuj Shrivastava** &nbsp; [GitHub](https://github.com/AnujShrivastava01) &nbsp;|&nbsp; [LinkedIn](https://www.linkedin.com/in/anujshrivastava1/)

## Contributors

Thank you to everyone who has built this.

<a href="https://github.com/AnujShrivastava01/AnimateItNow/graphs/contributors"><img src="https://contrib.rocks/image?repo=AnujShrivastava01/AnimateItNow&max=200&columns=16" alt="Everyone who has contributed to AnimateItNow"></a>

See their work on the [contributors page](https://animate-it-now.netlify.app/pages/contributors.html).

## Star history

<a href="https://star-history.com/#AnujShrivastava01/AnimateItNow&Date">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=AnujShrivastava01/AnimateItNow&type=Date&theme=dark">
<img src="https://api.star-history.com/svg?repos=AnujShrivastava01/AnimateItNow&type=Date" alt="Chart of GitHub stars over time" width="620">
</picture>
</a>

## License

[MIT](LICENSE). Free for personal and commercial projects.
