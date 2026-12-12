// A record is a README.md with a small header ("front matter") on top:
//
//   ---
//   title: "Customers Who Never Order"
//   created: 2026-12-10
//   updated: 2026-12-10
//   difficulty: easy                 (optional: easy, medium, hard)
//   status: needs-revision           (optional: learning, needs-revision, done)
//   tags: ["joins", "anti-join"]     (optional)
//   links:
//     - url: "https://leetcode.com/problems/customers-who-never-order/"
//       title: "183. Customers Who Never Order"
//   ---
//
//   Your notes, as markdown.
//
// GitHub shows the header as a small table at the top of the README.

const q = (s) => JSON.stringify(String(s ?? "")); // a JSON string is also a valid YAML string

function unquote(v) {
  const t = v.trim();
  if (t.startsWith('"')) {
    try {
      return JSON.parse(t);
    } catch {
      return t.slice(1, -1);
    }
  }
  if (t.startsWith("'") && t.endsWith("'")) return t.slice(1, -1).replace(/''/g, "'");
  return t;
}

export const DIFFICULTIES = ["easy", "medium", "hard"];
export const STATUSES = ["learning", "needs-revision", "done"];

/** "Window Functions " -> "window-functions". Tags are lowercase words joined by dashes. */
export const cleanTag = (t) =>
  String(t || "").toLowerCase().trim().replace(/^#+/, "").replace(/[^a-z0-9+.#\s-]/g, "").replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

export function cleanTags(list) {
  const out = [];
  for (const t of list || []) {
    const c = cleanTag(t);
    if (c && !out.includes(c)) out.push(c);
  }
  return out;
}

/** tags: ["a", "b"]  or  tags: [a, b]  or  tags: a, b */
function parseList(v) {
  const t = v.trim();
  if (t.startsWith("[")) {
    try {
      return JSON.parse(t);
    } catch {
      return t.slice(1, -1).split(",").map(unquote);
    }
  }
  return t ? t.split(",").map(unquote) : [];
}

export function serializeReadme({ title, created, updated, difficulty, status, tags = [], links = [] }, body) {
  const lines = ["---", `title: ${q(title)}`, `created: ${created}`, `updated: ${updated}`];
  if (DIFFICULTIES.includes(difficulty)) lines.push(`difficulty: ${difficulty}`);
  if (STATUSES.includes(status)) lines.push(`status: ${status}`);
  const t = cleanTags(tags);
  if (t.length) lines.push(`tags: [${t.map(q).join(", ")}]`);
  if (links.length) {
    lines.push("links:");
    for (const l of links) {
      lines.push(`  - url: ${q(l.url)}`);
      if (l.title) lines.push(`    title: ${q(l.title)}`);
    }
  }
  lines.push("---", "");
  const text = String(body || "").replace(/\s+$/, "");
  return lines.join("\n") + "\n" + (text ? text + "\n" : "");
}

export function parseReadme(text) {
  const src = String(text || "").replace(/\r\n/g, "\n");
  const meta = { title: "", created: "", updated: "", difficulty: "", status: "", tags: [], links: [] };
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { meta, body: src.trim() };

  let inLinks = false;
  let current = null;
  for (const line of m[1].split("\n")) {
    if (!line.trim()) continue;
    const top = line.match(/^([a-zA-Z_]+):\s*(.*)$/);
    if (top) {
      inLinks = top[1] === "links";
      if (top[1] === "tags") meta.tags = parseList(top[2]);
      else if (!inLinks) meta[top[1]] = unquote(top[2]);
      continue;
    }
    if (!inLinks) continue;
    const item = line.match(/^\s*-\s+(?:(url|title):\s*)?(.*)$/);
    if (item) {
      current = { url: "", title: "" };
      meta.links.push(current);
      current[item[1] || "url"] = unquote(item[2]);
      continue;
    }
    const prop = line.match(/^\s+(url|title):\s*(.*)$/);
    if (prop && current) current[prop[1]] = unquote(prop[2]);
  }
  meta.links = meta.links.filter((l) => l.url);
  meta.tags = cleanTags(meta.tags);
  if (!DIFFICULTIES.includes(meta.difficulty)) meta.difficulty = "";
  if (!STATUSES.includes(meta.status)) meta.status = "";
  return { meta, body: src.slice(m[0].length).replace(/^\n+/, "").trimEnd() };
}

/** Plain-text preview of markdown, for lists and search. */
export function summarize(md, max = 160) {
  const text = String(md || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^>\s*\[![A-Z]+\]\s*$/gm, " ")
    .replace(/^(\s*[-*+]\s+)\[[ xX]\]\s/gm, "$1") // checklist boxes
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^[#>\-*+|\s]+|[*_`~|]/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? text.slice(0, max - 1).trimEnd() + "…" : text;
}

/**
 * Splits a note into searchable pieces: one per heading, with plain text.
 * [{ h: "5. Why use chunk overlap?", id: "5-why-use-chunk-overlap", x: "So a sentence cut at..." }]
 * The first piece (text before any heading) has h: "".
 */
export function searchChunks(md, maxPerChunk = 600) {
  const chunks = [{ h: "", x: "" }];
  let inCode = false;
  for (const line of String(md || "").split("\n")) {
    if (/^\s*(```|~~~)/.test(line)) {
      inCode = !inCode; // keep the code itself searchable, drop the fence line
      continue;
    }
    const m = !inCode && line.match(/^#{1,4}\s+(.+?)\s*#*\s*$/);
    if (m) chunks.push({ h: plain(m[1]), x: "" });
    else chunks[chunks.length - 1].x += line + "\n";
  }
  return chunks
    .map((c) => ({ h: c.h, x: summarize(c.x, maxPerChunk) }))
    .filter((c) => c.h || c.x);
}

const plain = (s) => String(s).replace(/[*_`~]/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").trim();
