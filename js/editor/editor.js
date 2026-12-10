// Rich text editor (TipTap) that reads and writes markdown, so every record stays a plain README.md.
// The editor bundle (vendor/tiptap.bundle.js) loads only when you open the editor.

import { esc, icon, normalizeUrl } from "../ui/dom.js";
import { promptDialog, codeDialog } from "../ui/dialogs.js";
import { drawMermaid } from "../render/markdown.js";
import { HELP_TABS, SAMPLE_NOTE } from "./help-content.js";

let bundlePromise;
const loadBundle = () => (bundlePromise ??= import("../../vendor/tiptap.bundle.js"));
export const preloadEditor = () => loadBundle().catch(() => {});

export const LANGUAGES = [
  { id: "", name: "Plain text" },
  { id: "sql", name: "SQL" },
  { id: "java", name: "Java" },
  { id: "javascript", name: "JavaScript" },
  { id: "typescript", name: "TypeScript" },
  { id: "python", name: "Python" },
  { id: "cpp", name: "C++" },
  { id: "c", name: "C" },
  { id: "csharp", name: "C#" },
  { id: "go", name: "Go" },
  { id: "kotlin", name: "Kotlin" },
  { id: "rust", name: "Rust" },
  { id: "json", name: "JSON" },
  { id: "yaml", name: "YAML" },
  { id: "bash", name: "Bash / shell" },
  { id: "xml", name: "HTML / XML" },
  { id: "css", name: "CSS" },
  { id: "markdown", name: "Markdown" },
  { id: "mermaid", name: "Mermaid diagram" },
];

const CALLOUT_TYPES = [
  { id: "note", name: "Note", icon: "info-circle" },
  { id: "tip", name: "Tip", icon: "bulb" },
  { id: "important", name: "Important", icon: "message-report" },
  { id: "warning", name: "Warning", icon: "alert-triangle" },
  { id: "caution", name: "Caution", icon: "alert-octagon" },
];

const SAMPLE_DIAGRAM = "flowchart LR\n  A[Request] --> B{Cache hit?}\n  B -- yes --> C[Return cached]\n  B -- no --> D[Query DB] --> C";

const HELP_SEEN_KEY = "ctl_editor_help_seen";

// ---------- custom nodes ----------

function makeExtensions(T) {
  const { Node, Extension, mergeAttributes } = T;

  /** GitHub-style callout. Saved as "> [!NOTE]" so it renders the same on github.com. */
  const Callout = Node.create({
    name: "callout",
    group: "block",
    content: "block+",
    defining: true,
    addAttributes() {
      return {
        type: {
          default: "note",
          parseHTML: (el) => el.getAttribute("data-callout") || "note",
          renderHTML: (attrs) => ({ "data-callout": attrs.type }),
        },
      };
    },
    parseHTML() {
      return [{ tag: "div[data-callout]" }];
    },
    renderHTML({ node, HTMLAttributes }) {
      return ["div", mergeAttributes(HTMLAttributes, { class: `callout callout--${node.attrs.type}` }), 0];
    },
    addNodeView() {
      return ({ node, editor, getPos }) => {
        const dom = document.createElement("div");
        dom.className = `callout callout--${node.attrs.type}`;
        const head = document.createElement("div");
        head.className = "callout__title rte-callout-head";
        head.contentEditable = "false";
        const sel = document.createElement("select");
        sel.className = "rte-callout-type";
        sel.setAttribute("aria-label", "Callout type");
        sel.innerHTML = CALLOUT_TYPES.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
        sel.value = node.attrs.type;
        const ic = document.createElement("i");
        ic.className = `ti ti-${CALLOUT_TYPES.find((c) => c.id === node.attrs.type)?.icon || "info-circle"}`;
        head.append(ic, sel);
        const content = document.createElement("div");
        dom.append(head, content);
        sel.addEventListener("change", () => {
          if (typeof getPos !== "function") return;
          editor.chain().command(({ tr }) => {
            tr.setNodeMarkup(getPos(), undefined, { ...node.attrs, type: sel.value });
            return true;
          }).focus().run();
        });
        return {
          dom,
          contentDOM: content,
          update(updated) {
            if (updated.type !== node.type) return false;
            node = updated;
            dom.className = `callout callout--${node.attrs.type}`;
            sel.value = node.attrs.type;
            ic.className = `ti ti-${CALLOUT_TYPES.find((c) => c.id === node.attrs.type)?.icon || "info-circle"}`;
            return true;
          },
          stopEvent: (e) => head.contains(e.target),
          ignoreMutation: (m) => m.type !== "selection" && head.contains(m.target),
        };
      };
    },
    addCommands() {
      return {
        toggleCallout:
          (type = "note") =>
          ({ editor, commands }) =>
            editor.isActive("callout") ? commands.lift("callout") : commands.wrapIn("callout", { type }),
      };
    },
    addStorage() {
      return {
        markdown: {
          serialize(state, node) {
            state.write(`> [!${node.attrs.type.toUpperCase()}]`);
            state.ensureNewLine();
            state.wrapBlock("> ", null, node, () => state.renderContent(node));
          },
          parse: {
            updateDOM(element) {
              element.querySelectorAll("blockquote").forEach((bq) => {
                const first = bq.firstElementChild;
                if (!first || first.tagName !== "P") return;
                const m = first.innerHTML.match(/^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(?:<br\s*\/?>)?\s*/i);
                if (!m) return;
                first.innerHTML = first.innerHTML.slice(m[0].length);
                if (!first.textContent.trim() && !first.querySelector("img")) first.remove();
                const div = document.createElement("div");
                div.setAttribute("data-callout", m[1].toLowerCase());
                div.append(...bq.childNodes);
                if (!div.children.length) div.innerHTML = "<p></p>";
                bq.replaceWith(div);
              });
            },
          },
        },
      };
    },
  });

  /** Code block with a language picker, a copy button and a live diagram preview for Mermaid. */
  const CodeBlock = T.CodeBlockLowlight.extend({
    addNodeView() {
      return ({ node, editor, getPos }) => {
        const dom = document.createElement("div");
        dom.className = "code-block rte-code";
        const head = document.createElement("div");
        head.className = "code-block__head";
        head.contentEditable = "false";
        const sel = document.createElement("select");
        sel.className = "rte-lang";
        sel.setAttribute("aria-label", "Code language");
        const known = new Set(LANGUAGES.map((l) => l.id));
        const fillOptions = (lang) => {
          sel.innerHTML =
            LANGUAGES.map((l) => `<option value="${l.id}">${esc(l.name)}</option>`).join("") +
            (lang && !known.has(lang) ? `<option value="${esc(lang)}">${esc(lang)}</option>` : "");
          sel.value = lang || "";
        };
        fillOptions(node.attrs.language);
        const copy = document.createElement("button");
        copy.type = "button";
        copy.className = "code-block__copy";
        copy.innerHTML = `${icon("copy")}<span>Copy</span>`;
        head.append(sel, copy);
        const pre = document.createElement("pre");
        const code = document.createElement("code");
        pre.append(code);
        const preview = document.createElement("div");
        preview.className = "mermaid-box rte-preview";
        preview.contentEditable = "false";
        dom.append(head, pre, preview);

        let timer;
        const drawPreview = () => {
          const isDiagram = node.attrs.language === "mermaid";
          preview.hidden = !isDiagram;
          if (!isDiagram) return;
          clearTimeout(timer);
          timer = setTimeout(() => {
            const src = node.textContent.trim();
            if (src) drawMermaid(preview, src);
            else preview.innerHTML = `<span class="faint">Write a diagram above to see it here.</span>`;
          }, 400);
        };
        drawPreview();

        sel.addEventListener("change", () => {
          if (typeof getPos !== "function") return;
          editor.chain().command(({ tr }) => {
            tr.setNodeMarkup(getPos(), undefined, { ...node.attrs, language: sel.value || null });
            return true;
          }).run();
        });
        copy.addEventListener("click", async () => {
          const span = copy.querySelector("span");
          try {
            await navigator.clipboard.writeText(node.textContent);
            span.textContent = "Copied";
          } catch {
            span.textContent = "Press Ctrl+C";
          }
          setTimeout(() => (span.textContent = "Copy"), 1500);
        });

        return {
          dom,
          contentDOM: code,
          update(updated) {
            if (updated.type !== node.type) return false;
            const langChanged = updated.attrs.language !== node.attrs.language;
            const textChanged = updated.textContent !== node.textContent;
            node = updated;
            if (langChanged) fillOptions(node.attrs.language);
            if (langChanged || textChanged) drawPreview();
            return true;
          },
          stopEvent: (e) => head.contains(e.target) || preview.contains(e.target),
          ignoreMutation: (m) => m.type !== "selection" && !code.contains(m.target),
          destroy: () => clearTimeout(timer),
        };
      };
    },
  });

  return { Callout, CodeBlock };
}

// ---------- the editor ----------

/**
 * createEditor({ mount, markdown, onChange, onSave }) → { getMarkdown, setMarkdown, focus, destroy, isEmpty }
 */
export async function createEditor({ mount, markdown = "", onChange = () => {}, onSave = () => {} }) {
  const T = await loadBundle();
  const { Callout, CodeBlock } = makeExtensions(T);

  mount.innerHTML = `
    <div class="rte">
      <div class="rte__bar" role="toolbar" aria-label="Formatting">
        <button type="button" class="rte__btn" data-cmd="undo" title="Undo (Ctrl Z)">${icon("arrow-back-up")}</button>
        <button type="button" class="rte__btn" data-cmd="redo" title="Redo (Ctrl Y)">${icon("arrow-forward-up")}</button>
        <span class="rte__sep"></span>
        <select class="rte__style" data-style aria-label="Text style" title="Text style">
          <option value="p">Normal text</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
        </select>
        <span class="rte__sep"></span>
        <button type="button" class="rte__btn" data-cmd="bold" title="Bold (Ctrl B)">${icon("bold")}</button>
        <button type="button" class="rte__btn" data-cmd="italic" title="Italic (Ctrl I)">${icon("italic")}</button>
        <button type="button" class="rte__btn" data-cmd="strike" title="Strikethrough (Ctrl Shift S)">${icon("strikethrough")}</button>
        <button type="button" class="rte__btn" data-cmd="code" title="Inline code (Ctrl E)">${icon("code")}</button>
        <button type="button" class="rte__btn" data-cmd="link" title="Link (Ctrl K)">${icon("link")}</button>
        <span class="rte__sep"></span>
        <button type="button" class="rte__btn" data-cmd="bulletList" title="Bullet list">${icon("list")}</button>
        <button type="button" class="rte__btn" data-cmd="orderedList" title="Numbered list">${icon("list-numbers")}</button>
        <button type="button" class="rte__btn" data-cmd="taskList" title="Checklist">${icon("list-check")}</button>
        <button type="button" class="rte__btn" data-cmd="blockquote" title="Quote">${icon("blockquote")}</button>
        <span class="rte__sep"></span>
        <button type="button" class="rte__btn" data-cmd="codeBlock" title="Code block: paste code with a language">${icon("source-code")}</button>
        <button type="button" class="rte__btn" data-cmd="table" title="Table">${icon("table")}</button>
        <button type="button" class="rte__btn" data-cmd="callout" title="Callout (note, tip, warning)">${icon("info-square")}</button>
        <button type="button" class="rte__btn" data-cmd="image" title="Image from a link">${icon("photo")}</button>
        <button type="button" class="rte__btn" data-cmd="diagram" title="Diagram (Mermaid)">${icon("chart-dots-3")}</button>
        <button type="button" class="rte__btn" data-cmd="hr" title="Divider">${icon("minus")}</button>
        <span class="rte__tablebar" data-tablebar hidden>
          <span class="rte__sep"></span>
          <button type="button" class="rte__btn" data-cmd="addRow" title="Add row below">${icon("row-insert-bottom")}</button>
          <button type="button" class="rte__btn" data-cmd="addCol" title="Add column right">${icon("column-insert-right")}</button>
          <button type="button" class="rte__btn" data-cmd="delRow" title="Delete row">${icon("row-remove")}</button>
          <button type="button" class="rte__btn" data-cmd="delCol" title="Delete column">${icon("column-remove")}</button>
          <button type="button" class="rte__btn" data-cmd="delTable" title="Delete table">${icon("table-off")}</button>
        </span>
        <span class="rte__end">
          <button type="button" class="rte__btn" data-cmd="source" title="Markdown view">${icon("markdown")}</button>
          <button type="button" class="rte__btn" data-cmd="help" title="Editor help (Ctrl /)">${icon("help")}</button>
          <button type="button" class="rte__btn" data-cmd="full" title="Full screen">${icon("arrows-maximize")}</button>
        </span>
      </div>
      <div class="rte__body">
        <div class="rte__main">
          <div class="rte__content md" data-content></div>
          <textarea class="rte__source" data-source spellcheck="false" hidden aria-label="Markdown source"></textarea>
          <div class="rte-bubble" data-bubble hidden>
            <button type="button" data-cmd="bold" title="Bold">${icon("bold")}</button>
            <button type="button" data-cmd="italic" title="Italic">${icon("italic")}</button>
            <button type="button" data-cmd="strike" title="Strikethrough">${icon("strikethrough")}</button>
            <button type="button" data-cmd="code" title="Inline code">${icon("code")}</button>
            <button type="button" data-cmd="link" title="Link">${icon("link")}</button>
          </div>
          <div class="rte-slash" data-slash hidden role="listbox" aria-label="Insert block"></div>
        </div>
        <aside class="rte__help" data-help hidden aria-label="Editor help">
          <div class="rte__help-head">${icon("help")}<span>Editor help</span><button type="button" class="icon-btn" data-cmd="help" aria-label="Close help">${icon("x")}</button></div>
          <div class="rte__tabs" role="tablist">
            ${HELP_TABS.map((t, i) => `<button type="button" role="tab" data-tab="${t.id}" aria-selected="${i === 0}">${t.label}</button>`).join("")}
          </div>
          ${HELP_TABS.map((t, i) => `<div class="rte__help-body help-text" data-panel="${t.id}" ${i ? "hidden" : ""}>${t.html}</div>`).join("")}
          <button type="button" class="btn btn--sm rte__sample" data-cmd="sample">${icon("sparkles")} Insert a sample note</button>
          <p class="htip">Shows every feature. Press <kbd>Ctrl Z</kbd> to remove it.</p>
        </aside>
      </div>
      <div class="rte__foot">
        <span>${icon("markdown")} Saved as README.md</span>
        <span data-words></span>
        <span class="rte__hint" data-hint>New here? Click ${icon("help")} or press <kbd>Ctrl /</kbd> for editor help</span>
      </div>
    </div>`;

  const root = mount.querySelector(".rte");
  const $ = (s) => root.querySelector(s);
  const contentEl = $("[data-content]");
  const sourceEl = $("[data-source]");
  const bubble = $("[data-bubble]");
  const slash = $("[data-slash]");
  const helpEl = $("[data-help]");
  let sourceMode = false;

  try {
    if (localStorage.getItem(HELP_SEEN_KEY)) $("[data-hint]").hidden = true;
  } catch {
    /* ignore */
  }

  // Slash menu state
  const SLASH = [
    { id: "h1", label: "Heading 1", icon: "h-1", keys: "title big", run: (c) => c.setNode("heading", { level: 1 }) },
    { id: "h2", label: "Heading 2", icon: "h-2", keys: "heading subtitle", run: (c) => c.setNode("heading", { level: 2 }) },
    { id: "h3", label: "Heading 3", icon: "h-3", keys: "heading small", run: (c) => c.setNode("heading", { level: 3 }) },
    { id: "bullet", label: "Bullet list", icon: "list", keys: "ul unordered", run: (c) => c.toggleBulletList() },
    { id: "number", label: "Numbered list", icon: "list-numbers", keys: "ol ordered", run: (c) => c.toggleOrderedList() },
    { id: "check", label: "Checklist", icon: "list-check", keys: "todo task checkbox", run: (c) => c.toggleTaskList() },
    { id: "quote", label: "Quote", icon: "blockquote", keys: "blockquote", run: (c) => c.toggleBlockquote() },
    { id: "code", label: "Code block", icon: "source-code", keys: "snippet pre", run: () => "code" },
    { id: "table", label: "Table", icon: "table", keys: "grid", run: (c) => c.insertTable({ rows: 3, cols: 3, withHeaderRow: true }) },
    { id: "note", label: "Note", icon: "info-circle", keys: "callout info", run: (c) => c.toggleCallout("note") },
    { id: "tip", label: "Tip", icon: "bulb", keys: "callout hint", run: (c) => c.toggleCallout("tip") },
    { id: "warning", label: "Warning", icon: "alert-triangle", keys: "callout caution", run: (c) => c.toggleCallout("warning") },
    { id: "diagram", label: "Diagram", icon: "chart-dots-3", keys: "mermaid flowchart chart", run: (c) => c.insertContent({ type: "codeBlock", attrs: { language: "mermaid" }, content: [{ type: "text", text: SAMPLE_DIAGRAM }] }) },
    { id: "image", label: "Image", icon: "photo", keys: "picture img", run: () => "image" },
    { id: "divider", label: "Divider", icon: "minus", keys: "hr line rule", run: (c) => c.setHorizontalRule() },
  ];
  let slashState = null; // { from, to, items, active }

  const editor = new T.Editor({
    element: contentEl,
    extensions: [
      T.StarterKit.configure({ codeBlock: false, heading: { levels: [1, 2, 3] } }),
      CodeBlock.configure({ lowlight: T.createLowlight(), defaultLanguage: null }),
      T.Link.configure({
        openOnClick: false,
        autolink: true,
        // Only turn real web addresses into links (so "o.id" or "map.put" stay plain text).
        shouldAutoLink: (url) => /^(https?:\/\/|www\.)/i.test(url),
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      T.Placeholder.configure({
        placeholder: ({ node }) => (node.type.name === "heading" ? "Heading" : "Write your notes here. Type / to insert a block."),
      }),
      T.TaskList,
      T.TaskItem.configure({ nested: true }),
      T.Table.configure({ resizable: false }),
      T.TableRow,
      T.TableHeader,
      T.TableCell,
      T.Image,
      Callout,
      T.Markdown.configure({ html: false, tightLists: true, bulletListMarker: "-", linkify: false, breaks: false, transformPastedText: true }),
      T.Extension.create({
        name: "appKeys",
        addKeyboardShortcuts: () => ({
          "Mod-k": () => (runCmd("link"), true),
        }),
      }),
    ],
    content: markdown,
    editorProps: {
      attributes: { class: "rte__prose", spellcheck: "true", "aria-label": "Notes" },
      handleKeyDown: (view, e) => (slashState ? slashKey(e) : false),
    },
    onUpdate: () => {
      onChange();
      updateWords();
      updateSlash();
    },
    onSelectionUpdate: () => {
      updateState();
      updateBubble();
      updateSlash();
    },
    onTransaction: () => updateState(),
    onBlur: () => setTimeout(() => {
      if (!root.contains(document.activeElement)) {
        bubble.hidden = true;
        closeSlash();
      }
    }, 150),
  });

  // ---------- commands ----------

  const chain = () => editor.chain().focus();

  async function runCmd(cmd) {
    switch (cmd) {
      case "undo": return chain().undo().run();
      case "redo": return chain().redo().run();
      case "bold": return chain().toggleBold().run();
      case "italic": return chain().toggleItalic().run();
      case "strike": return chain().toggleStrike().run();
      case "code": return chain().toggleCode().run();
      case "bulletList": return chain().toggleBulletList().run();
      case "orderedList": return chain().toggleOrderedList().run();
      case "taskList": return chain().toggleTaskList().run();
      case "blockquote": return chain().toggleBlockquote().run();
      case "callout": return chain().toggleCallout("note").run();
      case "hr": return chain().setHorizontalRule().run();
      case "table": return chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
      case "addRow": return chain().addRowAfter().run();
      case "addCol": return chain().addColumnAfter().run();
      case "delRow": return chain().deleteRow().run();
      case "delCol": return chain().deleteColumn().run();
      case "delTable": return chain().deleteTable().run();
      case "diagram":
        return chain().insertContent({ type: "codeBlock", attrs: { language: "mermaid" }, content: [{ type: "text", text: SAMPLE_DIAGRAM }] }).run();
      case "codeBlock": {
        if (editor.isActive("codeBlock")) return chain().toggleCodeBlock().run();
        const { from, to, empty } = editor.state.selection;
        const selected = empty ? "" : editor.state.doc.textBetween(from, to, "\n");
        const res = await codeDialog({ languages: LANGUAGES.filter((l) => l.id !== "mermaid") });
        if (!res) return editor.commands.focus();
        const node = { type: "codeBlock", attrs: { language: res.lang || null }, content: (res.code || selected) ? [{ type: "text", text: res.code || selected }] : [] };
        return chain().insertContentAt({ from, to }, node).run();
      }
      case "link": {
        const prev = editor.getAttributes("link").href || "";
        const res = await promptDialog({
          title: prev ? "Edit link" : "Add link",
          label: "Address",
          value: prev,
          placeholder: "https://leetcode.com/problems/two-sum/",
          submitLabel: prev ? "Save" : "Add link",
          extra: prev ? `<p class="field__hint">Clear the address to remove the link.</p>` : "",
        });
        if (!res) return editor.commands.focus();
        if (!res.value) return chain().extendMarkRange("link").unsetLink().run();
        const url = normalizeUrl(res.value);
        if (!url) return editor.commands.focus();
        if (editor.state.selection.empty && !editor.isActive("link")) {
          return chain().insertContent({ type: "text", text: url, marks: [{ type: "link", attrs: { href: url } }] }).insertContent(" ").run();
        }
        return chain().extendMarkRange("link").setLink({ href: url }).run();
      }
      case "image": {
        const res = await promptDialog({
          title: "Insert image",
          label: "Image address",
          placeholder: "https://…/diagram.png",
          extra: `<label class="field"><span class="field__label">Description (optional)</span><input class="input" name="alt" autocomplete="off" placeholder="Architecture diagram"></label>`,
        });
        if (!res?.value) return editor.commands.focus();
        const url = normalizeUrl(res.value);
        if (!url) return editor.commands.focus();
        return chain().setImage({ src: url, alt: res.form.alt.value.trim() }).run();
      }
      case "source": return toggleSource();
      case "help": return toggleHelp();
      case "full": return toggleFull();
      case "sample": {
        // Add it at the very end of the note, outside any list, table or callout.
        editor.chain().insertContentAt(editor.state.doc.content.size, SAMPLE_NOTE).focus("end").run();
        return;
      }
    }
  }

  function setStyle(v) {
    const c = chain();
    if (v === "p") c.setParagraph().run();
    else c.setHeading({ level: Number(v.slice(1)) }).run();
  }

  // ---------- toolbar state ----------

  const ACTIVE = {
    bold: () => editor.isActive("bold"),
    italic: () => editor.isActive("italic"),
    strike: () => editor.isActive("strike"),
    code: () => editor.isActive("code"),
    link: () => editor.isActive("link"),
    bulletList: () => editor.isActive("bulletList"),
    orderedList: () => editor.isActive("orderedList"),
    taskList: () => editor.isActive("taskList"),
    blockquote: () => editor.isActive("blockquote"),
    codeBlock: () => editor.isActive("codeBlock"),
    callout: () => editor.isActive("callout"),
    source: () => sourceMode,
    help: () => !helpEl.hidden,
    full: () => root.classList.contains("rte--full"),
  };

  function updateState() {
    if (editor.isDestroyed) return;
    root.querySelectorAll("[data-cmd]").forEach((b) => {
      const fn = ACTIVE[b.dataset.cmd];
      if (fn) b.classList.toggle("is-active", fn());
    });
    const style = $("[data-style]");
    style.value = editor.isActive("heading", { level: 1 }) ? "h1" : editor.isActive("heading", { level: 2 }) ? "h2" : editor.isActive("heading", { level: 3 }) ? "h3" : "p";
    $("[data-tablebar]").hidden = !editor.isActive("table");
    root.querySelector('[data-cmd="undo"]').disabled = !editor.can().undo();
    root.querySelector('[data-cmd="redo"]').disabled = !editor.can().redo();
  }

  function updateWords() {
    const text = sourceMode ? sourceEl.value : editor.state.doc.textContent;
    const n = (text.match(/\S+/g) || []).length;
    $("[data-words]").textContent = `${n} word${n === 1 ? "" : "s"}`;
  }

  // Position a floating element just below/above a document position, inside .rte__main.
  function placeAt(el, pos, { above = false } = {}) {
    const main = $(".rte__main");
    const box = main.getBoundingClientRect();
    const c = editor.view.coordsAtPos(pos);
    el.hidden = false;
    const w = el.offsetWidth;
    let left = Math.min(Math.max(c.left - box.left - (above ? w / 2 : 0), 4), box.width - w - 4);
    const top = above ? c.top - box.top - el.offsetHeight - 8 : c.bottom - box.top + 6;
    el.style.left = `${left}px`;
    el.style.top = `${Math.max(top, 4)}px`;
  }

  function updateBubble() {
    const { selection } = editor.state;
    const show = !selection.empty && selection instanceof T.TextSelection && !editor.isActive("codeBlock") && editor.isFocused;
    if (!show || sourceMode) {
      bubble.hidden = true;
      return;
    }
    placeAt(bubble, Math.round((selection.from + selection.to) / 2), { above: true });
  }
  bubble.addEventListener("mousedown", (e) => e.preventDefault()); // keep the selection

  // ---------- slash menu ----------

  function slashItems(q) {
    const s = q.toLowerCase().trim();
    if (!s) return SLASH;
    return SLASH.filter((it) => `${it.label} ${it.keys}`.toLowerCase().split(/\s+/).some((w) => w.startsWith(s)) || it.label.toLowerCase().includes(s));
  }

  function updateSlash() {
    const { selection } = editor.state;
    const $from = selection.$from;
    if (!selection.empty || sourceMode || $from.parent.type.name !== "paragraph") return closeSlash();
    const before = $from.parent.textBetween(0, $from.parentOffset, "\n", "\n");
    const m = before.match(/^\/([\w ]{0,20})$/);
    if (!m) return closeSlash();
    const items = slashItems(m[1]);
    if (!items.length) return closeSlash();
    const from = $from.pos - before.length;
    slashState = { from, to: $from.pos, items, active: Math.min(slashState?.active || 0, items.length - 1) };
    drawSlash();
    placeAt(slash, from);
  }

  function drawSlash() {
    slash.innerHTML = slashState.items
      .map((it, i) => `<div class="rte-slash__item ${i === slashState.active ? "is-active" : ""}" role="option" data-i="${i}">${icon(it.icon)}<span>${esc(it.label)}</span></div>`)
      .join("");
    slash.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
  }

  function closeSlash() {
    slashState = null;
    slash.hidden = true;
  }

  function chooseSlash(i) {
    const st = slashState;
    const it = st?.items[i];
    if (!it) return;
    closeSlash();
    const c = editor.chain().focus().deleteRange({ from: st.from, to: st.to });
    const res = it.run(c);
    if (res === "code" || res === "image") {
      c.run();
      runCmd(res === "code" ? "codeBlock" : "image");
    } else {
      res.run();
    }
  }

  function slashKey(e) {
    if (e.key === "ArrowDown") { slashState.active = (slashState.active + 1) % slashState.items.length; drawSlash(); return true; }
    if (e.key === "ArrowUp") { slashState.active = (slashState.active - 1 + slashState.items.length) % slashState.items.length; drawSlash(); return true; }
    if (e.key === "Enter" || e.key === "Tab") { chooseSlash(slashState.active); return true; }
    if (e.key === "Escape") { closeSlash(); return true; }
    return false;
  }

  slash.addEventListener("mousedown", (e) => {
    e.preventDefault();
    const el = e.target.closest("[data-i]");
    if (el) chooseSlash(Number(el.dataset.i));
  });

  // ---------- markdown view, help, full screen ----------

  function toggleSource() {
    if (!sourceMode) {
      sourceEl.value = editor.storage.markdown.getMarkdown();
      contentEl.hidden = true;
      sourceEl.hidden = false;
      sourceMode = true;
      bubble.hidden = true;
      closeSlash();
      root.classList.add("rte--source");
      autoGrow();
      sourceEl.focus();
    } else {
      editor.commands.setContent(sourceEl.value, true);
      sourceEl.hidden = true;
      contentEl.hidden = false;
      sourceMode = false;
      root.classList.remove("rte--source");
      editor.commands.focus();
    }
    updateState();
    updateWords();
  }
  const autoGrow = () => {
    sourceEl.style.height = "auto";
    sourceEl.style.height = `${Math.max(sourceEl.scrollHeight, 320)}px`;
  };
  sourceEl.addEventListener("input", () => {
    autoGrow();
    onChange();
    updateWords();
  });

  function toggleHelp(force) {
    helpEl.hidden = force === undefined ? !helpEl.hidden : !force;
    root.classList.toggle("rte--help", !helpEl.hidden);
    if (!helpEl.hidden) {
      $("[data-hint]").hidden = true;
      try {
        localStorage.setItem(HELP_SEEN_KEY, "1");
      } catch {
        /* ignore */
      }
    }
    updateState();
  }
  helpEl.querySelector('[role="tablist"]').addEventListener("click", (e) => {
    const tab = e.target.closest("[data-tab]");
    if (!tab) return;
    helpEl.querySelectorAll("[data-tab]").forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
    helpEl.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== tab.dataset.tab));
  });

  function toggleFull() {
    root.classList.toggle("rte--full");
    document.body.classList.toggle("rte-full-open", root.classList.contains("rte--full"));
    const b = root.querySelector('[data-cmd="full"]');
    b.innerHTML = icon(root.classList.contains("rte--full") ? "arrows-minimize" : "arrows-maximize");
    b.title = root.classList.contains("rte--full") ? "Exit full screen (Esc)" : "Full screen";
    updateState();
  }

  // ---------- events ----------

  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-cmd]");
    if (b && !b.disabled) runCmd(b.dataset.cmd);
  });
  // Keep the editor's selection when clicking toolbar buttons.
  $(".rte__bar").addEventListener("mousedown", (e) => {
    if (e.target.closest("button")) e.preventDefault();
  });
  $("[data-style]").addEventListener("change", (e) => setStyle(e.target.value));

  root.addEventListener(
    "keydown",
    (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        onSave();
      } else if (mod && e.key === "/") {
        e.preventDefault();
        e.stopPropagation();
        toggleHelp();
      } else if (e.key === "Escape" && root.classList.contains("rte--full") && !slashState) {
        toggleFull();
      }
    },
    true
  );

  updateState();
  updateWords();

  return {
    getMarkdown: () =>
      (sourceMode ? sourceEl.value : editor.storage.markdown.getMarkdown())
        .replace(/^(\s*- \[[ xX]\] .*)\n\n(?=\s*- \[[ xX]\] )/gm, "$1\n") // keep checklists tight
        .replace(/\s+$/, ""),
    setMarkdown: (md) => {
      editor.commands.setContent(md || "", false);
      if (sourceMode) sourceEl.value = md || "";
      updateWords();
    },
    isEmpty: () => (sourceMode ? !sourceEl.value.trim() : editor.isEmpty),
    focus: () => (sourceMode ? sourceEl.focus() : editor.commands.focus()),
    showHelp: () => toggleHelp(true),
    destroy: () => {
      document.body.classList.remove("rte-full-open");
      editor.destroy();
    },
    editor,
  };
}
