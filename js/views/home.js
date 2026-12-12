// Home: every category as a card, plus recently updated records.

import * as store from "../core/store.js";
import { isOwner } from "../core/token.js";
import { esc, icon, href, colorClass, sectionIcon, formatDate, toast, errorText, recordPills } from "../ui/dom.js";
import { dueList, revisedThisWeek, ago, INTERVALS } from "../core/revise.js";
import { addSectionDialog, confirmDialog } from "../ui/dialogs.js";
import { go } from "../router.js";

export function recordRow(r, { showPath = false } = {}) {
  const where = showPath ? store.displayPath(store.parentOf(r.path)) : "";
  const pills = recordPills(r, { links: false, max: 3 });
  return `
    <a class="row" href="${href.record(r.path)}" data-difficulty="${esc(r.difficulty || "")}" data-status="${esc(r.status || "")}">
      ${icon("file-text", "row__icon")}
      <div class="row__main">
        <div class="row__title">${esc(r.title)}${pills ? `<span class="pills pills--inline">${pills}</span>` : ""}</div>
        <div class="row__sub">${esc(where ? `${where}${r.summary ? " · " + r.summary : ""}` : r.summary || "No notes yet")}</div>
      </div>
      <div class="row__meta">
        ${r.links?.length ? `<span title="Links">${icon("link")} ${r.links.length}</span>` : ""}
        <span title="Last updated">${esc(formatDate(r.updated))}</span>
      </div>
    </a>`;
}

export function sectionCard(s) {
  const subs = store.childSections(s.path);
  const records = store.countRecords(s.path);
  const preview = [...subs.map((x) => ({ i: "folder", t: x.name })), ...store.childRecords(s.path).map((x) => ({ i: "file-text", t: x.title }))].slice(0, 3);
  return `
    <a class="card ${colorClass(s)}" href="${href.section(s.path)}">
      <div class="card__top">
        <span class="badge-icon">${icon(sectionIcon(s))}</span>
        <div>
          <div class="card__title">${esc(s.name)}</div>
          <div class="card__meta">${records} record${records === 1 ? "" : "s"}${subs.length ? ` · ${subs.length} subsection${subs.length === 1 ? "" : "s"}` : ""}</div>
        </div>
      </div>
      ${preview.length ? `<ul class="card__list">${preview.map((p) => `<li>${icon(p.i)} ${esc(p.t)}</li>`).join("")}</ul>` : `<div class="card__meta">Empty</div>`}
    </a>`;
}

export async function render(el) {
  if (!store.isLoaded()) {
    el.innerHTML = `<div class="page"><p class="muted">Loading…</p></div>`;
    return;
  }
  const owner = isOwner();
  const cats = store.childSections("");
  const recent = store.recentRecords(8);
  const total = store.allRecords().length;
  const due = dueList(store.allRecords().map((r) => r.path));
  const week = revisedThisWeek();
  const stageName = (n) => ["1st", "2nd", "3rd", "4th", "5th"][n] || `${n + 1}th`;
  const dueRow = (d) => {
    const r = store.getRecord(d.path);
    return `
      <div class="row row--due">
        ${icon("history", "row__icon")}
        <a class="row__main" href="${href.record(r.path)}">
          <div class="row__title">${esc(r.title)}</div>
          <div class="row__sub">${esc(store.displayPath(store.parentOf(r.path)))} · last revised ${esc(ago(d.last))}</div>
        </a>
        <div class="row__meta row__meta--due">
          ${d.overdue > 0 ? `<span class="pill pill--overdue">overdue ${d.overdue} day${d.overdue === 1 ? "" : "s"}</span>` : `<span class="pill pill--accent" title="Revisions are spaced ${INTERVALS.join(", ")} days apart">${stageName(d.count || 1)} review</span>`}
          <a class="btn btn--sm btn--primary" href="${href.revise(r.path)}">${icon("cards")} Revise</a>
        </div>
      </div>`;
  };

  el.innerHTML = `
    <div class="page page--wide">
      <div class="page-head">
        <div class="page-head__main">
          <h1 class="page-title">My learning notes</h1>
          <div class="stats">
            <span><b>${cats.length}</b>categor${cats.length === 1 ? "y" : "ies"}</span>
            <span><b>${store.allSections().length - cats.length}</b>subsections</span>
            <span><b>${total}</b>record${total === 1 ? "" : "s"}</span>
            ${due.length ? `<span class="stat--due"><b>${due.length}</b>due today</span>` : ""}
            ${week ? `<span><b>${week}</b>revised this week</span>` : ""}
          </div>
        </div>
        ${owner ? `
        <div class="page-actions">
          <div class="menu">
            <button type="button" class="btn btn--sm btn--ghost" data-menu aria-label="More actions">${icon("dots")}</button>
            <div class="menu__list" hidden>
              <button type="button" class="menu__item" data-rebuild>${icon("refresh")} Rebuild index from GitHub</button>
            </div>
          </div>
          <button type="button" class="btn btn--sm" data-add-category>${icon("folder-plus")} New category</button>
        </div>` : ""}
      </div>

      ${due.length ? `
        <h2 class="section-label" style="margin-top:8px">Due for revision today</h2>
        <div class="rows">${due.map(dueRow).join("")}</div>
        <h2 class="section-label">Categories</h2>` : ""}

      ${cats.length ? `
        <div class="cards">
          ${cats.map(sectionCard).join("")}
          ${owner ? `<button type="button" class="card card--add" data-add-category>${icon("plus")} New category</button>` : ""}
        </div>`
      : `
        <div class="empty">
          ${icon("folders")}
          <h2>Start your first category</h2>
          <p>${owner ? "Categories hold your subsections and records, like SQL or System design." : "Nothing has been published yet."}</p>
          ${owner ? `<button type="button" class="btn btn--primary" data-add-category>${icon("plus")} New category</button>`
            : `<p class="faint">Owner? Click <strong>Unlock</strong> at the top and paste your token.</p>`}
        </div>`}

      ${recent.length ? `
        <h2 class="section-label">Recently updated</h2>
        <div class="rows">${recent.map((r) => recordRow(r, { showPath: true })).join("")}</div>` : ""}

      ${total && !due.length && !week ? `
        <p class="hint">${icon("bulb")} Open a note and click <strong>Mark as revised</strong>. It comes back here when it's due (after 1, 3, 7, 21, then 60 days).</p>` : ""}

      ${store.allTags().length ? `
        <h2 class="section-label">Tags</h2>
        <div class="pills">${store.allTags().slice(0, 30).map((t) => `<a class="pill pill--tag" href="${href.tag(t.tag)}">#${esc(t.tag)} <span class="faint">${t.count}</span></a>`).join("")}</div>` : ""}
    </div>`;

  el.querySelectorAll("[data-add-category]").forEach((b) =>
    b.addEventListener("click", async () => {
      const path = await addSectionDialog("");
      if (path) go(href.section(path));
    })
  );
  wireMenu(el);
  el.querySelector("[data-rebuild]")?.addEventListener("click", () =>
    confirmDialog({
      title: "Rebuild the index?",
      message: "Reads every folder under <code>content/</code> on GitHub and rewrites <code>index.json</code>. Use this after adding or editing files directly on github.com.",
      confirmLabel: "Rebuild",
      danger: false,
      onConfirm: async () => {
        await store.rebuildIndex();
        toast("Index rebuilt", "success");
        return true;
      },
    }).catch((err) => toast(errorText(err), "error"))
  );
}

/** Opens and closes a "⋯" menu inside `root`. */
export function wireMenu(root) {
  root.querySelectorAll(".menu").forEach((menu) => {
    const btn = menu.querySelector("[data-menu]");
    const list = menu.querySelector(".menu__list");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      list.hidden = !list.hidden;
      if (!list.hidden) {
        const close = (ev) => {
          if (!menu.contains(ev.target) || ev.target.closest(".menu__item")) {
            list.hidden = true;
            document.removeEventListener("click", close, true);
          }
        };
        document.addEventListener("click", close, true);
      }
    });
  });
}
