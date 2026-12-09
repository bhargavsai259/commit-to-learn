import { CONFIG, TRACKS, STATUSES } from "../config.js";
import * as store from "../services/store.js";
import { isOwner } from "../services/token.js";
import { summarize, formatMinutes } from "../utils/stats.js";
import { fmt } from "../utils/dates.js";
import { esc, trackBadge, statusBadge, icon, toast } from "../utils/html.js";
import { preloadMarkdown } from "../utils/markdown.js";

// Filters survive moving to a detail page and back.
const ui = { track: "All", status: "All", query: "", shown: CONFIG.pageSize };

const BAR_COLOR = { DSA: "var(--dsa)", SQL: "var(--sql)", "System Design": "var(--sd)" };

function statCard(label, value, sub, warn = false) {
  return `<div class="card stat ${warn ? "stat--warn" : ""}">
    <span class="stat__label">${esc(label)}</span>
    <span class="stat__value">${esc(value)}</span>
    <span class="stat__sub">${esc(sub)}</span>
  </div>`;
}

function trackCard(name, t) {
  const pct = t.count ? Math.round((t.solved / t.count) * 100) : 0;
  return `<div class="card track-card">
    ${trackBadge(name)}
    <div class="track-card__count"><strong>${t.count}</strong><span class="muted">entries · ${formatMinutes(t.minutes)}</span></div>
    <div class="bar" role="img" aria-label="${pct}% solved without help"><div class="bar__fill" style="width:${Math.max(pct, t.count ? 4 : 0)}%;background:${BAR_COLOR[name]}"></div></div>
    <span class="small muted">${t.solved} of ${t.count} solved without help</span>
    <span class="small muted">Easy ${t.Easy} · Medium ${t.Medium} · Hard ${t.Hard}</span>
  </div>`;
}

function reviseList(due, owner) {
  if (!due.length) return `<p class="muted small">Nothing to revise today. Nice.</p>`;
  return due
    .map(({ entry, overdue }) => {
      const when = overdue > 0 ? `<span class="overdue">${overdue} day${overdue > 1 ? "s" : ""} overdue</span>` : "due today";
      return `<div class="revise-item">
        <div class="revise-item__text">
          <a href="#/entry/${encodeURIComponent(entry.id)}" class="revise-item__title">${esc(entry.title)}</a>
          <span class="small muted">${esc(entry.track)} · ${esc(entry.topic)} · ${when}</span>
        </div>
        ${owner ? `<button type="button" class="btn btn--sm" data-revise="${esc(entry.id)}">Done</button>` : ""}
      </div>`;
    })
    .join("");
}

function filtered(entries) {
  const q = ui.query.trim().toLowerCase();
  return entries.filter(
    (e) =>
      (ui.track === "All" || e.track === ui.track) &&
      (ui.status === "All" || e.status === ui.status) &&
      (!q || [e.title, e.topic, e.keyIdea].some((v) => (v || "").toLowerCase().includes(q)))
  );
}

function tableHtml(entries) {
  const rows = filtered(entries);
  if (!rows.length) return `<p class="muted empty-row">No entries match these filters.</p>`;
  const visible = rows.slice(0, ui.shown);
  return `<div class="table-wrap">
    <table class="log-table">
      <thead><tr>
        <th>Date</th><th>Track</th><th>Topic</th><th>Title</th><th>Level</th><th>Status</th><th>Time</th><th>Key idea</th><th>Revisit</th>
      </tr></thead>
      <tbody>
        ${visible
          .map(
            (e) => `<tr data-id="${esc(e.id)}">
          <td class="muted nowrap">${fmt(e.date)}</td>
          <td>${trackBadge(e.track)}</td>
          <td>${esc(e.topic)}</td>
          <td><a class="row-link" href="#/entry/${encodeURIComponent(e.id)}">${esc(e.title)}</a></td>
          <td>${esc(e.difficulty)}</td>
          <td>${statusBadge(e.status)}</td>
          <td class="muted nowrap">${e.minutes ? formatMinutes(e.minutes) : "—"}</td>
          <td class="mono small">${esc(e.keyIdea)}</td>
          <td class="muted nowrap">${e.revisit ? fmt(e.revisit) : "Done"}</td>
        </tr>`
          )
          .join("")}
      </tbody>
    </table>
  </div>
  ${rows.length > ui.shown ? `<div class="center"><button type="button" class="btn" data-more>Load more (${rows.length - ui.shown} left)</button></div>` : ""}`;
}

function tabsHtml(entries) {
  return ["All", ...TRACKS]
    .map((t) => {
      const count = t === "All" ? entries.length : entries.filter((e) => e.track === t).length;
      return `<button type="button" class="tab ${ui.track === t ? "is-active" : ""}" data-track="${esc(t)}" aria-pressed="${ui.track === t}">${esc(t)} <span class="tab__count">${count}</span></button>`;
    })
    .join("");
}

export function render(el) {
  if (!store.isLoaded()) {
    el.innerHTML = `<p class="muted loading">Loading…</p>`;
    return;
  }
  const entries = store.getEntries();
  const owner = isOwner();
  const s = summarize(entries);

  if (!entries.length) {
    el.innerHTML = `<div class="page-head"><h1>Learning Tracker</h1><p class="muted">DSA · SQL · System Design: learning in public, one commit a day</p></div>
      <div class="card empty"><h2>No entries yet</h2>
      <p class="muted">${owner ? "Log your first problem to get started." : "Check back soon."}</p>
      ${owner ? `<a class="btn btn--primary" href="#/new">${icon.plus} Add your first entry</a>` : ""}</div>`;
    return;
  }

  el.innerHTML = `
    <div class="page-head">
      <h1>Learning Tracker</h1>
      <p class="muted">DSA · SQL · System Design: learning in public, one commit a day</p>
    </div>

    <section class="grid-stats">
      ${statCard("Current streak", `${s.streak.current} day${s.streak.current === 1 ? "" : "s"}`, `Best: ${s.streak.best} days`)}
      ${statCard("Entries logged", s.total, `${s.solvedSelf} solved on your own`)}
      ${statCard("Time this week", formatMinutes(s.weekMinutes), `Goal: ${formatMinutes(CONFIG.weeklyGoalMinutes)}`)}
      ${statCard("Revise today", s.due.length, s.overdueCount ? `${s.overdueCount} overdue` : "All on time", s.due.length > 0)}
    </section>

    <section class="split">
      <div class="split__main grid-tracks">${TRACKS.map((t) => trackCard(t, s.byTrack[t])).join("")}</div>
      <div class="split__side card">
        <h2 class="h3">Revise today</h2>
        <div class="revise-list">${reviseList(s.due, owner)}</div>
      </div>
    </section>

    <section class="card log">
      <div class="log__toolbar">
        <div class="tabs" id="track-tabs">${tabsHtml(entries)}</div>
        <div class="log__filters">
          <label class="search">${icon.search}<span class="sr-only">Search</span>
            <input type="search" id="search" placeholder="Search topic or title" value="${esc(ui.query)}">
          </label>
          <label class="select-wrap"><span class="sr-only">Status</span>
            <select id="status-filter">
              <option value="All">All statuses</option>
              ${STATUSES.map((st) => `<option ${ui.status === st ? "selected" : ""}>${esc(st)}</option>`).join("")}
            </select>
          </label>
        </div>
      </div>
      <div id="log-table">${tableHtml(entries)}</div>
    </section>`;

  const tableEl = el.querySelector("#log-table");
  const tabsEl = el.querySelector("#track-tabs");
  const redrawTable = () => (tableEl.innerHTML = tableHtml(entries));

  tabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-track]");
    if (!btn) return;
    ui.track = btn.dataset.track;
    ui.shown = CONFIG.pageSize;
    tabsEl.innerHTML = tabsHtml(entries);
    redrawTable();
  });

  el.querySelector("#search").addEventListener("input", (e) => {
    ui.query = e.target.value;
    ui.shown = CONFIG.pageSize;
    redrawTable();
  });

  el.querySelector("#status-filter").addEventListener("change", (e) => {
    ui.status = e.target.value;
    ui.shown = CONFIG.pageSize;
    redrawTable();
  });

  tableEl.addEventListener("click", (e) => {
    if (e.target.closest("[data-more]")) {
      ui.shown += CONFIG.pageSize;
      redrawTable();
      return;
    }
    // Whole row is clickable, not just the title.
    const row = e.target.closest("tr[data-id]");
    if (row && !e.target.closest("a")) location.hash = `#/entry/${encodeURIComponent(row.dataset.id)}`;
  });

  // Start loading the note and markdown tools before the click lands.
  tableEl.addEventListener("mouseover", (e) => {
    const row = e.target.closest("tr[data-id]");
    if (!row || row.dataset.prefetched) return;
    row.dataset.prefetched = "1";
    const entry = store.getEntry(row.dataset.id);
    if (entry?.notesFile) {
      store.prefetchNote(entry);
      preloadMarkdown();
    }
  });

  el.querySelectorAll("[data-revise]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      btn.textContent = "Saving…";
      try {
        await store.markRevised(btn.dataset.revise);
        toast("Revision saved. Next one scheduled.", "success");
        render(el);
      } catch (err) {
        toast(err.message, "error");
        btn.disabled = false;
        btn.textContent = "Done";
      }
    })
  );
}
