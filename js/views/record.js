// One record: title, labels, links and the rendered README.
// #/r/<path>@revise turns on revise mode; #/r/<path>@<heading-id> scrolls to that heading.

import * as store from "../core/store.js";
import { isOwner } from "../core/token.js";
import { esc, icon, href, linkChip, formatDate, recordPills, toast } from "../ui/dom.js";
import { deleteRecordDialog } from "../ui/dialogs.js";
import { githubUrl } from "../core/github.js";
import { renderMarkdown } from "../render/markdown.js";
import { getRevision, markRevised, ago, inDays } from "../core/revise.js";
import { go } from "../router.js";
import { crumbs } from "./section.js";
import { wireMenu } from "./home.js";

export async function render(el, path, _kind, anchor = "") {
  const r = store.getRecord(path);
  if (!r) {
    el.innerHTML = store.isLoaded()
      ? `<div class="page"><div class="empty">${icon("file-off")}<h2>Record not found</h2><p>It may have been moved or deleted.</p><a class="btn" href="#/">Go home</a></div></div>`
      : `<div class="page"><p class="muted">Loading…</p></div>`;
    return;
  }
  const owner = isOwner();
  const file = store.readmeFile(path);
  const reviseMode = anchor === "revise";
  const pills = recordPills(r);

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
      ${pills ? `<div class="pills" style="margin:-8px 0 14px">${pills}</div>` : ""}
      ${r.links?.length ? `<div class="chips" style="margin-bottom:16px">${r.links.map((l) => linkChip(l)).join("")}</div>` : ""}
      <div class="revise-bar" data-revise-bar></div>
      <div class="md" data-body><p class="muted">Loading notes…</p></div>
    </article>`;

  wireMenu(el);
  el.querySelector("[data-delete]")?.addEventListener("click", async () => {
    if (await deleteRecordDialog(path)) go(href.section(store.parentOf(path)));
  });

  const body = el.querySelector("[data-body]");
  const bar = el.querySelector("[data-revise-bar]");
  let md = "";
  el.querySelector("[data-copy-md]").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(md);
      toast("Copied");
    } catch {
      /* ignore */
    }
  });

  try {
    ({ body: md } = await store.getContent(path));
    if (!body.isConnected) return;
    if (!md.trim()) {
      body.innerHTML = `<p class="muted">No notes yet.${owner ? ` <a href="${href.edit(path)}">Add some</a>.` : ""}</p>`;
      return;
    }
    await renderMarkdown(body, md);
  } catch (err) {
    if (body.isConnected) body.innerHTML = `<p class="error">Couldn't load the notes (${esc(err.message)}).</p>`;
    return;
  }
  if (!body.isConnected) return;

  const questions = findQuestions(body);
  if (reviseMode && questions.length >= 2) startRevise(path, body, bar, questions);
  else drawNormalBar(path, bar, questions.length);

  if (anchor && anchor !== "revise") {
    const target = body.querySelector(`#${CSS.escape("h-" + anchor)}`);
    if (target) {
      target.scrollIntoView({ block: "start" });
      target.classList.add("flash");
    }
  }
}

/** The headings that act as questions: every h3 if there are 2+, otherwise every h2. */
function findQuestions(body) {
  const pick = (tag) => [...body.children].filter((n) => n.tagName === tag);
  const h3 = pick("H3");
  return h3.length >= 2 ? h3 : pick("H2");
}

function revisionText(rev) {
  if (!rev) return "Not revised yet";
  return `Revised ${ago(rev.last)} · next ${inDays(rev.due)}`;
}

function drawNormalBar(path, bar, questionCount) {
  const rev = getRevision(path);
  bar.innerHTML = `
    ${questionCount >= 2 ? `<a class="btn btn--sm" href="${href.revise(path)}" title="Hide the answers and test yourself (R)">${icon("cards")} Revise mode</a>` : ""}
    <span class="revise-bar__info">${icon("history")} ${esc(revisionText(rev))}</span>
    <button type="button" class="btn btn--sm" data-mark title="Schedule the next revision">${icon("check")} Mark as revised</button>`;
  bar.querySelector("[data-mark]").addEventListener("click", () => {
    const next = markRevised(path, true);
    toast(`Revised. Next revision ${inDays(next.due)}.`, "success");
    drawNormalBar(path, bar, questionCount);
  });
}

// ---------- revise mode ----------

let keyHandler = null;

function startRevise(path, body, bar, questions) {
  const level = questions[0].tagName;
  const stop = new Set(["H1", "H2", level]);
  // Wrap each question heading and the answer below it (up to the next heading of the same level or higher).
  const cards = questions.map((h, i) => {
    const card = document.createElement("section");
    card.className = "rv-card";
    const answer = document.createElement("div");
    answer.className = "rv-answer";
    let n = h.nextElementSibling;
    while (n && !stop.has(n.tagName)) {
      const next = n.nextElementSibling;
      answer.append(n);
      n = next;
    }
    h.replaceWith(card);
    const head = document.createElement("div");
    head.className = "rv-head";
    head.innerHTML = `<span class="rv-num">Q${i + 1}</span>`;
    h.classList.add("rv-q");
    head.append(h);
    head.insertAdjacentHTML("beforeend", `<button type="button" class="btn btn--sm rv-show" data-show>Show answer</button>`);
    answer.insertAdjacentHTML("beforeend", `
      <div class="rv-rate">
        <span class="faint">How did you do?</span>
        <button type="button" class="btn btn--sm" data-rate="again">${icon("refresh")} Again</button>
        <button type="button" class="btn btn--sm btn--primary" data-rate="good">${icon("check")} Got it</button>
      </div>`);
    answer.hidden = true;
    card.append(head, answer);
    return { card, answer, result: null };
  });

  let current = 0;
  const total = cards.length;

  function drawBar() {
    const done = cards.filter((c) => c.result).length;
    const again = cards.filter((c) => c.result === "again").length;
    const finished = done === total;
    bar.classList.add("revise-bar--on");
    bar.innerHTML = `
      <span class="pill pill--accent">${icon("cards")} Revise mode</span>
      <b>${done} / ${total}</b>
      <span class="rv-progress"><i style="width:${(done / total) * 100}%"></i></span>
      ${finished ? `<span class="revise-bar__info">${total - again} remembered${again ? `, ${again} to practise` : ""}</span>` : `<span class="rv-keys"><kbd>Space</kbd> show · <kbd>G</kbd> got it · <kbd>A</kbd> again · <kbd>J</kbd>/<kbd>K</kbd> move</span>`}
      <a class="btn btn--sm" href="${href.record(path)}">${icon("x")} Exit</a>
      <button type="button" class="btn btn--sm ${finished ? "btn--primary" : ""}" data-mark>${icon("check")} Mark as revised</button>`;
    bar.querySelector("[data-mark]").addEventListener("click", () => {
      const next = markRevised(path, again === 0);
      toast(again ? `Saved. You had ${again} to practise, so it comes back ${inDays(next.due)}.` : `Revised. Next revision ${inDays(next.due)}.`, "success");
      go(href.record(path));
    });
  }

  function focus(i, scroll = true) {
    current = Math.max(0, Math.min(i, total - 1));
    cards.forEach((c, j) => c.card.classList.toggle("is-current", j === current));
    if (scroll) cards[current].card.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  function show(i) {
    const c = cards[i];
    c.answer.hidden = false;
    c.card.querySelector("[data-show]").hidden = true;
    focus(i, false);
  }
  function rate(i, result) {
    const c = cards[i];
    if (c.answer.hidden) show(i);
    c.result = result;
    c.card.classList.toggle("rv-card--good", result === "good");
    c.card.classList.toggle("rv-card--again", result === "again");
    c.card.querySelectorAll("[data-rate]").forEach((b) => b.classList.toggle("btn--primary", b.dataset.rate === result));
    drawBar();
    const nextOpen = cards.findIndex((x, j) => j > i && !x.result);
    if (nextOpen >= 0) focus(nextOpen);
  }

  body.addEventListener("click", (e) => {
    const card = e.target.closest(".rv-card");
    if (!card) return;
    const i = cards.findIndex((c) => c.card === card);
    if (e.target.closest("[data-show]")) show(i);
    else if (e.target.closest("[data-rate]")) rate(i, e.target.closest("[data-rate]").dataset.rate);
    else if (!e.target.closest("a, button, pre, code")) focus(i, false);
  });

  if (keyHandler) document.removeEventListener("keydown", keyHandler);
  keyHandler = (e) => {
    if (!body.isConnected) {
      document.removeEventListener("keydown", keyHandler);
      keyHandler = null;
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("input, textarea, select, [contenteditable], dialog[open]")) return;
    const k = e.key.toLowerCase();
    if (k === " ") { e.preventDefault(); cards[current].answer.hidden ? show(current) : focus(current + 1); }
    else if (k === "g") rate(current, "good");
    else if (k === "a") rate(current, "again");
    else if (k === "j") focus(current + 1);
    else if (k === "k") focus(current - 1);
  };
  document.addEventListener("keydown", keyHandler);

  drawBar();
  focus(0, false);
}
