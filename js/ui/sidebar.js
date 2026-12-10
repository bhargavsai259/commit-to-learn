// The left-hand tree: categories › subsections (any depth) › records.

import * as store from "../core/store.js";
import { isOwner } from "../core/token.js";
import { esc, icon, href, colorClass, sectionIcon } from "./dom.js";
import { addSectionDialog } from "./dialogs.js";
import { go } from "../router.js";

const OPEN_KEY = "ctl_tree_open";
let open = new Set();
try {
  open = new Set(JSON.parse(localStorage.getItem(OPEN_KEY) || "[]"));
} catch {
  /* ignore */
}
const saveOpen = () => {
  try {
    localStorage.setItem(OPEN_KEY, JSON.stringify([...open]));
  } catch {
    /* ignore */
  }
};

let el;
let current = { kind: "home", path: "" };

/** Called by the router so the tree can highlight and expand to the current page. */
export function setCurrent(kind, path = "") {
  current = { kind, path };
  // Expand every ancestor of the current page.
  const parts = path.split("/");
  for (let i = 1; i < (kind === "section" ? parts.length : parts.length); i++) open.add(parts.slice(0, i).join("/"));
  if (kind === "section" && path) open.add(path);
  saveOpen();
  render();
}

function sectionNode(s, depth) {
  const subs = store.childSections(s.path);
  const recs = store.childRecords(s.path);
  const hasKids = subs.length || recs.length;
  const isOpen = open.has(s.path);
  const isCurrent = current.kind === "section" && current.path === s.path;
  const count = depth === 0 ? store.countRecords(s.path) : "";
  return `
    <li>
      <div class="node ${isCurrent ? "is-current" : ""}">
        ${hasKids ? `<button type="button" class="node__toggle ${isOpen ? "is-open" : ""}" data-toggle="${esc(s.path)}" aria-label="${isOpen ? "Collapse" : "Expand"} ${esc(s.name)}" aria-expanded="${isOpen}">${icon("chevron-right")}</button>` : `<span class="node__spacer"></span>`}
        <a class="node__link ${colorClass(s)}" href="${href.section(s.path)}">
          ${icon(sectionIcon(s, depth), `node__icon ${depth === 0 ? "tint" : ""}`)}
          <span>${esc(s.name)}</span>
          ${count !== "" ? `<span class="node__count">${count}</span>` : ""}
        </a>
      </div>
      ${hasKids && isOpen ? `<ul class="tree">${subs.map((c) => sectionNode(c, depth + 1)).join("")}${recs.map(recordNode).join("")}</ul>` : ""}
    </li>`;
}

function recordNode(r) {
  const isCurrent = (current.kind === "record" || current.kind === "edit") && current.path === r.path;
  return `
    <li>
      <div class="node ${isCurrent ? "is-current" : ""}">
        <span class="node__spacer"></span>
        <a class="node__link" href="${href.record(r.path)}" title="${esc(r.title)}">
          ${icon("file-text", "node__icon")}<span>${esc(r.title)}</span>
        </a>
      </div>
    </li>`;
}

export function render() {
  if (!el) return;
  const cats = store.childSections("");
  const owner = isOwner();
  el.innerHTML = `
    <div class="side-head">
      <span>Categories</span>
      ${owner ? `<button type="button" class="icon-btn" data-add-category aria-label="Add category" title="Add category">${icon("plus")}</button>` : ""}
    </div>
    ${cats.length ? `<ul class="tree">${cats.map((c) => sectionNode(c, 0)).join("")}</ul>`
      : `<p class="side-empty">${store.isLoaded() ? "No categories yet." : "Loading…"}</p>`}
    ${owner ? `<button type="button" class="side-add" data-add-category>${icon("plus")} Add category</button>` : ""}`;
}

export function initSidebar(container) {
  el = container;
  el.addEventListener("click", async (e) => {
    const t = e.target.closest("[data-toggle]");
    if (t) {
      const p = t.dataset.toggle;
      open.has(p) ? open.delete(p) : open.add(p);
      saveOpen();
      render();
      return;
    }
    if (e.target.closest("[data-add-category]")) {
      const path = await addSectionDialog("");
      if (path) go(href.section(path));
      return;
    }
    if (e.target.closest("a")) document.body.classList.remove("sidebar-open");
  });
  store.onChange(render);
  render();
}
