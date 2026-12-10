// How to use commit-to-learn.

import { icon } from "../ui/dom.js";
import { HELP_TABS } from "../editor/help-content.js";

export async function render(el) {
  el.innerHTML = `
    <div class="page page--wide">
      <nav class="crumbs"><a href="#/">${icon("home")}</a>${icon("chevron-right")}<span>Help</span></nav>
      <div class="page-head"><div class="page-head__main">
        <h1 class="page-title">How to use commit-to-learn</h1>
        <p class="page-sub">Your notes live in this GitHub repo. Every save is one commit, and GitHub Pages publishes it.</p>
      </div></div>

      <div class="help-grid">
        <div class="help-card">
          <h3>${icon("lock-open")} Unlock (once per device)</h3>
          <ol>
            <li>Click <strong>Unlock</strong> at the top.</li>
            <li>Paste your fine-grained GitHub token (Contents: read and write, this repo only).</li>
            <li>It's kept only in this browser. <strong>Lock</strong> removes it.</li>
          </ol>
        </div>
        <div class="help-card">
          <h3>${icon("folders")} Categories and subsections</h3>
          <ul>
            <li><strong>Category</strong>: a top-level group like SQL. Add one with <strong>+</strong> in the sidebar.</li>
            <li><strong>Subsection</strong>: a group inside a category or another subsection. Open a section and click <strong>Subsection</strong>.</li>
            <li>Records can sit directly in a category or in any subsection.</li>
            <li>Rename or delete from a section's <strong>⋯</strong> menu.</li>
          </ul>
        </div>
        <div class="help-card">
          <h3>${icon("file-plus")} Add a record</h3>
          <ol>
            <li>Open a section and click <strong>Record</strong> (or <strong>New</strong> at the top).</li>
            <li>Check <strong>Saves to</strong>, type a title.</li>
            <li>Paste links (press Enter after each). Write notes or paste code.</li>
            <li>Click <strong>Save</strong> or press <kbd>Ctrl Enter</kbd>.</li>
          </ol>
        </div>
        <div class="help-card">
          <h3>${icon("pencil")} Edit, move, delete</h3>
          <ul>
            <li>Open a record and click <strong>Edit</strong>.</li>
            <li>To move it, pick another section in <strong>Saves to</strong>.</li>
            <li>Delete from the record's <strong>⋯</strong> menu. GitHub's history keeps old versions.</li>
            <li>Unsaved text is kept as a draft in this browser.</li>
          </ul>
        </div>
        <div class="help-card">
          <h3>${icon("brand-github")} What's saved on GitHub</h3>
          <ul>
            <li>Each category and subsection is a folder under <code>content/</code>.</li>
            <li>Each record is a folder with a <code>README.md</code>.</li>
            <li><code>index.json</code> lists everything so the site loads fast.</li>
            <li>Edited files on github.com? Use <strong>⋯ › Rebuild index</strong> on the home page.</li>
          </ul>
        </div>
        <div class="help-card">
          <h3>${icon("search")} Find things fast</h3>
          <ul>
            <li>Press <kbd>Ctrl K</kbd> to search every record and section.</li>
            <li>Switch light or dark with ${icon("sun")} at the top.</li>
          </ul>
        </div>
      </div>

      <h2 class="section-label">The editor</h2>
      <div class="help-grid">
        ${HELP_TABS.map((t) => `<div class="help-card help-text"><h3>${icon(t.id === "basics" ? "pencil" : t.id === "blocks" ? "layout-grid" : "keyboard")} ${t.label}</h3>${t.html}</div>`).join("")}
      </div>
    </div>`;
}
