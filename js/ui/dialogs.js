// Small modal forms: confirm, add/rename a category or section.

import * as store from "../core/store.js";
import { COLORS, ICONS } from "../config.js";
import { esc, icon, toast, errorText } from "./dom.js";

const dialog = () => document.getElementById("app-dialog");

/** Shows a form in the shared dialog. `onSubmit` may throw to show an error and keep it open. */
function openForm({ title, intro = "", fields = "", submitLabel = "Save", danger = false, onSubmit, onReady }) {
  const dlg = dialog();
  dlg.innerHTML = `
    <form class="dialog__body" novalidate>
      <h2 class="dialog__title">${esc(title)}</h2>
      ${intro ? `<p class="muted">${intro}</p>` : ""}
      ${fields}
      <p class="error" data-error hidden></p>
      <div class="dialog__actions">
        <button type="button" class="btn btn--ghost" data-cancel>Cancel</button>
        <button type="submit" class="btn ${danger ? "btn--danger-solid" : "btn--primary"}" data-submit>${esc(submitLabel)}</button>
      </div>
    </form>`;
  const form = dlg.querySelector("form");
  const errorEl = form.querySelector("[data-error]");
  const submit = form.querySelector("[data-submit]");

  return new Promise((resolve) => {
    let result;
    const close = () => dlg.close();
    form.querySelector("[data-cancel]").addEventListener("click", close);
    dlg.addEventListener("close", () => resolve(result), { once: true });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      errorEl.hidden = true;
      submit.disabled = true;
      const label = submit.innerHTML;
      submit.innerHTML = `${icon("loader-2", "spin")} Saving…`;
      try {
        result = await onSubmit(form);
        if (result !== false) close();
      } catch (err) {
        console.error(err);
        errorEl.textContent = errorText(err);
        errorEl.hidden = false;
      } finally {
        submit.disabled = false;
        submit.innerHTML = label;
      }
    });
    dlg.showModal();
    onReady?.(form);
    form.querySelector("input:not([type=hidden]), button[data-submit]")?.focus();
  });
}

export function confirmDialog({ title, message, confirmLabel = "Delete", danger = true, onConfirm }) {
  return openForm({ title, intro: message, submitLabel: confirmLabel, danger, onSubmit: async () => (onConfirm ? onConfirm() : true) });
}

function pickerHtml(section = {}, withLook = true) {
  if (!withLook) return "";
  const color = section.color || "";
  const ic = section.icon || "folder";
  return `
    <div class="field">
      <span class="field__label">Icon</span>
      <div class="icon-pick" role="radiogroup" aria-label="Icon">
        ${ICONS.map((n) => `<button type="button" class="icon-opt" role="radio" data-icon="${n}" aria-checked="${n === ic}" aria-label="${n}">${icon(n)}</button>`).join("")}
      </div>
    </div>
    <div class="field">
      <span class="field__label">Colour</span>
      <div class="swatches" role="radiogroup" aria-label="Colour">
        <button type="button" class="swatch" role="radio" data-color="" aria-checked="${!color}" aria-label="No colour" style="--c: var(--border-strong)"></button>
        ${COLORS.map((c) => `<button type="button" class="swatch col-${c}" role="radio" data-color="${c}" aria-checked="${c === color}" aria-label="${c}"></button>`).join("")}
      </div>
    </div>`;
}

function wirePickers(form) {
  for (const group of form.querySelectorAll('[role="radiogroup"]')) {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest('[role="radio"]');
      if (!btn) return;
      group.querySelectorAll('[role="radio"]').forEach((b) => b.setAttribute("aria-checked", String(b === btn)));
    });
  }
}
const picked = (form, attr) => form.querySelector(`[data-${attr}][aria-checked="true"]`)?.dataset[attr];

/** Add a top-level category (parent "") or a subsection inside `parent`. Resolves to the new path. */
export function addSectionDialog(parent = "") {
  const isCategory = !parent;
  const where = parent ? store.displayPath(parent) : "";
  return openForm({
    title: isCategory ? "New category" : "New subsection",
    intro: isCategory ? "A top-level group, like SQL or System design." : `Inside <strong>${esc(where)}</strong>.`,
    fields: `
      <label class="field">
        <span class="field__label">Name</span>
        <input class="input" name="name" required maxlength="60" placeholder="${isCategory ? "System design" : "Window functions"}" autocomplete="off">
      </label>
      ${pickerHtml({ color: isCategory ? "violet" : "", icon: isCategory ? "folder" : "folder" }, true)}`,
    submitLabel: isCategory ? "Create category" : "Create subsection",
    onReady: wirePickers,
    onSubmit: async (form) => {
      const name = form.name.value.trim();
      if (!name) throw new Error("Enter a name.");
      const path = await store.createSection({ parent, name, icon: picked(form, "icon"), color: picked(form, "color") || undefined });
      toast(`${isCategory ? "Category" : "Subsection"} created`, "success");
      return path;
    },
  });
}

export function editSectionDialog(path) {
  const s = store.getSection(path);
  if (!s) return Promise.resolve(false);
  return openForm({
    title: "Rename",
    intro: "Only the name and look change. The folder on GitHub keeps its name, so links keep working.",
    fields: `
      <label class="field">
        <span class="field__label">Name</span>
        <input class="input" name="name" required maxlength="60" value="${esc(s.name)}" autocomplete="off">
      </label>
      ${pickerHtml(s, true)}`,
    submitLabel: "Save",
    onReady: wirePickers,
    onSubmit: async (form) => {
      const name = form.name.value.trim();
      if (!name) throw new Error("Enter a name.");
      await store.updateSection(path, { name, icon: picked(form, "icon"), color: picked(form, "color") || "" });
      toast("Saved", "success");
      return path;
    },
  });
}

export function deleteSectionDialog(path) {
  const s = store.getSection(path);
  if (!s) return Promise.resolve(false);
  const records = store.countRecords(path);
  const subs = store.countSections(path);
  const parts = [];
  if (subs) parts.push(`${subs} subsection${subs === 1 ? "" : "s"}`);
  if (records) parts.push(`${records} record${records === 1 ? "" : "s"}`);
  return confirmDialog({
    title: `Delete “${s.name}”?`,
    message: parts.length
      ? `This also deletes <strong>${parts.join(" and ")}</strong> inside it. You can still get them back from the repo's history on GitHub.`
      : "It's empty, so nothing else is deleted.",
    confirmLabel: "Delete",
    onConfirm: async () => {
      await store.deleteSection(path);
      toast("Deleted", "success");
      return true;
    },
  });
}

export function deleteRecordDialog(path) {
  const r = store.getRecord(path);
  if (!r) return Promise.resolve(false);
  return confirmDialog({
    title: `Delete “${r.title}”?`,
    message: "Its README is removed from the repo. You can still get it back from the repo's history on GitHub.",
    confirmLabel: "Delete",
    onConfirm: async () => {
      await store.deleteRecord(path);
      toast("Deleted", "success");
      return true;
    },
  });
}

/** A tiny one-field prompt (used by the editor for links, images and code languages). */
export function promptDialog({ title, label, value = "", placeholder = "", submitLabel = "Insert", extra = "" }) {
  return openForm({
    title,
    fields: `
      <label class="field">
        <span class="field__label">${esc(label)}</span>
        <input class="input" name="value" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off">
      </label>${extra}`,
    submitLabel,
    onSubmit: async (form) => ({ value: form.value.value.trim(), form }),
  });
}

/** Ask for a language and the code, then return both. */
export function codeDialog({ languages }) {
  return openForm({
    title: "Paste code",
    fields: `
      <label class="field">
        <span class="field__label">Language</span>
        <select class="select" name="lang">
          ${languages.map((l) => `<option value="${l.id}" ${l.id === localStorage.getItem("ctl_last_lang") ? "selected" : ""}>${esc(l.name)}</option>`).join("")}
        </select>
      </label>
      <label class="field">
        <span class="field__label">Code</span>
        <textarea class="textarea mono" name="code" rows="10" spellcheck="false" placeholder="Paste your code here"></textarea>
      </label>`,
    submitLabel: "Insert code",
    onReady: (form) => setTimeout(() => form.code.focus(), 0),
    onSubmit: async (form) => {
      try {
        localStorage.setItem("ctl_last_lang", form.lang.value);
      } catch {
        /* ignore */
      }
      return { lang: form.lang.value, code: form.code.value.replace(/\s+$/, "") };
    },
  });
}
