# vendor/markdown

Libraries the record page uses to turn a README into HTML. They're kept here (not loaded from a CDN)
so notes still open when jsDelivr is slow or blocked.

| File | Library | Version | Licence |
|---|---|---|---|
| `marked.min.js` | marked | 12.0.2 | MIT |
| `purify.min.js` | DOMPurify | 3.1.6 | Apache-2.0 or MPL-2.0 |
| `highlight.min.js` | highlight.js (common languages, ES module build) | 11.9.0 | BSD-3-Clause |

To update one, download the new version from npm and replace the file
(marked: `lib/marked.esm.js`; DOMPurify: `dist/purify.es.mjs`; highlight.js: `@highlightjs/cdn-assets/es/highlight.min.js`).
Mermaid is still loaded from jsDelivr, and only when a note has a diagram, because it is about 3 MB.
