import { CONFIG, REVISIT_STEPS } from "../config.js";
import * as store from "../services/store.js";
import { isOwner } from "../services/token.js";
import { fmt, addDays, todayISO, daysBetween } from "../utils/dates.js";
import { formatMinutes } from "../utils/stats.js";
import { describeLink } from "../utils/links.js";
import { renderMarkdown } from "../utils/markdown.js";
import { esc, safeUrl, trackBadge, statusBadge, chip, icon, toast } from "../utils/html.js";
import { go } from "../router.js";

function timeline(entry) {
  const items = [
    { when: `${fmt(entry.date)} · first try`, what: `${entry.status}${entry.minutes ? ` in ${formatMinutes(entry.minutes)}` : ""}`, kind: "done" },
  ];
  (entry.revisions || []).forEach((r, i) =>
    items.push({ when: `${fmt(r.date)} · revision ${i + 1}`, what: r.result || "Revised", kind: "done" })
  );

  if (entry.revisit) {
    const today = todayISO();
    const diff = daysBetween(today, entry.revisit);
    const n = (entry.revisions || []).length;
    items.push({
      when: `${fmt(entry.revisit)} · revision ${n + 1}`,
      what: diff < 0 ? `${-diff} day${diff === -1 ? "" : "s"} overdue` : diff === 0 ? "Due today" : `Due in ${diff} day${diff === 1 ? "" : "s"}`,
      kind: diff <= 0 ? "due" : "next",
    });
    // Later planned revisions, if each one is done on time.
    let d = entry.revisit;
    for (let k = n + 1; k < REVISIT_STEPS.length; k++) {
      d = addDays(d, REVISIT_STEPS[k]);
      items.push({ when: `${fmt(d)} · revision ${k + 1}`, what: "Upcoming", kind: "later" });
    }
  } else if ((entry.revisions || []).length) {
    items.push({ when: "Schedule complete", what: "All revisions done", kind: "done" });
  }

  return items
    .map(
      (it) => `<li class="timeline__item timeline__item--${it.kind}">
        <span class="timeline__dot" aria-hidden="true"></span>
        <div><div class="timeline__when">${esc(it.when)}</div><div class="small muted">${esc(it.what)}</div></div>
      </li>`
    )
    .join("");
}

function linksHtml(links) {
  if (!links?.length) return `<p class="small muted">No links yet.</p>`;
  return links
    .map((l) => {
      const d = describeLink(l.url);
      return `<a class="link-card" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">
        <span class="site-tag site-tag--${d.kind}">${esc(d.label)}</span>
        <span class="link-card__text"><span class="link-card__title">${esc(l.title || l.url)}</span><span class="small muted">${esc(d.domain)}</span></span>
      </a>`;
    })
    .join("");
}

/** Ask, then delete the entry and go back to the list. */
export async function confirmDelete(entry, btn) {
  const ok = confirm(
    `Delete "${entry.title}"?\n\nThis removes the entry${entry.notesFile ? " and its notes file" : ""} in one commit. ` +
      `You can still get it back from the repo's commit history on GitHub.`
  );
  if (!ok) return;
  const label = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = "Deleting…";
  try {
    await store.deleteEntry(entry.id);
    toast("Entry deleted.", "success");
    go("#/");
  } catch (err) {
    toast(`Could not delete: ${err.message}`, "error");
    btn.disabled = false;
    btn.innerHTML = label;
  }
}

export async function render(el, id) {
  const entry = store.getEntry(id);
  if (!entry) {
    el.innerHTML = store.isLoaded()
      ? `<div class="card empty"><h2>Entry not found</h2><p class="muted">It may have been renamed or removed.</p><a class="btn" href="#/">${icon.back} All entries</a></div>`
      : `<p class="muted loading">Loading…</p>`;
    return;
  }

  const owner = isOwner();
  const list = store.getEntries();
  const idx = list.findIndex((e) => e.id === id);
  const newer = list[idx - 1];
  const older = list[idx + 1];
  const ghUrl = `https://github.com/${CONFIG.owner}/${CONFIG.repo}/blob/${CONFIG.branch}/${entry.notesFile || CONFIG.dataPath}`;

  el.innerHTML = `
    <nav class="detail-nav">
      <a href="#/" class="back-link">${icon.back} All entries</a>
      <div class="detail-nav__actions">
        ${older ? `<a class="btn btn--sm" href="#/entry/${encodeURIComponent(older.id)}">← Previous</a>` : ""}
        ${newer ? `<a class="btn btn--sm" href="#/entry/${encodeURIComponent(newer.id)}">Next →</a>` : ""}
        ${owner ? `<a class="btn btn--primary btn--sm" href="#/entry/${encodeURIComponent(entry.id)}/edit">${icon.edit} Edit</a>` : ""}
        ${owner ? `<button type="button" class="btn btn--danger btn--sm" id="delete-btn">${icon.trash} Delete</button>` : ""}
      </div>
    </nav>

    <header class="card detail-head">
      <div class="badges">${trackBadge(entry.track)} ${chip(entry.topic)} ${chip(entry.difficulty)} ${statusBadge(entry.status)}</div>
      <h1 class="detail-head__title">${esc(entry.title)}</h1>
      <p class="muted">${fmt(entry.date, true)}${entry.minutes ? ` · ${formatMinutes(entry.minutes)}` : ""}${entry.revisit ? ` · next revisit ${fmt(entry.revisit)}` : ""}</p>
      ${
        entry.keyIdea
          ? `<div class="key-idea">${icon.bulb}<div><span class="key-idea__label">Key idea</span><p>${esc(entry.keyIdea)}</p></div></div>`
          : ""
      }
    </header>

    <div class="split split--detail">
      <article class="card split__main notes">
        <div class="notes__head">
          <span class="small strong muted">Notes</span>
          ${entry.notesFile ? `<span class="mono small muted">${esc(entry.notesFile)}</span>` : ""}
        </div>
        <div class="markdown" id="notes-body">${entry.notesFile ? `<p class="muted">Loading notes…</p>` : `<p class="muted">No notes yet.${owner ? ` <a href="#/entry/${encodeURIComponent(entry.id)}/edit">Add some</a>.` : ""}</p>`}</div>
      </article>

      <aside class="split__side stack">
        <section class="card stack-sm"><h2 class="h3">Links</h2>${linksHtml(entry.links)}</section>
        <section class="card stack-sm"><h2 class="h3">Revision history</h2><ol class="timeline">${timeline(entry)}</ol></section>
        <section class="card stack-sm small">
          <h2 class="h3">Details</h2>
          <div class="kv"><span class="muted">Logged</span><span>${fmt(entry.date, true)}</span></div>
          <div class="kv"><span class="muted">Time spent</span><span>${entry.minutes ? formatMinutes(entry.minutes) : "—"}</span></div>
          <div class="kv"><span class="muted">Last updated</span><span>${entry.updatedAt ? new Date(entry.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "—"}</span></div>
          <a href="${esc(ghUrl)}" target="_blank" rel="noopener noreferrer">View on GitHub</a>
        </section>
      </aside>
    </div>`;

  el.querySelector("#delete-btn")?.addEventListener("click", (e) => confirmDelete(entry, e.currentTarget));

  if (entry.notesFile) {
    const body = el.querySelector("#notes-body");
    try {
      const md = await store.getNote(entry);
      if (!body.isConnected) return; // user already moved on
      if (!md.trim()) body.innerHTML = `<p class="muted">No notes yet.</p>`;
      else await renderMarkdown(body, md);
    } catch (err) {
      console.error(err);
      if (body.isConnected) body.innerHTML = `<p class="error">Could not load the notes (${esc(err.message)}).</p>`;
    }
  }
}
