// Ctrl K: jump to any section or record by name.

import * as store from "../core/store.js";
import { esc, icon, href, sectionIcon } from "./dom.js";
import { go } from "../router.js";

let dlg, input, list;
let items = [];
let active = 0;

function score(text, q) {
  const t = text.toLowerCase();
  if (t.startsWith(q)) return 3;
  if (t.split(/[\s/›-]+/).some((w) => w.startsWith(q))) return 2;
  return t.includes(q) ? 1 : 0;
}

function results(query) {
  const q = query.trim().toLowerCase();
  const sections = store.allSections().map((s) => ({
    kind: "section", title: s.name, sub: store.displayPath(store.parentOf(s.path)) || "Category",
    url: href.section(s.path), icon: sectionIcon(s), hay: s.name,
  }));
  const records = store.allRecords().map((r) => ({
    kind: "record", title: r.title, sub: store.displayPath(store.parentOf(r.path)),
    url: href.record(r.path), icon: "file-text", hay: `${r.title} ${r.summary || ""}`,
  }));
  const all = [...sections, ...records];
  if (!q) return store.recentRecords(8).map((r) => records.find((x) => x.url === href.record(r.path)));
  return all
    .map((x) => ({ x, s: Math.max(score(x.title, q) * 2, score(x.hay, q)) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.x.title.localeCompare(b.x.title))
    .slice(0, 30)
    .map((r) => r.x);
}

function draw() {
  items = results(input.value);
  active = Math.min(active, Math.max(items.length - 1, 0));
  list.innerHTML = items.length
    ? items.map((it, i) => `
        <li class="search__item ${i === active ? "is-active" : ""}" role="option" aria-selected="${i === active}" data-i="${i}">
          ${icon(it.icon)}<div><div>${esc(it.title)}</div><small>${esc(it.sub)}</small></div>
        </li>`).join("")
    : `<li class="search__empty">${input.value.trim() ? "No matches" : "Nothing saved yet"}</li>`;
  list.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
}

function choose(i) {
  const it = items[i];
  if (!it) return;
  dlg.close();
  go(it.url);
}

export function openSearch() {
  input.value = "";
  active = 0;
  draw();
  dlg.showModal();
  input.focus();
}

export function initSearch() {
  dlg = document.getElementById("search-dialog");
  input = document.getElementById("search-input");
  list = document.getElementById("search-results");
  input.addEventListener("input", () => {
    active = 0;
    draw();
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { active = Math.min(active + 1, items.length - 1); draw(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { active = Math.max(active - 1, 0); draw(); e.preventDefault(); }
    else if (e.key === "Enter") { choose(active); e.preventDefault(); }
  });
  list.addEventListener("click", (e) => {
    const li = e.target.closest("[data-i]");
    if (li) choose(Number(li.dataset.i));
  });
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close(); // click outside
  });
  document.getElementById("search-btn").addEventListener("click", openSearch);
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.target.closest?.(".rte")) return; // Ctrl K inside the editor adds a link
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      dlg.open ? dlg.close() : openSearch();
    }
  });
}
