// #/t lists every tag; #/t/<tag> lists the records with that tag (from any category).

import * as store from "../core/store.js";
import { esc, icon, href } from "../ui/dom.js";
import { recordRow } from "./home.js";

export async function render(el, tag = "") {
  if (!store.isLoaded()) {
    el.innerHTML = `<div class="page"><p class="muted">Loading…</p></div>`;
    return;
  }
  const crumbs = `<nav class="crumbs" aria-label="Breadcrumb"><a href="#/">${icon("home")}</a>${icon("chevron-right")}${
    tag ? `<a href="${href.tags()}">Tags</a>${icon("chevron-right")}<span>#${esc(tag)}</span>` : "<span>Tags</span>"
  }</nav>`;

  if (!tag) {
    const tags = store.allTags();
    el.innerHTML = `
      <div class="page page--wide">
        ${crumbs}
        <div class="page-head"><div class="page-head__main">
          <h1 class="page-title">${icon("tags")} Tags</h1>
          <p class="page-sub">${tags.length} tag${tags.length === 1 ? "" : "s"}. Add tags when you edit a note.</p>
        </div></div>
        ${tags.length
          ? `<div class="pills pills--big">${tags.map((t) => `<a class="pill pill--tag" href="${href.tag(t.tag)}">#${esc(t.tag)} <span class="faint">${t.count}</span></a>`).join("")}</div>`
          : `<div class="empty">${icon("tag")}<h2>No tags yet</h2><p>Edit a note and type a tag (like <code>joins</code>) in the Tags box.</p></div>`}
      </div>`;
    return;
  }

  const records = store.recordsWithTag(tag);
  el.innerHTML = `
    <div class="page page--wide">
      ${crumbs}
      <div class="page-head"><div class="page-head__main">
        <h1 class="page-title">${icon("tag")} #${esc(tag)}</h1>
        <p class="page-sub">${records.length} note${records.length === 1 ? "" : "s"} from every category</p>
      </div></div>
      ${records.length
        ? `<div class="rows">${records.map((r) => recordRow(r, { showPath: true })).join("")}</div>`
        : `<div class="empty">${icon("tag")}<h2>No notes with #${esc(tag)}</h2><p><a href="${href.tags()}">See all tags</a></p></div>`}
    </div>`;
}
