import { CONFIG, TRACKS, DIFFICULTIES, STATUSES } from "../config.js";
import * as store from "../services/store.js";
import { isOwner } from "../services/token.js";
import { describeLink, normalizeUrl } from "../utils/links.js";
import { renderMarkdown } from "../utils/markdown.js";
import { esc, icon, toast } from "../utils/html.js";
import { go } from "../router.js";
import { confirmDelete } from "./entry-detail.js";

const options = (list, selected) => list.map((o) => `<option ${o === selected ? "selected" : ""}>${esc(o)}</option>`).join("");

export async function render(el, id) {
  const entry = store.getEntry(id);
  if (!entry) {
    el.innerHTML = store.isLoaded()
      ? `<div class="card empty"><h2>Entry not found</h2><a class="btn" href="#/">${icon.back} All entries</a></div>`
      : `<p class="muted loading">Loading…</p>`;
    return;
  }
  if (!isOwner()) {
    el.innerHTML = `<div class="card empty narrow"><h2>Unlock to edit</h2><p class="muted">Click <strong>Unlock</strong> at the top and paste your token.</p>
      <a class="btn" href="#/entry/${encodeURIComponent(id)}">${icon.back} Back to the entry</a></div>`;
    return;
  }

  el.innerHTML = `<p class="muted loading">Loading notes…</p>`;
  let original = "";
  try {
    original = await store.getNote(entry);
  } catch (err) {
    toast(`Could not load the notes: ${err.message}`, "error");
  }
  if (!el.isConnected) return;

  let links = (entry.links || []).map((l) => ({ ...l }));
  const linksChangedFrom = JSON.stringify(links);
  const noteFile = entry.notesFile || `${CONFIG.notesDir}/${entry.id}.md`;
  const back = `#/entry/${encodeURIComponent(entry.id)}`;

  el.innerHTML = `
    <form id="edit-form" class="stack">
      <header class="edit-head">
        <div>
          <span class="eyebrow">Editing</span>
          <h1 class="h2">${esc(entry.title)}</h1>
        </div>
        <div class="row">
          <a href="${back}" class="btn">Cancel</a>
          <button type="submit" class="btn btn--primary" id="save-btn">Save &amp; commit</button>
        </div>
      </header>

      <div class="split">
        <div class="split__main stack">
          <section class="card stack-sm">
            <div class="row row--between">
              <h2 class="h3">Notes (markdown)</h2>
              <div class="seg" role="tablist">
                <button type="button" class="seg__btn is-active" data-tab="edit" role="tab" aria-selected="true">Edit</button>
                <button type="button" class="seg__btn" data-tab="preview" role="tab" aria-selected="false">Preview</button>
              </div>
            </div>
            <div id="edit-pane" class="stack-sm">
              <label class="dropzone" id="dropzone">
                ${icon.upload}
                <span>Drop a <strong>.md</strong> file here, or click to choose one. You can also paste below.</span>
                <input type="file" id="md-file" accept=".md,.markdown,.txt,text/markdown,text/plain" class="sr-only">
              </label>
              <label class="field"><span class="sr-only">Markdown notes</span>
                <textarea id="md" class="input mono editor" rows="22" spellcheck="false" placeholder="## Approach&#10;&#10;## Complexity&#10;&#10;## Solution&#10;\`\`\`js&#10;&#10;\`\`\`">${esc(original)}</textarea>
              </label>
              <span class="small muted">Supports headings, lists, tables, code blocks and \`\`\`mermaid diagrams.</span>
            </div>
            <div id="preview-pane" class="markdown" hidden></div>
          </section>

          <section class="card stack-sm">
            <h2 class="h3">Details</h2>
            <label class="field"><span class="field__label">Title</span><input name="title" class="input" value="${esc(entry.title)}" required></label>
            <div class="grid-3">
              <label class="field"><span class="field__label">Track</span><select name="track" class="input">${options(TRACKS, entry.track)}</select></label>
              <label class="field"><span class="field__label">Difficulty</span><select name="difficulty" class="input">${options(DIFFICULTIES, entry.difficulty)}</select></label>
              <label class="field"><span class="field__label">Status</span><select name="status" class="input">${options(STATUSES, entry.status)}</select></label>
            </div>
            <div class="grid-2">
              <label class="field"><span class="field__label">Topic</span><input name="topic" class="input" value="${esc(entry.topic)}"></label>
              <label class="field"><span class="field__label">Minutes</span><input name="minutes" type="number" min="0" step="5" class="input" value="${entry.minutes || ""}"></label>
            </div>
            <label class="field"><span class="field__label">Key idea</span><textarea name="keyIdea" class="input" rows="2">${esc(entry.keyIdea)}</textarea></label>
          </section>
        </div>

        <aside class="split__side stack">
          <section class="card stack-sm">
            <h2 class="h3">Links</h2>
            <div class="row">
              <label class="grow"><span class="sr-only">Paste a link</span><input id="link-input" type="url" class="input" placeholder="Paste a link"></label>
              <button type="button" class="btn btn--primary" id="link-add">Add</button>
            </div>
            <div id="link-list" class="stack-sm"></div>
            <span class="small muted">The label is picked from the website automatically.</span>
          </section>

          <section class="card stack-sm">
            <h2 class="h3">This save will commit</h2>
            <div class="kv small"><span class="mono">${esc(CONFIG.dataPath)}</span><span class="tag tag--amber">updated</span></div>
            <div class="kv small"><span class="mono ellipsis">${esc(noteFile)}</span><span id="note-state" class="tag">unchanged</span></div>
            <label class="field"><span class="field__label">Commit message</span>
              <input id="commit-msg" class="input" value="Update: ${esc(entry.title)}"></label>
            <p class="error" id="edit-error" hidden></p>
            <button type="button" class="btn btn--danger" id="delete-btn">${icon.trash} Delete this entry</button>
          </section>
        </aside>
      </div>
    </form>`;

  const form = el.querySelector("#edit-form");
  const md = el.querySelector("#md");
  const editPane = el.querySelector("#edit-pane");
  const previewPane = el.querySelector("#preview-pane");
  const noteState = el.querySelector("#note-state");
  const linkList = el.querySelector("#link-list");
  const linkInput = el.querySelector("#link-input");
  const errorEl = el.querySelector("#edit-error");
  const saveBtn = el.querySelector("#save-btn");

  // ----- notes -----
  const updateNoteState = () => {
    const changed = md.value !== original;
    noteState.textContent = changed ? (entry.notesFile ? "updated" : "new file") : "unchanged";
    noteState.className = `tag ${changed ? "tag--green" : ""}`;
  };
  md.addEventListener("input", updateNoteState);

  el.querySelectorAll("[data-tab]").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const preview = btn.dataset.tab === "preview";
      el.querySelectorAll("[data-tab]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
        b.setAttribute("aria-selected", String(b === btn));
      });
      editPane.hidden = preview;
      previewPane.hidden = !preview;
      if (preview) {
        previewPane.innerHTML = `<p class="muted">Rendering…</p>`;
        try {
          if (md.value.trim()) await renderMarkdown(previewPane, md.value);
          else previewPane.innerHTML = `<p class="muted">Nothing to preview yet.</p>`;
        } catch (err) {
          previewPane.innerHTML = `<p class="error">Preview failed: ${esc(err.message)}</p>`;
        }
      }
    })
  );

  const loadFile = async (file) => {
    if (!file) return;
    if (file.size > 1_000_000) return toast("That file is over 1 MB. Notes should be smaller.", "error");
    const text = await file.text();
    if (md.value.trim() && !confirm("Replace the current notes with this file?")) return;
    md.value = text;
    updateNoteState();
    toast(`Loaded ${file.name}`, "success");
  };

  const dropzone = el.querySelector("#dropzone");
  el.querySelector("#md-file").addEventListener("change", (e) => loadFile(e.target.files[0]));
  for (const target of [dropzone, md]) {
    target.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("is-over");
    });
    target.addEventListener("dragleave", () => dropzone.classList.remove("is-over"));
    target.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-over");
      loadFile(e.dataTransfer.files[0]);
    });
  }

  // ----- links -----
  const drawLinks = () => {
    linkList.innerHTML = links.length
      ? links
          .map((l, i) => {
            const d = describeLink(l.url);
            return `<div class="link-row">
              <span class="site-tag site-tag--${d.kind}">${esc(d.label)}</span>
              <span class="ellipsis small grow" title="${esc(l.url)}">${esc(l.url.replace(/^https?:\/\/(www\.)?/, ""))}</span>
              <button type="button" class="icon-btn" data-remove="${i}" aria-label="Remove link">${icon.close}</button>
            </div>`;
          })
          .join("")
      : `<p class="small muted">No links yet.</p>`;
  };
  const addLink = () => {
    const url = normalizeUrl(linkInput.value);
    if (!url) return toast("That does not look like a web link.", "error");
    if (links.some((l) => l.url === url)) return toast("That link is already there.");
    links.push({ url });
    linkInput.value = "";
    drawLinks();
  };
  drawLinks();
  el.querySelector("#link-add").addEventListener("click", addLink);
  linkInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addLink();
    }
  });
  linkInput.addEventListener("paste", () => setTimeout(addLink, 0)); // paste = add straight away
  linkList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-remove]");
    if (!btn) return;
    links.splice(Number(btn.dataset.remove), 1);
    drawLinks();
  });

  el.querySelector("#delete-btn").addEventListener("click", (e) => confirmDelete(entry, e.currentTarget));

  // ----- save -----
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const title = String(f.get("title")).trim();
    if (!title) {
      errorEl.textContent = "The title cannot be empty.";
      errorEl.hidden = false;
      return;
    }
    const updated = {
      ...entry,
      title,
      track: f.get("track"),
      difficulty: f.get("difficulty"),
      status: f.get("status"),
      topic: String(f.get("topic")).trim(),
      minutes: Number(f.get("minutes")) || 0,
      keyIdea: String(f.get("keyIdea")).trim(),
      links,
    };
    const noteChanged = md.value !== original;
    const metaChanged =
      JSON.stringify(links) !== linksChangedFrom ||
      ["title", "track", "difficulty", "status", "topic", "minutes", "keyIdea"].some((k) => updated[k] !== entry[k]);
    if (!noteChanged && !metaChanged) {
      toast("Nothing changed.");
      return go(back);
    }

    saveBtn.disabled = true;
    saveBtn.textContent = "Committing…";
    errorEl.hidden = true;
    try {
      await store.saveEntry(updated, {
        note: noteChanged ? md.value : undefined,
        message: el.querySelector("#commit-msg").value.trim() || `Update: ${title}`,
      });
      toast("Saved and committed.", "success");
      go(back);
    } catch (err) {
      errorEl.textContent = `Could not save: ${err.message}`;
      errorEl.hidden = false;
      saveBtn.disabled = false;
      saveBtn.textContent = "Save & commit";
    }
  });
}
