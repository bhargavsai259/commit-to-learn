// One record: title, links and the rendered README.

import * as store from "../core/store.js";
import { isOwner } from "../core/token.js";
import { esc, icon, href, linkChip, formatDate } from "../ui/dom.js";
import { deleteRecordDialog } from "../ui/dialogs.js";
import { githubUrl } from "../core/github.js";
import { renderMarkdown } from "../render/markdown.js";
import { go } from "../router.js";
import { crumbs } from "./section.js";
import { wireMenu } from "./home.js";

export async function render(el, path) {
  const r = store.getRecord(path);
  if (!r) {
    el.innerHTML = store.isLoaded()
      ? `<div class="page"><div class="empty">${icon("file-off")}<h2>Record not found</h2><p>It may have been moved or deleted.</p><a class="btn" href="#/">Go home</a></div></div>`
      : `<div class="page"><p class="muted">Loading…</p></div>`;
    return;
  }
  const owner = isOwner();
  const file = store.readmeFile(path);

  el.innerHTML = `
    <article class="page">
      ${crumbs(path, { includeSelf: true })}
      <div class="page-head">
        <div class="page-head__main">
          <h1 class="page-title">${esc(r.title)}</h1>
          <p class="page-sub">Added ${esc(formatDate(r.created, { year: true }))}${r.updated && r.updated !== r.created ? ` · updated ${esc(formatDate(r.updated, { year: true }))}` : ""}</p>
        </div>
        <div class="page-actions">
          ${owner ? `<a class="btn btn--sm" href="${href.edit(path)}">${icon("pencil")} Edit</a>` : ""}
          <div class="menu">
            <button type="button" class="btn btn--sm btn--ghost" data-menu aria-label="More actions">${icon("dots")}</button>
            <div class="menu__list" hidden>
              <button type="button" class="menu__item" data-copy-md>${icon("copy")} Copy as markdown</button>
              <a class="menu__item" href="${githubUrl(file)}" target="_blank" rel="noopener">${icon("brand-github")} View on GitHub</a>
              ${owner ? `<button type="button" class="menu__item menu__item--danger" data-delete>${icon("trash")} Delete</button>` : ""}
            </div>
          </div>
        </div>
      </div>
      ${r.links?.length ? `<div class="chips" style="margin-bottom:20px">${r.links.map((l) => linkChip(l)).join("")}</div>` : ""}
      <div class="md" data-body><p class="muted">Loading notes…</p></div>
    </article>`;

  wireMenu(el);
  el.querySelector("[data-delete]")?.addEventListener("click", async () => {
    if (await deleteRecordDialog(path)) go(href.section(store.parentOf(path)));
  });

  const body = el.querySelector("[data-body]");
  try {
    const { body: md } = await store.getContent(path);
    el.querySelector("[data-copy-md]").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(md);
      } catch {
        /* ignore */
      }
    });
    if (!body.isConnected) return;
    if (!md.trim()) {
      body.innerHTML = `<p class="muted">No notes yet.${owner ? ` <a href="${href.edit(path)}">Add some</a>.` : ""}</p>`;
    } else {
      await renderMarkdown(body, md);
    }
  } catch (err) {
    if (body.isConnected) body.innerHTML = `<p class="error">Couldn't load the notes (${esc(err.message)}).</p>`;
  }
}
