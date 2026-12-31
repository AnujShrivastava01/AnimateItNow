# Security policy

Please report a vulnerability privately through [GitHub security advisories](https://github.com/AnujShrivastava01/AnimateItNow/security/advisories/new), not in a public issue. Include the page, the steps, and what an attacker could do. If that form is not available, open an issue that asks a maintainer to get in touch, without the details.

## What the site does with sensitive input

- **Claude API key (studio).** Held in memory while the page is open. It is sent only to `api.anthropic.com` and never saved. The SDK that handles it is a pinned copy in `vendor/`.
- **GitHub token (contributors and leaderboard).** Optional. It is saved in your browser's local storage and sent only to `api.github.com`. Use a token with no scopes.
- **Generated code.** Code written by Claude is previewed in a sandboxed iframe with no network access and no access to the page around it. Read it before you use it elsewhere.
- **Contact and feedback forms.** They open a prefilled public GitHub issue. The site has no server and stores nothing.
- **Login and sign-up pages.** Interface demos. They send nothing.
