// A record is a README.md with a small header ("front matter") on top:
//
//   ---
//   title: "Customers Who Never Order"
//   created: 2026-12-10
//   updated: 2026-12-10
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

export function serializeReadme({ title, created, updated, links = [] }, body) {
  const lines = ["---", `title: ${q(title)}`, `created: ${created}`, `updated: ${updated}`];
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
  const meta = { title: "", created: "", updated: "", links: [] };
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { meta, body: src.trim() };

  let inLinks = false;
  let current = null;
  for (const line of m[1].split("\n")) {
    if (!line.trim()) continue;
    const top = line.match(/^([a-zA-Z_]+):\s*(.*)$/);
    if (top) {
      inLinks = top[1] === "links";
      if (!inLinks) meta[top[1]] = unquote(top[2]);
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
  return { meta, body: src.slice(m[0].length).replace(/^\n+/, "").trimEnd() };
}

/** Plain-text preview of markdown, for lists and search. */
export function summarize(md, max = 160) {
  const text = String(md || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^>\s*\[![A-Z]+\]\s*$/gm, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^[#>\-*+|\s]+|[*_`~|]/gm, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? text.slice(0, max - 1).trimEnd() + "…" : text;
}
