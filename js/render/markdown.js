// Turns a README into safe HTML for the record page.
// The libraries load only when a record is opened; Mermaid only if the note has a diagram.

import { slugify } from "../ui/dom.js";

// marked, DOMPurify and highlight.js are served from this site (vendor/markdown/), so notes open even
// when a CDN is slow or blocked. Mermaid is about 3 MB, so it stays on the CDN and loads only for diagrams.
const CDN = {
  marked: new URL("../../vendor/markdown/marked.min.js", import.meta.url).href,
  purify: new URL("../../vendor/markdown/purify.min.js", import.meta.url).href,
  hljs: new URL("../../vendor/markdown/highlight.min.js", import.meta.url).href,
  mermaid: "https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.esm.min.mjs",
};

let libsPromise;
let mermaidPromise;

function loadLibs() {
  libsPromise ??= Promise.all([import(CDN.marked), import(CDN.purify), import(CDN.hljs)])
    .then(([m, p, h]) => ({ marked: m.marked, DOMPurify: p.default, hljs: h.default }))
    .catch((err) => {
      libsPromise = undefined; // allow a retry next time
      throw err;
    });
  return libsPromise;
}

export function loadMermaid() {
  mermaidPromise ??= import(CDN.mermaid).then((m) => m.default);
  return mermaidPromise;
}

let mermaidId = 0;
/** Draw one Mermaid diagram into `box`. */
export async function drawMermaid(box, source) {
  try {
    const mermaid = await loadMermaid();
    const dark = document.documentElement.dataset.theme !== "light";
    mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: dark ? "dark" : "neutral" });
    const { svg } = await mermaid.render(`mmd-${++mermaidId}`, source);
    box.innerHTML = svg;
  } catch (err) {
    box.innerHTML = "";
    const e = document.createElement("div");
    e.className = "mermaid-error";
    e.textContent = `Diagram error: ${String(err?.message || err).split("\n")[0]}`;
    box.append(e);
    document.getElementById(`dmmd-${mermaidId}`)?.remove(); // mermaid leaves an error node behind
  }
}

const CALLOUTS = {
  note: { title: "Note", icon: "info-circle" },
  tip: { title: "Tip", icon: "bulb" },
  important: { title: "Important", icon: "message-report" },
  warning: { title: "Warning", icon: "alert-triangle" },
  caution: { title: "Caution", icon: "alert-octagon" },
};

/** GitHub alerts: a blockquote whose first line is [!NOTE], [!TIP], [!IMPORTANT], [!WARNING] or [!CAUTION]. */
export function upgradeCallouts(root) {
  root.querySelectorAll("blockquote").forEach((bq) => {
    const first = bq.firstElementChild;
    if (!first || first.tagName !== "P") return;
    const m = first.innerHTML.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br\s*\/?>)?\s*/i);
    if (!m) return;
    const type = m[1].toLowerCase();
    first.innerHTML = first.innerHTML.slice(m[0].length);
    if (!first.textContent.trim() && !first.querySelector("img")) first.remove();
    const div = document.createElement("div");
    div.className = `callout callout--${type}`;
    div.innerHTML = `<div class="callout__title"><i class="ti ti-${CALLOUTS[type].icon}" aria-hidden="true"></i>${CALLOUTS[type].title}</div>`;
    div.append(...bq.childNodes);
    bq.replaceWith(div);
  });
}

function addCodeHeader(pre, code, lang) {
  const wrap = document.createElement("div");
  wrap.className = "code-block";
  const head = document.createElement("div");
  head.className = "code-block__head";
  const label = document.createElement("span");
  label.textContent = lang || "code";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "code-block__copy";
  btn.innerHTML = '<i class="ti ti-copy" aria-hidden="true"></i><span>Copy</span>';
  btn.addEventListener("click", async () => {
    const span = btn.querySelector("span");
    try {
      await navigator.clipboard.writeText(code.textContent);
      span.textContent = "Copied";
    } catch {
      span.textContent = "Press Ctrl+C";
    }
    setTimeout(() => (span.textContent = "Copy"), 1500);
  });
  head.append(label, btn);
  pre.replaceWith(wrap);
  wrap.append(head, pre);
}

export async function renderMarkdown(el, md) {
  const { marked, DOMPurify, hljs } = await loadLibs();
  const html = marked.parse(md || "", { gfm: true });
  el.innerHTML = DOMPurify.sanitize(html);

  upgradeCallouts(el);

  // Give headings an id ("h-" + slug) so search results and links can jump to them.
  const seen = new Set();
  el.querySelectorAll("h1, h2, h3, h4").forEach((h) => {
    let id = slugify(h.textContent);
    if (!id) return;
    for (let n = 2; seen.has(id); n++) id = `${slugify(h.textContent)}-${n}`;
    seen.add(id);
    h.id = `h-${id}`;
  });

  el.querySelectorAll("a[href^='http']").forEach((a) => {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });
  el.querySelectorAll("table").forEach((t) => {
    const wrap = document.createElement("div");
    wrap.className = "table-wrap";
    t.replaceWith(wrap);
    wrap.append(t);
  });

  const diagrams = [];
  el.querySelectorAll("pre > code").forEach((code) => {
    const pre = code.parentElement;
    const lang = [...code.classList].find((c) => c.startsWith("language-"))?.slice(9) || "";
    if (lang === "mermaid") {
      const box = document.createElement("div");
      box.className = "mermaid-box";
      pre.replaceWith(box);
      diagrams.push([box, code.textContent]);
      return;
    }
    if (lang && hljs.getLanguage(lang)) hljs.highlightElement(code);
    addCodeHeader(pre, code, lang);
  });
  for (const [box, src] of diagrams) await drawMermaid(box, src);
}
