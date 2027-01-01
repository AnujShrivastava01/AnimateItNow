# Security policy

Please report a vulnerability privately through [GitHub security advisories](https://github.com/AnujShrivastava01/AnimateItNow/security/advisories/new), not in a public issue. Include the page, the steps, and what an attacker could do. If that form is not available, open an issue that asks a maintainer to get in touch, without the details.

## What the site does with sensitive input

- **AI keys (studio).** Held in memory while the page is open and never saved. Each key is sent only to the service it belongs to: `generativelanguage.googleapis.com`, `api.groq.com`, `openrouter.ai` or `api.anthropic.com`. The Claude SDK is a pinned copy in `vendor/`.
- **GitHub token (owner only).** The contributors pages read `/api/community`, a Netlify function. Its optional `GITHUB_TOKEN` is set in Netlify, used on the server, and never sent to a browser or written to the repository. Visitors are never asked for one.
- **Generated code.** Code written by an AI service is previewed in a sandboxed iframe with no network access and no access to the page around it. Read it before you use it elsewhere.
- **Contact and feedback forms.** They open a prefilled public GitHub issue. The site has no server and stores nothing.
- **Login and sign-up pages.** Interface demos. They send nothing.
