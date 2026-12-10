// Home: every category as a card, plus recently updated records.

import * as store from "../core/store.js";
import { isOwner } from "../core/token.js";
import { esc, icon, href, colorClass, sectionIcon, formatDate, toast, errorText } from "../ui/dom.js";
import { addSectionDialog, confirmDialog } from "../ui/dialogs.js";
import { go } from "../router.js";

export function recordRow(r, { showPath = false } = {}) {
  const where = showPath ? store.displayPath(store.parentOf(r.path)) : "";
  return `
    <a class="row" href="${href.record(r.path)}">
      ${icon("file-text", "row__icon")}
      <div class="row__main">
        <div class="row__title">${esc(r.title)}</div>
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

  el.innerHTML = `
    <div class="page page--wide">
      <div class="page-head">
        <div class="page-head__main">
          <h1 class="page-title">My learning notes</h1>
          <div class="stats">
            <span><b>${cats.length}</b>categor${cats.length === 1 ? "y" : "ies"}</span>
            <span><b>${store.allSections().length - cats.length}</b>subsections</span>
            <span><b>${total}</b>record${total === 1 ? "" : "s"}</span>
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
