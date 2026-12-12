// Holds the site's table of contents (index.json) and talks to GitHub to change it.
//
// index.json = {
//   version: 2, updatedAt,
//   sections: [{ path: "sql", name: "SQL", icon: "database", color: "orange" }, { path: "sql/joins", name: "Joins" }],
//   records:  [{ path: "sql/joins/customers-who-never-order", title, links, created, updated, summary,
//               difficulty, status, tags }]
// }
// search.json = { version: 1, records: { "<record path>": [{ h: heading, x: plain text }, …] } }
//   Full text of every note, split by heading. Loaded only when you open search (Ctrl K).
// A section's files live in content/<path>/_section.json; a record's in content/<path>/README.md.
//
// Visitors read the static files from GitHub Pages. You (unlocked) read through the API, which is
// always up to date, even before GitHub Pages finishes rebuilding.

import { CONFIG } from "../config.js";
import { isOwner } from "./token.js";
import * as github from "./github.js";
import { serializeReadme, parseReadme, summarize, searchChunks, cleanTags } from "./readme.js";
import { slugify } from "../ui/dom.js";

const CACHE_KEY = "ctl_index_cache_v2";
const SEARCH_PATH = "search.json";
const EMPTY = () => ({ version: 2, updatedAt: null, sections: [], records: [] });

let data = EMPTY();
let loaded = false;
const readmes = new Map(); // record path -> { meta, body }
const listeners = new Set();

export const onChange = (fn) => listeners.add(fn);
export const offChange = (fn) => listeners.delete(fn);
const emit = () => listeners.forEach((fn) => fn());

// ---------- paths ----------

export const sectionFile = (path) => `${CONFIG.contentDir}/${path}/_section.json`;
export const readmeFile = (path) => `${CONFIG.contentDir}/${path}/README.md`;
export const parentOf = (path) => (path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "");
export const lastPart = (path) => path.slice(path.lastIndexOf("/") + 1);
const isInside = (path, root) => path === root || path.startsWith(root + "/");

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ---------- reading ----------

export const isLoaded = () => loaded;
export const getSection = (path) => data.sections.find((s) => s.path === path);
export const getRecord = (path) => data.records.find((r) => r.path === path);
export const allSections = () => [...data.sections];
export const allRecords = () => [...data.records];

const bySectionOrder = (a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name, undefined, { numeric: true });
// numeric: true puts "Q&A 2" before "Q&A 10".
const byTitle = (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true });

export const childSections = (path = "") =>
  data.sections.filter((s) => parentOf(s.path) === path).sort(bySectionOrder);
export const childRecords = (path = "") =>
  data.records.filter((r) => parentOf(r.path) === path).sort(byTitle);
export const countRecords = (path) => data.records.filter((r) => isInside(parentOf(r.path), path)).length;
export const countSections = (path) => data.sections.filter((s) => s.path !== path && isInside(s.path, path)).length;
/** Every tag in use, most used first: [{ tag, count }]. */
export function allTags() {
  const counts = new Map();
  for (const r of data.records) for (const t of r.tags || []) counts.set(t, (counts.get(t) || 0) + 1);
  return [...counts].map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
export const recordsWithTag = (tag) => data.records.filter((r) => r.tags?.includes(tag)).sort(byTitle);

export const recentRecords = (n = 8) =>
  [...data.records].sort((a, b) => (b.updated || "").localeCompare(a.updated || "") || byTitle(a, b)).slice(0, n);

/** Sections from the top category down to `path` (inclusive, if it is a section). */
export function ancestors(path) {
  const out = [];
  const parts = path.split("/");
  for (let i = 1; i <= parts.length; i++) {
    const s = getSection(parts.slice(0, i).join("/"));
    if (s) out.push(s);
  }
  return out;
}
export const categoryOf = (path) => getSection(path.split("/")[0]);
export const displayPath = (path) => ancestors(path).map((s) => s.name).join(" › ");

/** Every section in tree order, with its depth (for the "Saves to" picker). */
export function sectionTree() {
  const out = [];
  const walk = (p, depth) =>
    childSections(p).forEach((s) => {
      out.push({ ...s, depth });
      walk(s.path, depth + 1);
    });
  walk("", 0);
  return out;
}

function persist() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    /* storage full or blocked */
  }
}

function normalize(parsed) {
  const d = { ...EMPTY(), ...(parsed || {}) };
  d.sections = Array.isArray(d.sections) ? d.sections.filter((s) => s?.path && s?.name) : [];
  d.records = Array.isArray(d.records) ? d.records.filter((r) => r?.path && r?.title) : [];
  return d;
}

/** Paint instantly from the last visit. */
export function loadCached() {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (cached?.version === 2) {
      data = normalize(cached);
      loaded = true;
      return true;
    }
  } catch {
    /* bad cache */
  }
  return false;
}

async function fetchStatic(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Couldn't load ${path} (${res.status})`);
  return res.text();
}

async function readLatest(path) {
  if (isOwner()) {
    try {
      return await github.readFile(path);
    } catch (err) {
      if (err.status === 401) throw err;
      console.warn("API read failed, using the published copy", err);
    }
  }
  return fetchStatic(path);
}

async function fetchIndex() {
  const text = await readLatest(CONFIG.indexPath);
  return normalize(text ? JSON.parse(text) : null);
}

export async function refresh() {
  data = await fetchIndex();
  loaded = true;
  readmes.clear();
  persist();
  emit();
}

export async function getContent(path) {
  if (readmes.has(path)) return readmes.get(path);
  const text = await readLatest(readmeFile(path));
  if (text == null) throw new Error("This record's README.md wasn't found.");
  const parsed = parseReadme(text);
  readmes.set(path, parsed);
  return parsed;
}

// ---------- writing (one commit each) ----------

const indexFile = (idx) => ({ path: CONFIG.indexPath, content: JSON.stringify(idx, null, 2) + "\n" });

async function commit(mutate, message) {
  let next;
  let nextSearch;
  await github.commitFiles(async () => {
    next = await fetchIndex(); // always start from the newest copy on GitHub
    const out = await mutate(next);
    const files = Array.isArray(out) ? out : out.files;
    next.updatedAt = new Date().toISOString();
    const extra = [indexFile(next)];
    // Keep search.json in step: add/replace edited notes, drop deleted or moved ones.
    const change = !Array.isArray(out) && out.search;
    if (change) {
      nextSearch = change.all || (await fetchSearch());
      for (const [path, body] of Object.entries(change.set || {})) nextSearch.records[path] = searchChunks(body);
      const keep = new Set(next.records.map((r) => r.path));
      for (const path of Object.keys(nextSearch.records)) if (!keep.has(path)) delete nextSearch.records[path];
      extra.push({ path: SEARCH_PATH, content: JSON.stringify(nextSearch) + "\n" });
    }
    return { files: [...files, ...extra], message: (!Array.isArray(out) && out.message) || message };
  }, message);
  data = next;
  loaded = true;
  if (nextSearch) searchPromise = Promise.resolve(nextSearch);
  persist();
  emit();
}

// ---------- full-text search data ----------

let searchPromise;
async function fetchSearch() {
  try {
    const text = await readLatest(SEARCH_PATH);
    const parsed = text ? JSON.parse(text) : null;
    if (parsed?.records && typeof parsed.records === "object") return parsed;
  } catch (err) {
    if (err.status === 401) throw err;
    console.warn("search.json couldn't be read; starting a new one", err);
  }
  return { version: 1, records: {} };
}

/** The full text of every note (search.json), loaded once when search first opens. */
export function loadSearch() {
  searchPromise ??= fetchSearch().catch((err) => {
    searchPromise = undefined;
    throw err;
  });
  return searchPromise;
}

function uniqueSlug(idx, parent, base, ignorePath) {
  const taken = new Set(
    [...idx.sections, ...idx.records]
      .filter((x) => parentOf(x.path) === parent && x.path !== ignorePath)
      .map((x) => lastPart(x.path))
  );
  const clean = base || "untitled";
  if (!taken.has(clean)) return clean;
  for (let n = 2; ; n++) if (!taken.has(`${clean}-${n}`)) return `${clean}-${n}`;
}

/** The index entry keeps only fields that are set (so index.json stays small). */
function trimMeta({ title, created, updated, difficulty, status, tags, links }) {
  return {
    title, created, updated,
    ...(difficulty ? { difficulty } : {}),
    ...(status ? { status } : {}),
    ...(tags?.length ? { tags } : {}),
    links: links || [],
  };
}

const join = (parent, slug) => (parent ? `${parent}/${slug}` : slug);
const sectionJson = (s) =>
  JSON.stringify({ name: s.name, ...(s.icon ? { icon: s.icon } : {}), ...(s.color ? { color: s.color } : {}) }, null, 2) + "\n";

export async function createSection({ parent = "", name, icon, color }) {
  let path;
  const kind = parent ? "section" : "category";
  await commit((idx) => {
    if (parent && !idx.sections.some((s) => s.path === parent)) throw new Error("The parent section no longer exists.");
    path = join(parent, uniqueSlug(idx, parent, slugify(name)));
    const section = { path, name: name.trim(), ...(icon ? { icon } : {}), ...(color ? { color } : {}) };
    idx.sections.push(section);
    return [{ path: sectionFile(path), content: sectionJson(section) }];
  }, `Add ${kind}: ${parent ? displayPath(parent) + " / " : ""}${name.trim()}`);
  return path;
}

export async function updateSection(path, { name, icon, color }) {
  await commit((idx) => {
    const s = idx.sections.find((x) => x.path === path);
    if (!s) throw new Error("This section no longer exists.");
    s.name = name.trim();
    if (icon !== undefined) icon ? (s.icon = icon) : delete s.icon;
    if (color !== undefined) color ? (s.color = color) : delete s.color;
    return [{ path: sectionFile(path), content: sectionJson(s) }];
  }, `Rename section: ${name.trim()}`);
}

export async function deleteSection(path) {
  const name = getSection(path)?.name || path;
  await commit(async (idx) => {
    const files = await github.listFiles(`${CONFIG.contentDir}/${path}/`);
    idx.sections = idx.sections.filter((s) => !isInside(s.path, path));
    idx.records = idx.records.filter((r) => !isInside(r.path, path));
    return { files: files.map((f) => ({ path: f, delete: true })), search: {} };
  }, `Delete section: ${name}`);
  for (const key of [...readmes.keys()]) if (isInside(key, path)) readmes.delete(key);
}

/**
 * Create or update a record. Pass `path` to edit an existing one.
 * Changing `parent` moves it: the old README is deleted and the new one added in the same commit.
 */
export async function saveRecord({ path = null, parent, title, links = [], body = "", difficulty = "", status = "", tags = [] }) {
  let newPath;
  let message;
  const cleanTitle = title.trim();
  await commit((idx) => {
    if (!idx.sections.some((s) => s.path === parent)) throw new Error("Pick a category or section to save into.");
    const files = [];
    const old = path ? idx.records.find((r) => r.path === path) : null;
    if (path && !old) throw new Error("This record was deleted or moved on GitHub. Reload the page.");

    if (!old) {
      newPath = join(parent, uniqueSlug(idx, parent, slugify(cleanTitle)));
      message = `Add: ${cleanTitle}`;
    } else if (parentOf(path) !== parent) {
      newPath = join(parent, uniqueSlug(idx, parent, lastPart(path)));
      files.push({ path: readmeFile(path), delete: true });
      message = `Move: ${cleanTitle} → ${displayPath(parent) || parent}`;
    } else {
      newPath = path;
      message = `Update: ${cleanTitle}`;
    }

    const meta = { title: cleanTitle, created: old?.created || today(), updated: today(), difficulty, status, tags: cleanTags(tags), links };
    files.push({ path: readmeFile(newPath), content: serializeReadme(meta, body) });

    const entry = { path: newPath, ...trimMeta(meta), summary: summarize(body) };
    idx.records = idx.records.filter((r) => r.path !== path && r.path !== newPath);
    idx.records.push(entry);
    readmes.set(newPath, { meta, body: String(body || "").trimEnd() });
    return { files, message, search: { set: { [newPath]: body } } };
  }, "Update record");
  if (path && path !== newPath) readmes.delete(path);
  return newPath;
}

export async function deleteRecord(path) {
  const title = getRecord(path)?.title || path;
  await commit(async (idx) => {
    const files = await github.listFiles(`${CONFIG.contentDir}/${path}/`);
    idx.records = idx.records.filter((r) => r.path !== path);
    const list = files.length ? files : [readmeFile(path)];
    return { files: list.map((f) => ({ path: f, delete: true })), search: {} };
  }, `Delete: ${title}`);
  readmes.delete(path);
}

/** Rebuild index.json from the files on GitHub (use after editing files on github.com). */
export async function rebuildIndex() {
  await commit(async (idx) => {
    const prefix = `${CONFIG.contentDir}/`;
    const files = await github.listFiles(prefix);
    const sections = [];
    const records = [];
    const all = { version: 1, records: {} };
    const read = async (file) => {
      const text = await github.readFile(file);
      const rel = file.slice(prefix.length);
      if (file.endsWith("/_section.json")) {
        const path = rel.slice(0, -"/_section.json".length);
        let meta = {};
        try {
          meta = JSON.parse(text || "{}");
        } catch {
          /* keep defaults */
        }
        sections.push({ path, name: meta.name || lastPart(path), ...(meta.icon ? { icon: meta.icon } : {}), ...(meta.color ? { color: meta.color } : {}) });
      } else if (file.endsWith("/README.md")) {
        const path = rel.slice(0, -"/README.md".length);
        const { meta, body } = parseReadme(text);
        records.push({ path, ...trimMeta({ ...meta, title: meta.title || lastPart(path), created: meta.created || today(), updated: meta.updated || meta.created || today() }), summary: summarize(body) });
        all.records[path] = searchChunks(body);
      }
    };
    const wanted = files.filter((f) => f.endsWith("/_section.json") || f.endsWith("/README.md"));
    for (let i = 0; i < wanted.length; i += 6) await Promise.all(wanted.slice(i, i + 6).map(read));
    // A folder with records but no _section.json still shows up as a section.
    for (const r of records) {
      let p = parentOf(r.path);
      while (p && !sections.some((s) => s.path === p)) {
        sections.push({ path: p, name: lastPart(p) });
        p = parentOf(p);
      }
    }
    idx.sections = sections;
    idx.records = records;
    return { files: [], search: { all } };
  }, "Rebuild index");
  readmes.clear();
}
