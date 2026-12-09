// Works out a short label for a link from its website.

const SITES = [
  { test: (h) => h.endsWith("leetcode.com"), label: "LeetCode", kind: "leetcode" },
  { test: (h) => h.endsWith("youtube.com") || h === "youtu.be", label: "YouTube", kind: "youtube" },
  { test: (h) => h.endsWith("github.com"), label: "GitHub", kind: "github" },
  { test: (h) => h.endsWith("neetcode.io"), label: "NeetCode", kind: "neetcode" },
  { test: (h) => h.endsWith("geeksforgeeks.org"), label: "GfG", kind: "gfg" },
  { test: (h) => h.endsWith("hackerrank.com"), label: "HackerRank", kind: "hackerrank" },
  { test: (h) => h.endsWith("stackoverflow.com"), label: "Q&A", kind: "qa" },
  {
    test: (h) =>
      h.startsWith("docs.") ||
      ["developer.mozilla.org", "www.postgresql.org", "postgresql.org", "dev.mysql.com", "learn.microsoft.com"].includes(h),
    label: "Docs",
    kind: "docs",
  },
];

export function describeLink(url) {
  let host = "";
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return { label: "Link", kind: "other", domain: url };
  }
  const domain = host.replace(/^www\./, "");
  const site = SITES.find((s) => s.test(host));
  return site ? { label: site.label, kind: site.kind, domain } : { label: "Article", kind: "article", domain };
}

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
