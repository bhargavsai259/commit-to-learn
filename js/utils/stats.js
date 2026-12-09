import { TRACKS } from "../config.js";
import { todayISO, startOfWeek, daysBetween, streaks } from "./dates.js";

export function formatMinutes(min) {
  const m = Math.round(min || 0);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h}h ${r}m` : `${h}h`;
}

/** All numbers the home page needs, worked out in one pass. */
export function summarize(entries) {
  const today = todayISO();
  const weekStart = startOfWeek(today);

  const byTrack = Object.fromEntries(
    TRACKS.map((t) => [t, { count: 0, minutes: 0, solved: 0, Easy: 0, Medium: 0, Hard: 0 }])
  );

  let weekMinutes = 0;
  let solvedSelf = 0;

  for (const e of entries) {
    const t = byTrack[e.track];
    if (t) {
      t.count++;
      t.minutes += e.minutes || 0;
      if (e.status === "Solved") t.solved++;
      if (t[e.difficulty] !== undefined) t[e.difficulty]++;
    }
    if (e.status === "Solved") solvedSelf++;
    if (e.date >= weekStart && e.date <= today) weekMinutes += e.minutes || 0;
    for (const r of e.revisions || []) {
      if (r.date >= weekStart && r.date <= today) weekMinutes += r.minutes || 0;
    }
  }

  const due = entries
    .filter((e) => e.revisit && e.revisit <= today)
    .sort((a, b) => a.revisit.localeCompare(b.revisit))
    .map((e) => ({ entry: e, overdue: daysBetween(e.revisit, today) }));

  return {
    total: entries.length,
    solvedSelf,
    weekMinutes,
    due,
    overdueCount: due.filter((d) => d.overdue > 0).length,
    byTrack,
    streak: streaks(entries),
  };
}
