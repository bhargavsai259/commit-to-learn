// New record (#/new/<section>) and edit record (#/edit/<record>).

import * as store from "../core/store.js";
import { isOwner } from "../core/token.js";
import { esc, icon, href, linkChip, describeLink, normalizeUrl, toast, errorText, formatDate } from "../ui/dom.js";
import { addSectionDialog, confirmDialog } from "../ui/dialogs.js";
import { createEditor } from "../editor/editor.js";
import { TEMPLATES, getTemplate, templateFor } from "../editor/templates.js";
import { cleanTag, cleanTags, DIFFICULTIES, STATUSES } from "../core/readme.js";
import { statusLabel } from "../ui/dom.js";
import { go, setLeaveGuard } from "../router.js";

const LAST_PARENT_KEY = "ctl_last_parent";
let activeEditor = null;

function draftKey(kind, param) {
  return `ctl_draft_${kind}_${param || "_"}`;
}
function readDraft(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

function locked(el, kind) {
  el.innerHTML = `
    <div class="page"><div class="empty">
      ${icon("lock")}
      <h2>Unlock to ${kind === "edit" ? "edit records" : "add records"}</h2>
      <p>Click <strong>Unlock</strong> at the top and paste your GitHub token.</p>
      <a class="btn" href="#/">Go home</a>
    </div></div>`;
}

export async function render(el, param, kind) {
  activeEditor?.destroy();
  activeEditor = null;

  if (!isOwner()) return locked(el, kind);
  if (!store.isLoaded()) {
    el.innerHTML = `<div class="page"><p class="muted">Loading…</p></div>`;
    // This page isn't redrawn automatically (so typing is never interrupted), so draw it once the data arrives.
    const hash = location.hash;
    const retry = () => {
      store.offChange(retry);
      if (el.isConnected && location.hash === hash) render(el, param, kind);
    };
    store.onChange(retry);
    return;
  }

  const editing = kind === "edit";
  const existing = editing ? store.getRecord(param) : null;
  if (editing && !existing) {
    el.innerHTML = `<div class="page"><div class="empty">${icon("file-off")}<h2>Record not found</h2><p>It may have been moved or deleted.</p><a class="btn" href="#/">Go home</a></div></div>`;
    return;
  }

  const tree = store.sectionTree();
  if (!tree.length) {
    el.innerHTML = `
      <div class="page"><div class="empty">
        ${icon("folder-plus")}
        <h2>Create a category first</h2>
        <p>Records live inside a category, like SQL or System design.</p>
        <button type="button" class="btn btn--primary" data-add-cat>${icon("plus")} New category</button>
      </div></div>`;
    el.querySelector("[data-add-cat]").addEventListener("click", async () => {
      const p = await addSectionDialog("");
      if (p) go(href.newRecord(p));
    });
    return;
  }

  // ---------- starting values ----------
  let start;
  if (editing) {
    el.innerHTML = `<div class="page"><p class="muted">Loading the record…</p></div>`;
    try {
      const { meta, body } = await store.getContent(param);
      start = {
        parent: store.parentOf(param), title: existing.title || meta.title, links: meta.links || existing.links || [], body,
        difficulty: meta.difficulty || "", status: meta.status || "", tags: meta.tags || [],
      };
    } catch (err) {
      el.innerHTML = `<div class="page"><div class="empty">${icon("alert-triangle")}<h2>Couldn't load this record</h2><p>${esc(errorText(err))}</p><a class="btn" href="${href.record(param)}">Back</a></div></div>`;
      return;
    }
  } else {
    let parent = param && store.getSection(param) ? param : "";
    if (!parent) {
      try {
        const last = localStorage.getItem(LAST_PARENT_KEY);
        if (last && store.getSection(last)) parent = last;
      } catch {
        /* ignore */
      }
    }
    parent ||= tree[0].path;
    const template = templateFor(parent);
    start = { parent, title: "", links: [], body: getTemplate(template).body, template, difficulty: "", status: "learning", tags: [] };
  }

  const key = draftKey(kind, param);
  const draft = readDraft(key);
  const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const hasDraft =
    draft &&
    (draft.title !== start.title || draft.body !== start.body || !same(draft.links, start.links) || draft.parent !== start.parent ||
      (draft.difficulty ?? start.difficulty) !== start.difficulty || (draft.status ?? start.status) !== start.status || !same(draft.tags ?? start.tags, start.tags));
  const values = hasDraft ? { ...start, ...draft } : { ...start };
  if (!store.getSection(values.parent)) values.parent = start.parent;
  let links = [...(values.links || [])];
  let tags = cleanTags(values.tags || []);
  // True once you type in the editor, so switching template asks before replacing your text.
  let textEdited = editing || (hasDraft && draft.body !== getTemplate(values.template || start.template).body);

  // ---------- layout ----------
  el.innerHTML = `
    <form class="record-form" novalidate>
      <div class="form-bar">
        <a class="icon-btn" href="${editing ? href.record(param) : values.parent ? href.section(values.parent) : "#/"}" data-cancel aria-label="Back">${icon("arrow-left")}</a>
        <h1>${editing ? `Edit: ${esc(existing.title)}` : "New record"}</h1>
        <span class="faint" data-status></span>
        <button type="button" class="btn btn--sm btn--ghost" data-cancel-btn>Cancel</button>
        <button type="submit" class="btn btn--sm btn--primary" data-save>${icon("cloud-upload")} Save</button>
      </div>
      <div class="page page--wide">
        ${hasDraft ? `
          <div class="banner" data-draft-banner>
            ${icon("history")}<span>Restored your unsaved draft from ${esc(formatDate((draft.savedAt || "").slice(0, 10)))} ${esc((draft.savedAt || "").slice(11, 16))}.</span>
            <button type="button" class="btn btn--sm" data-discard>Discard draft</button>
          </div>` : ""}
        <p class="error" data-error hidden></p>
        <div class="form-grid">
          <label class="field">
            <span class="field__label">Saves to</span>
            <select class="select" name="parent" required>
              ${tree.map((s) => `<option value="${esc(s.path)}" ${s.path === values.parent ? "selected" : ""}>${esc(store.displayPath(s.path))}</option>`).join("")}
            </select>
            ${editing ? `<span class="field__hint">Pick another section to move this record.</span>` : ""}
          </label>
          <label class="field">
            <span class="field__label">Title</span>
            <input class="input input--lg" name="title" required maxlength="120" value="${esc(values.title)}" placeholder="Customers who never order" autocomplete="off">
          </label>
        </div>
        <div class="field">
          <span class="field__label">Links <span class="faint">(optional)</span></span>
          <div class="links-input" data-links>
            <span class="chips" data-chips></span>
            <input type="url" data-link-input placeholder="Paste a link and press Enter" autocomplete="off" aria-label="Add a link">
          </div>
        </div>
        <div class="form-grid form-grid--meta">
          <label class="field">
            <span class="field__label">Difficulty <span class="faint">(optional)</span></span>
            <select class="select" name="difficulty">
              <option value="">—</option>
              ${DIFFICULTIES.map((d) => `<option value="${d}" ${d === values.difficulty ? "selected" : ""}>${d[0].toUpperCase() + d.slice(1)}</option>`).join("")}
            </select>
          </label>
          <label class="field">
            <span class="field__label">Status</span>
            <select class="select" name="status">
              <option value="">—</option>
              ${STATUSES.map((st) => `<option value="${st}" ${st === values.status ? "selected" : ""}>${statusLabel(st)}</option>`).join("")}
            </select>
          </label>
          <div class="field">
            <span class="field__label">Tags <span class="faint">(Enter after each)</span></span>
            <div class="links-input" data-tags>
              <span class="chips" data-tag-chips></span>
              <input type="text" data-tag-input list="tag-suggestions" placeholder="${tags.length ? "" : "joins, window-functions…"}" autocomplete="off" aria-label="Add a tag">
              <datalist id="tag-suggestions">${store.allTags().map((t) => `<option value="${esc(t.tag)}">`).join("")}</datalist>
            </div>
          </div>
        </div>
        <div class="field">
          <div class="field__row">
            <span class="field__label">Notes and code</span>
            ${editing ? "" : `
            <label class="template-pick">${icon("template")} Start from
              <select class="select select--sm" data-template>
                ${TEMPLATES.map((t) => `<option value="${t.id}" ${t.id === (values.template || start.template) ? "selected" : ""}>${esc(t.name)}</option>`).join("")}
              </select>
            </label>`}
          </div>
          <div data-editor><p class="muted">Loading the editor…</p></div>
        </div>
      </div>
    </form>`;

  const form = el.querySelector("form");
  const statusEl = el.querySelector("[data-status]");
  const errorEl = el.querySelector("[data-error]");
  const saveBtn = el.querySelector("[data-save]");
  const linkInput = el.querySelector("[data-link-input]");
  const chipsEl = el.querySelector("[data-chips]");

  // ---------- links ----------
  const drawLinks = () => (chipsEl.innerHTML = links.map((l, i) => linkChip(l, { removable: true, index: i })).join(""));
  drawLinks();

  function addLinks(text) {
    const added = [];
    for (const part of String(text).split(/[\s,]+/)) {
      const url = normalizeUrl(part);
      if (!url || links.some((l) => l.url === url)) continue;
      const d = describeLink(url);
      links.push({ url, title: d.label });
      added.push(d);
    }
    if (!added.length) return false;
    // A LeetCode link can fill in an empty title.
    if (!form.title.value.trim()) {
      const lc = added.find((d) => d.label.startsWith("LeetCode · "));
      if (lc) form.title.value = lc.label.slice("LeetCode · ".length);
    }
    drawLinks();
    changed();
    return true;
  }

  linkInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (linkInput.value.trim()) {
        if (addLinks(linkInput.value)) linkInput.value = "";
        else toast("That doesn't look like a link", "error");
      }
    } else if (e.key === "Backspace" && !linkInput.value && links.length) {
      links.pop();
      drawLinks();
      changed();
    }
  });
  linkInput.addEventListener("paste", (e) => {
    const text = e.clipboardData?.getData("text") || "";
    if (addLinks(text)) {
      e.preventDefault();
      linkInput.value = "";
    }
  });
  linkInput.addEventListener("blur", () => {
    if (linkInput.value.trim() && addLinks(linkInput.value)) linkInput.value = "";
  });
  el.querySelector("[data-links]").addEventListener("click", (e) => {
    const rm = e.target.closest("[data-remove-link]");
    if (rm) {
      links.splice(Number(rm.dataset.removeLink), 1);
      drawLinks();
      changed();
    } else if (e.target === e.currentTarget || e.target === chipsEl) linkInput.focus();
  });

  // ---------- tags ----------
  const tagInput = el.querySelector("[data-tag-input]");
  const tagChips = el.querySelector("[data-tag-chips]");
  const drawTags = () => {
    tagChips.innerHTML = tags
      .map((t, i) => `<span class="chip chip--tag">#${esc(t)}<button type="button" data-remove-tag="${i}" aria-label="Remove tag ${esc(t)}">${icon("x")}</button></span>`)
      .join("");
    tagInput.placeholder = tags.length ? "" : "joins, window-functions…";
  };
  drawTags();
  function addTags(text) {
    let added = false;
    for (const part of String(text).split(",")) {
      const t = cleanTag(part);
      if (t && !tags.includes(t)) {
        tags.push(t);
        added = true;
      }
    }
    if (added) {
      drawTags();
      changed();
    }
    return added;
  }
  tagInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (addTags(tagInput.value)) tagInput.value = "";
    } else if (e.key === "Backspace" && !tagInput.value && tags.length) {
      tags.pop();
      drawTags();
      changed();
    }
  });
  // Picking a suggestion from the list adds it straight away.
  tagInput.addEventListener("input", (e) => {
    if (e.inputType === "insertReplacementText" || (!e.inputType && store.allTags().some((t) => t.tag === tagInput.value))) {
      if (addTags(tagInput.value)) tagInput.value = "";
    }
  });
  tagInput.addEventListener("blur", () => {
    if (tagInput.value.trim() && addTags(tagInput.value)) tagInput.value = "";
  });
  el.querySelector("[data-tags]").addEventListener("click", (e) => {
    const rm = e.target.closest("[data-remove-tag]");
    if (rm) {
      tags.splice(Number(rm.dataset.removeTag), 1);
      drawTags();
      changed();
    } else if (e.target === e.currentTarget || e.target === tagChips) tagInput.focus();
  });

  // ---------- template ----------
  const templateSel = el.querySelector("[data-template]");
  templateSel?.addEventListener("change", async () => {
    const next = getTemplate(templateSel.value);
    const current = activeEditor ? activeEditor.getMarkdown() : values.body;
    const untouched = !current.trim() || !textEdited;
    const apply = () => {
      activeEditor?.setMarkdown(next.body);
      textEdited = false;
      values.template = next.id;
      changed();
    };
    if (untouched) return apply();
    const prev = templateSel.dataset.prev || start.template;
    await confirmDialog({
      title: `Start from "${next.name}"?`,
      message: "This replaces the text you've written so far.",
      confirmLabel: "Replace text",
      onConfirm: async () => {
        apply();
        return true;
      },
    });
    if (values.template !== next.id) templateSel.value = prev; // cancelled
  });
  templateSel?.addEventListener("focus", () => (templateSel.dataset.prev = templateSel.value));
  // Changing "Saves to" before you've typed anything switches to that category's template.
  form.parent.addEventListener("change", () => {
    if (!templateSel || textEdited) return;
    const id = templateFor(form.parent.value);
    if (id === templateSel.value) return;
    templateSel.value = id;
    activeEditor?.setMarkdown(getTemplate(id).body);
    values.template = id;
  });

  // ---------- drafts ----------
  let dirty = Boolean(hasDraft);
  let draftTimer;
  const snapshot = () => ({
    parent: form.parent.value,
    title: form.title.value,
    links,
    body: activeEditor ? activeEditor.getMarkdown() : values.body,
    difficulty: form.difficulty.value,
    status: form.status.value,
    tags,
    template: values.template || start.template,
  });
  function saveDraft() {
    try {
      localStorage.setItem(key, JSON.stringify({ ...snapshot(), savedAt: new Date().toISOString() }));
      statusEl.textContent = "Draft saved in this browser";
    } catch {
      /* storage full */
    }
  }
  function changed() {
    dirty = true;
    statusEl.textContent = "Unsaved";
    clearTimeout(draftTimer);
    draftTimer = setTimeout(saveDraft, 600);
  }
  const clearDraft = () => {
    clearTimeout(draftTimer);
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  };
  form.title.addEventListener("input", changed);
  form.parent.addEventListener("change", changed);
  form.difficulty.addEventListener("change", changed);
  form.status.addEventListener("change", changed);

  el.querySelector("[data-discard]")?.addEventListener("click", () => {
    clearDraft();
    dirty = false;
    render(el, param, kind);
  });

  // Leaving keeps the draft, so it's safe; still flush it right away.
  setLeaveGuard(() => {
    if (dirty) saveDraft();
    activeEditor?.destroy();
    activeEditor = null;
    return true;
  });

  const backTo = () => (editing ? href.record(param) : form.parent.value ? href.section(form.parent.value) : "#/");
  const cancel = async (e) => {
    e?.preventDefault();
    if (!dirty) return go(backTo());
    await confirmDialog({
      title: "Discard your changes?",
      message: "Your unsaved changes to this record will be lost.",
      confirmLabel: "Discard",
      onConfirm: async () => {
        clearDraft();
        dirty = false;
        setLeaveGuard(null);
        go(backTo());
        return true;
      },
    });
  };
  el.querySelector("[data-cancel-btn]").addEventListener("click", cancel);
  el.querySelector("[data-cancel]").addEventListener("click", cancel);

  // ---------- save ----------
  let saving = false;
  async function save() {
    if (saving) return;
    errorEl.hidden = true;
    const title = form.title.value.trim();
    if (!title) {
      errorEl.textContent = "Add a title first.";
      errorEl.hidden = false;
      form.title.focus();
      return;
    }
    if (linkInput.value.trim()) addLinks(linkInput.value) && (linkInput.value = "");
    if (tagInput.value.trim()) addTags(tagInput.value) && (tagInput.value = "");
    saving = true;
    saveBtn.disabled = true;
    saveBtn.innerHTML = `${icon("loader-2", "spin")} Saving…`;
    statusEl.textContent = `Saving to ${store.displayPath(form.parent.value)}…`;
    try {
      const newPath = await store.saveRecord({
        path: editing ? param : null,
        parent: form.parent.value,
        title,
        links,
        body: activeEditor ? activeEditor.getMarkdown() : values.body,
        difficulty: form.difficulty.value,
        status: form.status.value,
        tags,
      });
      clearDraft();
      dirty = false;
      try {
        localStorage.setItem(LAST_PARENT_KEY, form.parent.value);
      } catch {
        /* ignore */
      }
      setLeaveGuard(null);
      activeEditor?.destroy();
      activeEditor = null;
      toast(editing ? "Saved to GitHub" : "Record added to GitHub", "success");
      go(href.record(newPath));
    } catch (err) {
      console.error(err);
      saveDraft();
      errorEl.textContent = `${errorText(err)} Your text is kept as a draft in this browser.`;
      errorEl.hidden = false;
      statusEl.textContent = "Not saved";
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      saving = false;
      saveBtn.disabled = false;
      saveBtn.innerHTML = `${icon("cloud-upload")} Save`;
    }
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    save();
  });
  form.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      save();
    }
    // Enter in the title shouldn't submit the form.
    if (e.key === "Enter" && e.target === form.title) e.preventDefault();
  });

  // ---------- editor ----------
  try {
    activeEditor = await createEditor({
      mount: el.querySelector("[data-editor]"),
      markdown: values.body,
      onChange: () => {
        textEdited = true;
        changed();
      },
      onSave: save,
    });
    if (!el.isConnected) {
      activeEditor.destroy();
      activeEditor = null;
      return;
    }
    if (!editing && !values.title) form.title.focus();
  } catch (err) {
    console.error(err);
    el.querySelector("[data-editor]").innerHTML = `<p class="error">The editor couldn't load (${esc(errorText(err))}). Check your connection and reload the page.</p>`;
  }
}
