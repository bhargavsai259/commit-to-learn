import { TRACKS, DIFFICULTIES, STATUSES } from "../config.js";
import * as store from "../services/store.js";
import { isOwner } from "../services/token.js";
import { todayISO, nextRevisit, fmt, daysBetween } from "../utils/dates.js";
import { normalizeUrl } from "../utils/links.js";
import { esc, slugify, icon, toast } from "../utils/html.js";
import { go } from "../router.js";

const pills = (name, options, selected) =>
  `<div class="pills" role="radiogroup">${options
    .map(
      (o) => `<label class="pill"><input type="radio" name="${name}" value="${esc(o)}" ${o === selected ? "checked" : ""}><span>${esc(o)}</span></label>`
    )
    .join("")}</div>`;

export function render(el) {
  if (!isOwner()) {
    el.innerHTML = `<div class="card empty narrow"><h2>Unlock to add entries</h2>
      <p class="muted">Click <strong>Unlock</strong> at the top and paste your token. Visitors can only read.</p>
      <a class="btn" href="#/">${icon.back} Back to the log</a></div>`;
    return;
  }

  el.innerHTML = `
    <form class="card form narrow" id="entry-form" novalidate>
      <div class="form__head">
        <h1 class="h2">Add entry</h1>
        <a href="#/" class="icon-btn" aria-label="Close">${icon.close}</a>
      </div>

      <fieldset class="field"><legend class="field__label">Track</legend>${pills("track", TRACKS, "DSA")}</fieldset>

      <div class="grid-2">
        <label class="field"><span class="field__label">Date</span>
          <input type="date" name="date" class="input" value="${todayISO()}" required></label>
        <label class="field"><span class="field__label">Topic</span>
          <input type="text" name="topic" class="input" placeholder="e.g. Sliding Window" required></label>
      </div>

      <label class="field"><span class="field__label">Title</span>
        <input type="text" name="title" class="input" placeholder="Problem or question name" required></label>

      <label class="field"><span class="field__label">Links <span class="muted">(one per line)</span></span>
        <textarea name="links" class="input" rows="2" placeholder="https://leetcode.com/problems/…"></textarea></label>

      <fieldset class="field"><legend class="field__label">Difficulty</legend>${pills("difficulty", DIFFICULTIES, "Medium")}</fieldset>

      <div class="grid-2">
        <label class="field"><span class="field__label">Status</span>
          <select name="status" class="input">${STATUSES.map((s) => `<option>${esc(s)}</option>`).join("")}</select></label>
        <label class="field"><span class="field__label">Minutes</span>
          <input type="number" name="minutes" class="input" min="0" step="5" placeholder="30"></label>
      </div>

      <label class="field"><span class="field__label">Key idea</span>
        <textarea name="keyIdea" class="input" rows="2" placeholder="The one line you want to remember"></textarea></label>

      <label class="field"><span class="field__label">Notes <span class="muted">(markdown, optional; you can add them later)</span></span>
        <textarea name="notes" class="input mono" rows="5" placeholder="## Approach&#10;…"></textarea></label>

      <div class="hint" id="revisit-hint">${icon.calendar}<span></span></div>

      <p class="error" id="form-error" hidden></p>
      <div class="form__actions">
        <a href="#/" class="btn">Cancel</a>
        <button type="submit" class="btn btn--primary" id="save-btn">Save &amp; commit</button>
      </div>
      <p class="small muted right">Adds the entry to data.json as one commit on GitHub</p>
    </form>`;

  const form = el.querySelector("#entry-form");
  const hint = el.querySelector("#revisit-hint span");
  const errorEl = el.querySelector("#form-error");
  const saveBtn = el.querySelector("#save-btn");

  const updateHint = () => {
    const date = form.date.value || todayISO();
    const rv = nextRevisit(date, 0);
    const inDays = daysBetween(todayISO(), rv);
    hint.textContent = `Revisit set for ${fmt(rv)} (${inDays >= 0 ? `in ${inDays} day${inDays === 1 ? "" : "s"}` : "already due"})`;
  };
  updateHint();
  form.date.addEventListener("change", updateHint);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const title = String(f.get("title")).trim();
    const topic = String(f.get("topic")).trim();
    if (!title || !topic) {
      errorEl.textContent = "Please fill in the title and the topic.";
      errorEl.hidden = false;
      return;
    }
    const lines = String(f.get("links")).split(/\s+/).filter(Boolean);
    const links = lines.map(normalizeUrl).filter(Boolean).map((url) => ({ url }));
    const date = String(f.get("date")) || todayISO();

    const entry = {
      id: store.uniqueId(`${date}-${slugify(title)}`),
      date,
      track: f.get("track"),
      topic,
      title,
      difficulty: f.get("difficulty"),
      status: f.get("status"),
      minutes: Number(f.get("minutes")) || 0,
      keyIdea: String(f.get("keyIdea")).trim(),
      links,
      notesFile: null,
      revisit: nextRevisit(date, 0),
      revisions: [],
    };
    const notes = String(f.get("notes"));

    saveBtn.disabled = true;
    saveBtn.textContent = "Committing…";
    errorEl.hidden = true;
    try {
      const saved = await store.saveEntry(entry, { note: notes.trim() ? notes : undefined, message: `Add: ${title}` });
      toast("Saved and committed.", "success");
      go(`#/entry/${encodeURIComponent(saved.id)}`);
    } catch (err) {
      errorEl.textContent = `Could not save: ${err.message}`;
      errorEl.hidden = false;
      saveBtn.disabled = false;
      saveBtn.textContent = "Save & commit";
    }
  });
}
