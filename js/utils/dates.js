import { REVISIT_STEPS } from "../config.js";

const pad = (n) => String(n).padStart(2, "0");

/** Local date as YYYY-MM-DD (not UTC, so it matches your day in India). */
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISO(new Date());

export function parseISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso, days) {
  const d = parseISO(iso);
  d.setDate(d.getDate() + days);
  return toISO(d);
}

/** Whole days from a to b (b - a). */
export const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);

export function fmt(iso, withYear = false) {
  if (!iso) return "—";
  return parseISO(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

/** Monday of the week that contains iso. */
export function startOfWeek(iso) {
  const d = parseISO(iso);
  const shift = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - shift);
  return toISO(d);
}

/** Next revisit date after `doneCount` revisions, or null when the schedule is finished. */
export function nextRevisit(fromIso, doneCount) {
  return doneCount < REVISIT_STEPS.length ? addDays(fromIso, REVISIT_STEPS[doneCount]) : null;
}

/** Current and best streak, counting days with a new entry or a revision. */
export function streaks(entries) {
  const days = new Set();
  for (const e of entries) {
    days.add(e.date);
    for (const r of e.revisions || []) days.add(r.date);
  }
  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const d of sorted) {
    run = prev && daysBetween(prev, d) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }

  let current = 0;
  let cursor = todayISO();
  if (!days.has(cursor)) cursor = addDays(cursor, -1); // today not logged yet: streak is still alive
  while (days.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }
  return { current, best };
}
