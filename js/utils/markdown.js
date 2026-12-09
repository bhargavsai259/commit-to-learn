// Markdown rendering. The libraries load only when a note is first shown,
// so the home page stays fast. Mermaid (the heaviest) loads only if a note uses it.

const CDN = {
  marked: "https://cdn.jsdelivr.net/npm/marked@12.0.2/+esm",
  purify: "https://cdn.jsdelivr.net/npm/dompurify@3.1.6/+esm",
  hljs: "https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.9.0/es/highlight.min.js",
  hljsCss: "https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11.9.0/styles/github-dark.min.css",
  mermaid: "https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.esm.min.mjs",
};

let libsPromise;
let mermaidPromise;

function loadLibs() {
  if (!libsPromise) {
    if (!document.querySelector(`link[href="${CDN.hljsCss}"]`)) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = CDN.hljsCss;
      document.head.appendChild(link);
    }
    libsPromise = Promise.all([import(CDN.marked), import(CDN.purify), import(CDN.hljs)])
      .then(([m, p, h]) => ({ marked: m.marked, DOMPurify: p.default, hljs: h.default }))
      .catch((err) => {
        libsPromise = undefined; // allow a retry next time
        throw err;
      });
  }
  return libsPromise;
}

/** Start downloading the libraries early (e.g. when hovering a row). */
export function preloadMarkdown() {
  loadLibs().catch(() => {});
}

function addCodeHeader(pre, code) {
  const lang = [...code.classList].find((c) => c.startsWith("language-"))?.slice(9) || "code";
  const wrap = document.createElement("div");
  wrap.className = "code-block";
  const head = document.createElement("div");
  head.className = "code-block__head";
  const label = document.createElement("span");
  label.textContent = lang;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "code-block__copy";
  btn.textContent = "Copy";
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      btn.textContent = "Copied";
    } catch {
      btn.textContent = "Press Ctrl+C";
    }
    setTimeout(() => (btn.textContent = "Copy"), 1500);
  });
  head.append(label, btn);
  pre.replaceWith(wrap);
  wrap.append(head, pre);
}

/** Render markdown text into an element: cleaned, highlighted, with diagrams. */
export async function renderMarkdown(el, md) {
  const { marked, DOMPurify, hljs } = await loadLibs();
  const html = marked.parse(md || "", { gfm: true });
  el.innerHTML = DOMPurify.sanitize(html);

  // External links open in a new tab.
  el.querySelectorAll("a[href^='http']").forEach((a) => {
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });

  const mermaidNodes = [];
  el.querySelectorAll("pre > code").forEach((code) => {
    const pre = code.parentElement;
    if (code.classList.contains("language-mermaid")) {
      const div = document.createElement("div");
      div.className = "mermaid";
      div.textContent = code.textContent;
      pre.replaceWith(div);
      mermaidNodes.push(div);
      return;
    }
    hljs.highlightElement(code);
    addCodeHeader(pre, code);
  });

  if (mermaidNodes.length) {
    try {
      mermaidPromise ??= import(CDN.mermaid).then((m) => {
        m.default.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral" });
        return m.default;
      });
      const mermaid = await mermaidPromise;
      await mermaid.run({ nodes: mermaidNodes });
    } catch (err) {
      console.warn("Diagram failed to render", err);
    }
  }
}
