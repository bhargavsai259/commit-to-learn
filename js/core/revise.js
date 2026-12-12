// Spaced revision, kept in this browser (localStorage).
//
// Click "Mark as revised" on a note and it comes back after 1, 3, 7, 21, then 60 days.
// If you pressed "Again" on any question, it starts over at 1 day.
// A note you have never marked doesn't show up as due.
//
// ctl_revise_v1 = { "<record path>": { stage: 0-4, last: "2026-12-12", due: "2026-12-13", count: 3 } }

const KEY = "ctl_revise_v1";
export const INTERVALS = [1, 3, 7, 21, 60];

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch {
    return {};
  }
}
function write(all) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage full or blocked */
  }
}

const dayString = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const todayString = () => dayString(new Date());
function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dayString(d);
}
/** Whole days from `a` to `b` (YYYY-MM-DD). */
export function daysBetween(a, b) {
  return Math.round((Date.parse(b + "T00:00:00") - Date.parse(a + "T00:00:00")) / 86400000);
}

export const getRevision = (path) => read()[path] || null;

/** Record a revision. `remembered` false (you pressed Again somewhere) starts the schedule over. */
export function markRevised(path, remembered = true) {
  const all = read();
  const prev = all[path];
  const stage = !prev ? 0 : remembered ? Math.min(prev.stage + 1, INTERVALS.length - 1) : 0;
  all[path] = { stage, last: todayString(), due: addDays(INTERVALS[stage]), count: (prev?.count || 0) + 1 };
  write(all);
  return all[path];
}

/** Forget a note's schedule. */
export function clearRevision(path) {
  const all = read();
  delete all[path];
  write(all);
}

/** Notes due today or overdue, most overdue first: [{ path, stage, last, due, overdue }]. */
export function dueList(existingPaths) {
  const today = todayString();
  const keep = existingPaths ? new Set(existingPaths) : null;
  return Object.entries(read())
    .filter(([path, r]) => r.due <= today && (!keep || keep.has(path)))
    .map(([path, r]) => ({ path, ...r, overdue: daysBetween(r.due, today) }))
    .sort((a, b) => b.overdue - a.overdue || a.path.localeCompare(b.path));
}

/** How many notes you marked as revised in the last 7 days. */
export function revisedThisWeek() {
  const today = todayString();
  return Object.values(read()).filter((r) => daysBetween(r.last, today) < 7).length;
}

/** "today", "yesterday", "3 days ago" */
export function ago(day) {
  const n = daysBetween(day, todayString());
  return n <= 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`;
}
/** "tomorrow", "in 3 days" */
export function inDays(day) {
  const n = daysBetween(todayString(), day);
  return n <= 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`;
}
