# Vendored code

`anthropic-sdk.js` is `@anthropic-ai/sdk` 1.25.0, bundled for browsers. It is kept here, not loaded from a CDN, so that no third party can change the code that handles a visitor's API key. Its licence is in `anthropic-sdk.LICENSE`.

To rebuild it, create `entry.js` in an empty folder:

```js
export { default as Anthropic } from "@anthropic-ai/sdk";
```

Then run this there, copy the result here, and run `npm test`:

```bash
npm install @anthropic-ai/sdk@1.25.0 esbuild
npx esbuild entry.js --bundle --minify --format=esm --platform=browser --target=es2022 --legal-comments=eof --outfile=anthropic-sdk.js
```
