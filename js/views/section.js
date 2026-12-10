// A category or subsection: its subsections as cards, its records as a list.

import * as store from "../core/store.js";
import { isOwner } from "../core/token.js";
import { esc, icon, href, colorClass, sectionIcon } from "../ui/dom.js";
import { addSectionDialog, editSectionDialog, deleteSectionDialog } from "../ui/dialogs.js";
import { githubTreeUrl } from "../core/github.js";
import { CONFIG } from "../config.js";
import { go } from "../router.js";
import { recordRow, sectionCard, wireMenu } from "./home.js";

export function crumbs(path, { includeSelf = false } = {}) {
  const chain = store.ancestors(path);
  const list = includeSelf ? chain : chain.filter((s) => s.path !== path);
  return `
    <nav class="crumbs" aria-label="Breadcrumb">
      <a href="#/">${icon("home")}</a>
      ${list.map((s) => `${icon("chevron-right")}<a href="${href.section(s.path)}">${esc(s.name)}</a>`).join("")}
    </nav>`;
}

export async function render(el, path) {
  const s = store.getSection(path);
  if (!s) {
    el.innerHTML = store.isLoaded()
      ? `<div class="page"><div class="empty">${icon("folder-off")}<h2>Section not found</h2><p>It may have been renamed or deleted.</p><a class="btn" href="#/">Go home</a></div></div>`
      : `<div class="page"><p class="muted">Loading…</p></div>`;
    return;
  }
  const owner = isOwner();
  const subs = store.childSections(path);
  const recs = store.childRecords(path);
  const isCategory = !path.includes("/");
  const total = store.countRecords(path);

  el.innerHTML = `
    <div class="page page--wide">
      ${crumbs(path)}
      <div class="page-head">
        <div class="page-head__main">
          <h1 class="page-title ${colorClass(s)}"><span class="badge-icon">${icon(sectionIcon(s))}</span>${esc(s.name)}</h1>
          <p class="page-sub">${isCategory ? "Category" : "Subsection"} · ${total} record${total === 1 ? "" : "s"}${subs.length ? ` · ${subs.length} subsection${subs.length === 1 ? "" : "s"}` : ""}</p>
        </div>
        <div class="page-actions">
          ${owner ? `
            <button type="button" class="btn btn--sm" data-add-sub>${icon("folder-plus")} Subsection</button>
            <a class="btn btn--sm btn--primary" href="${href.newRecord(path)}">${icon("plus")} Record</a>` : ""}
          <div class="menu">
            <button type="button" class="btn btn--sm btn--ghost" data-menu aria-label="More actions">${icon("dots")}</button>
            <div class="menu__list" hidden>
              ${owner ? `
                <button type="button" class="menu__item" data-rename>${icon("pencil")} Rename</button>
                <button type="button" class="menu__item menu__item--danger" data-delete>${icon("trash")} Delete</button>` : ""}
              <a class="menu__item" href="${githubTreeUrl(`${CONFIG.contentDir}/${path}`)}" target="_blank" rel="noopener">${icon("brand-github")} View on GitHub</a>
            </div>
          </div>
        </div>
      </div>

      ${subs.length ? `
        <h2 class="section-label">Subsections</h2>
        <div class="cards">${subs.map(sectionCard).join("")}</div>` : ""}

      ${recs.length ? `
        <h2 class="section-label">Records</h2>
        <div class="rows">${recs.map((r) => recordRow(r)).join("")}</div>` : ""}

      ${!subs.length && !recs.length ? `
        <div class="empty">
          ${icon("notes")}
          <h2>Add the first record to ${esc(s.name)}</h2>
          <p>${owner ? "A record is one problem or topic: a title, links and your notes or code. Or group things with a subsection." : "Nothing here yet."}</p>
          ${owner ? `
            <div class="page-actions" style="justify-content:center">
              <a class="btn btn--primary" href="${href.newRecord(path)}">${icon("plus")} New record</a>
              <button type="button" class="btn" data-add-sub>${icon("folder-plus")} New subsection</button>
            </div>` : ""}
        </div>` : ""}
    </div>`;

  wireMenu(el);
  el.querySelectorAll("[data-add-sub]").forEach((b) =>
    b.addEventListener("click", async () => {
      const p = await addSectionDialog(path);
      if (p) go(href.section(p));
    })
  );
  el.querySelector("[data-rename]")?.addEventListener("click", async () => {
    if (await editSectionDialog(path)) render(el, path);
  });
  el.querySelector("[data-delete]")?.addEventListener("click", async () => {
    if (await deleteSectionDialog(path)) {
      const parent = store.parentOf(path);
      go(parent ? href.section(parent) : "#/");
    }
  });
}
