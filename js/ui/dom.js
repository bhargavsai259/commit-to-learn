// Small helpers for building HTML safely.

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Escape any value before putting it into HTML. */
export const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

/** Only allow http(s) links; anything else becomes "#". */
export function safeUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "#";
  } catch {
    return "#";
  }
}

export function slugify(text) {
  return String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
}

/** Path segments are slugs, so they are safe in a hash route. */
export const href = {
  home: () => "#/",
  section: (path) => `#/c/${path}`,
  record: (path) => `#/r/${path}`,
  newRecord: (parent) => (parent ? `#/new/${parent}` : "#/new"),
  edit: (path) => `#/edit/${path}`,
  help: () => "#/help",
  tag: (tag) => `#/t/${encodeURIComponent(tag)}`,
  tags: () => "#/t",
  revise: (path) => `#/r/${path}@revise`,
};

// ---------- difficulty, status and tag labels ----------

const STATUS_LABEL = { learning: "Learning", "needs-revision": "Needs revision", done: "Done" };
export const statusLabel = (s) => STATUS_LABEL[s] || s;

/** Small coloured labels for a record. `links: false` makes tags plain text (inside another link). */
export function recordPills(r, { links = true, max = 99 } = {}) {
  const out = [];
  if (r.difficulty) out.push(`<span class="pill pill--${esc(r.difficulty)}">${esc(r.difficulty)}</span>`);
  if (r.status) out.push(`<span class="pill pill--${esc(r.status)}">${esc(statusLabel(r.status))}</span>`);
  const tags = r.tags || [];
  for (const t of tags.slice(0, max)) {
    out.push(links ? `<a class="pill pill--tag" href="${href.tag(t)}">#${esc(t)}</a>` : `<span class="pill pill--tag">#${esc(t)}</span>`);
  }
  if (tags.length > max) out.push(`<span class="pill pill--tag">+${tags.length - max}</span>`);
  return out.join("");
}

export const icon = (name, extra = "") => `<i class="ti ti-${esc(name)} ${extra}" aria-hidden="true"></i>`;

export const sectionIcon = (s, depth = 0) => s?.icon || (depth === 0 ? "folder" : "folder");
export const colorClass = (s) => (s?.color ? `col-${s.color}` : "");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function formatDate(iso, { year = "auto" } = {}) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return iso;
  const showYear = year === true || (year === "auto" && y !== new Date().getFullYear());
  return `${MONTHS[m - 1]} ${d}${showYear ? `, ${y}` : ""}`;
}

// ---------- links ----------

const SITES = [
  { test: (h) => h.endsWith("leetcode.com"), icon: "brand-leetcode", name: "LeetCode" },
  { test: (h) => h.endsWith("youtube.com") || h === "youtu.be", icon: "brand-youtube", name: "YouTube" },
  { test: (h) => h.endsWith("github.com"), icon: "brand-github", name: "GitHub" },
  { test: (h) => h.endsWith("geeksforgeeks.org"), icon: "code", name: "GfG" },
  { test: (h) => h.endsWith("hackerrank.com"), icon: "code", name: "HackerRank" },
  { test: (h) => h.endsWith("neetcode.io"), icon: "code", name: "NeetCode" },
  { test: (h) => h.endsWith("stackoverflow.com"), icon: "brand-stackoverflow", name: "Stack Overflow" },
  { test: (h) => h.endsWith("medium.com"), icon: "brand-medium", name: "Medium" },
  { test: (h) => h.endsWith("wikipedia.org"), icon: "brand-wikipedia", name: "Wikipedia" },
];

const titleCase = (s) =>
  s.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim().replace(/\b\w/g, (c) => c.toUpperCase());

/** Accepts "https://…" or "leetcode.com/…" and returns a full URL, or null. */
export function normalizeUrl(text) {
  const t = String(text || "").trim();
  if (!t) return null;
  const withScheme = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try {
    const u = new URL(withScheme);
    return u.hostname.includes(".") ? u.href : null;
  } catch {
    return null;
  }
}

/** Works out an icon and a readable label for a link, from the address alone. */
export function describeLink(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return { icon: "link", label: url, domain: url };
  }
  const host = u.hostname.toLowerCase();
  const domain = host.replace(/^www\./, "");
  const site = SITES.find((s) => s.test(host));
  const parts = u.pathname.split("/").filter(Boolean);
  let label = "";
  if (site?.name === "LeetCode") {
    const i = parts.indexOf("problems");
    if (i >= 0 && parts[i + 1]) label = titleCase(parts[i + 1]);
  } else if (site?.name === "GitHub" && parts.length >= 2) {
    label = `${parts[0]}/${parts[1]}`;
  } else if (parts.length) {
    const last = decodeURIComponent(parts[parts.length - 1]).replace(/\.(html?|php|aspx?)$/i, "");
    if (!/^[\d]+$/.test(last) && last.length < 80 && !/^watch$/i.test(last)) label = titleCase(last);
  }
  const prefix = site?.name || domain;
  return { icon: site?.icon || "link", label: label ? `${prefix} · ${label}` : prefix, domain };
}

export function linkChip(link, { removable = false, index = 0 } = {}) {
  const d = describeLink(link.url);
  const text = link.title || d.label;
  if (removable) {
    return `<span class="chip" title="${esc(link.url)}">${icon(d.icon)}<span>${esc(text)}</span><button type="button" data-remove-link="${index}" aria-label="Remove link">${icon("x")}</button></span>`;
  }
  return `<a class="chip" href="${esc(safeUrl(link.url))}" target="_blank" rel="noopener noreferrer" title="${esc(link.url)}">${icon(d.icon)}<span>${esc(text)}</span>${icon("arrow-up-right")}</a>`;
}

// ---------- toast ----------

let toastTimer;
export function toast(message, type = "info") {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.className = `toast toast--${type}`;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.hidden = true), type === "error" ? 6500 : 3000);
}

/** Turn a thrown error into a short sentence for the person. */
export function errorText(err) {
  if (!err) return "Something went wrong.";
  if (err instanceof TypeError && /fetch/i.test(err.message)) return "Couldn't reach GitHub. Check your connection and try again.";
  return err.message || String(err);
}
