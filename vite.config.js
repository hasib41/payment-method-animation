import { defineConfig } from 'vite'

// One page, no runtime dependencies. index.html at the root is the entry;
// app.css and app.js sit beside it, and everything under public/ (favicon,
// social card) is served from the web root as-is.
//
// `base` is the repo name because this ships to GitHub Pages as a *project*
// site at https://hasib41.github.io/payment-method-animation/. Every built
// asset is emitted with this prefix so it resolves under the sub-path instead
// of the domain root — including the absolute `/favicon.png` in the HTML.
// Deploy is `npm run build` → dist/, published by the Pages workflow in
// .github/workflows/deploy.yml — never the raw source, which the browser
// cannot run un-bundled.
export default defineConfig({
  base: '/payment-method-animation/',
})
