// Ctrl K: search sections, record titles, tags (#joins) and the full text of every note.
// The full text (search.json) loads the first time search opens.

import * as store from "../core/store.js";
import { esc, icon, href, sectionIcon, slugify } from "./dom.js";
import { go } from "../router.js";

let dlg, input, list;
let items = [];
let active = 0;
let fullText = null; // search.json once loaded
let fullTextState = "idle"; // idle | loading | ready | failed

function score(text, q) {
  const t = text.toLowerCase();
  if (t.startsWith(q)) return 3;
  if (t.split(/[\s/›-]+/).some((w) => w.startsWith(q))) return 2;
  return t.includes(q) ? 1 : 0;
}

/** Escape, then wrap each search word in <mark>. */
function highlight(text, words) {
  let out = esc(text);
  for (const w of words) {
    if (w.length < 2) continue;
    const re = new RegExp(`(${esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    out = out.replace(re, "<mark>$1</mark>");
  }
  return out;
}

/** About 150 characters of `text` around the first matching word. */
function snippet(text, words) {
  const lower = text.toLowerCase();
  let at = -1;
  for (const w of words) {
    const i = lower.indexOf(w);
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  if (at < 0) return text.slice(0, 150) + (text.length > 150 ? "…" : "");
  const start = Math.max(0, at - 50);
  const end = Math.min(text.length, start + 150);
  return (start ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
}

function tagResults(tag) {
  const tags = store.allTags().filter((t) => t.tag.startsWith(tag));
  const out = tags.slice(0, 6).map((t) => ({
    kind: "tag", title: `#${t.tag}`, sub: `${t.count} note${t.count === 1 ? "" : "s"}`, url: href.tag(t.tag), icon: "tag",
  }));
  const exact = tags.find((t) => t.tag === tag) || (tags.length === 1 ? tags[0] : null);
  if (exact) {
    for (const r of store.recordsWithTag(exact.tag)) {
      out.push({ kind: "record", title: r.title, sub: store.displayPath(store.parentOf(r.path)), url: href.record(r.path), icon: "file-text" });
    }
  }
  return out;
}

function results(query) {
  const raw = query.trim().toLowerCase();
  if (raw.startsWith("#")) return tagResults(raw.slice(1).trim());

  const records = store.allRecords();
  if (!raw) {
    return store.recentRecords(8).map((r) => ({
      kind: "record", title: r.title, sub: store.displayPath(store.parentOf(r.path)), url: href.record(r.path), icon: "file-text",
    }));
  }

  // 1. Sections and records by name (and tags).
  const sections = store.allSections().map((s) => ({
    kind: "section", title: s.name, sub: store.displayPath(store.parentOf(s.path)) || "Category",
    url: href.section(s.path), icon: sectionIcon(s), hay: s.name,
  }));
  const named = records.map((r) => ({
    kind: "record", title: r.title, sub: store.displayPath(store.parentOf(r.path)),
    url: href.record(r.path), icon: "file-text", hay: `${r.title} ${(r.tags || []).join(" ")} ${r.summary || ""}`,
  }));
  const byName = [...sections, ...named]
    .map((x) => ({ x, s: Math.max(score(x.title, raw) * 2, score(x.hay, raw)) }))
    .filter((r) => r.s > 0)
    .sort((a, b) => b.s - a.s || a.x.title.localeCompare(b.x.title, undefined, { numeric: true }))
    .slice(0, 8)
    .map((r) => r.x);

  // 2. Inside notes: every word must appear in the heading or its text.
  const words = raw.split(/\s+/).filter(Boolean);
  const inside = [];
  if (fullText) {
    const titles = new Map(records.map((r) => [r.path, r.title]));
    for (const [path, chunks] of Object.entries(fullText.records)) {
      if (!titles.has(path)) continue;
      for (const c of chunks) {
        const h = c.h.toLowerCase();
        const hay = `${h} ${c.x.toLowerCase()}`;
        if (!words.every((w) => hay.includes(w))) continue;
        const inHeading = words.filter((w) => h.includes(w)).length;
        inside.push({
          kind: "text",
          title: c.h || titles.get(path),
          titleHtml: highlight(c.h || titles.get(path), words),
          sub: c.h ? titles.get(path) : store.displayPath(store.parentOf(path)),
          snipHtml: highlight(snippet(c.x, words), words),
          url: href.record(path) + (c.h ? `@${slugify(c.h)}` : ""),
          icon: "align-left",
          rank: inHeading * 10 + (h.includes(raw) ? 20 : 0) + (c.x.toLowerCase().includes(raw) ? 5 : 0),
        });
      }
    }
    inside.sort((a, b) => b.rank - a.rank);
  }
  return [...byName, ...inside.slice(0, 25)];
}

function draw() {
  items = results(input.value);
  active = Math.min(active, Math.max(items.length - 1, 0));
  const q = input.value.trim();
  const note =
    q && !q.startsWith("#") && fullTextState === "loading" ? `<li class="search__note">Loading the text of your notes…</li>`
    : q && !q.startsWith("#") && fullTextState === "failed" ? `<li class="search__note">Only titles were searched (couldn't load search.json).</li>`
    : !q ? `<li class="search__note">Search titles and the text inside notes. Type <kbd>#</kbd> to search by tag.</li>`
    : "";
  list.innerHTML =
    (items.length
      ? items.map((it, i) => `
        <li class="search__item ${i === active ? "is-active" : ""}" role="option" aria-selected="${i === active}" data-i="${i}">
          ${icon(it.icon)}<div class="search__text"><div>${it.titleHtml || esc(it.title)}</div><small>${esc(it.sub)}</small>${it.snipHtml ? `<span class="search__snip">${it.snipHtml}</span>` : ""}</div>
        </li>`).join("")
      : `<li class="search__empty">${q ? "No matches" : "Nothing saved yet"}</li>`) + note;
  list.querySelector(".is-active")?.scrollIntoView({ block: "nearest" });
}

function choose(i) {
  const it = items[i];
  if (!it) return;
  dlg.close();
  go(it.url);
}

function loadFullText() {
  if (fullTextState === "loading" || fullTextState === "ready") return;
  fullTextState = "loading";
  store
    .loadSearch()
    .then((s) => {
      fullText = s;
      fullTextState = "ready";
    })
    .catch((err) => {
      console.warn(err);
      fullTextState = "failed";
    })
    .finally(() => dlg.open && draw());
}

export function openSearch(prefill = "") {
  input.value = prefill;
  active = 0;
  loadFullText();
  // Pick up a newer search.json after you save (store keeps it up to date).
  store.loadSearch().then((s) => (fullText = s)).catch(() => {});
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
  document.getElementById("search-btn").addEventListener("click", () => openSearch());
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.target.closest?.(".rte")) return; // Ctrl K inside the editor adds a link
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      dlg.open ? dlg.close() : openSearch();
    }
  });
}
