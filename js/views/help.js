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

      <h2 class="section-label">Revise your notes</h2>
      <div class="help-grid">
        <div class="help-card">
          <h3>${icon("cards")} Revise mode</h3>
          <ol>
            <li>Open a note and click <strong>Revise mode</strong> (or press <kbd>R</kbd>).</li>
            <li>Each <code>###</code> heading becomes a question with its answer hidden. Try to answer, then click <strong>Show answer</strong> (<kbd>Space</kbd>).</li>
            <li>Click <strong>Got it</strong> (<kbd>G</kbd>) or <strong>Again</strong> (<kbd>A</kbd>). <kbd>J</kbd> / <kbd>K</kbd> move between questions.</li>
            <li>At the end, click <strong>Mark as revised</strong>.</li>
          </ol>
          <p class="faint">Write notes as questions (<code>### 1. What is RAG?</code>) and they work as flashcards. Notes with no <code>###</code> use <code>##</code> headings.</p>
        </div>
        <div class="help-card">
          <h3>${icon("history")} Due for revision</h3>
          <ul>
            <li><strong>Mark as revised</strong> on a note schedules it again after <strong>1, 3, 7, 21, then 60 days</strong>.</li>
            <li>If you pressed <strong>Again</strong> on any question, it starts over at 1 day.</li>
            <li>The home page lists what's <strong>due today</strong>. Click <strong>Revise</strong> to start.</li>
            <li>The schedule is kept in this browser, so your phone and laptop each keep their own.</li>
          </ul>
        </div>
        <div class="help-card">
          <h3>${icon("search")} Search everything</h3>
          <ul>
            <li>Press <kbd>Ctrl K</kbd> or <kbd>/</kbd>. It searches titles, tags <strong>and the text inside every note</strong>, including code.</li>
            <li>Results inside a note open it at that heading.</li>
            <li>Type <kbd>#</kbd> to search by tag, e.g. <code>#joins</code>.</li>
          </ul>
        </div>
        <div class="help-card">
          <h3>${icon("tag")} Tags, difficulty and status</h3>
          <ul>
            <li>Set them when you add or edit a record. Tags: type one and press Enter.</li>
            <li><strong>Difficulty</strong>: easy, medium, hard. <strong>Status</strong>: learning, needs revision, done.</li>
            <li>Click a tag to see every note with it, from all categories. <a href="#/t">All tags</a>.</li>
            <li>On a section page, filter records by difficulty and status, e.g. <em>Hard + Needs revision</em>.</li>
          </ul>
        </div>
        <div class="help-card">
          <h3>${icon("template")} Templates</h3>
          <ul>
            <li>A new record starts from its category's template: <strong>SQL problem</strong>, <strong>DSA problem</strong> or <strong>System design</strong>.</li>
            <li>Change it with <strong>Start from</strong> above the editor (also <em>Concept</em>, <em>Interview Q&amp;A</em>, <em>Blank</em>).</li>
            <li>Fill in <strong>Key idea</strong> and <strong>Mistakes I made</strong>. They're what help most when you revise months later.</li>
          </ul>
        </div>
        <div class="help-card">
          <h3>${icon("keyboard")} Shortcuts</h3>
          <ul>
            <li><kbd>Ctrl K</kbd> or <kbd>/</kbd> search</li>
            <li><kbd>R</kbd> revise mode on a note · <kbd>E</kbd> edit it · <kbd>N</kbd> new record</li>
            <li>In revise mode: <kbd>Space</kbd> show · <kbd>G</kbd> got it · <kbd>A</kbd> again · <kbd>J</kbd>/<kbd>K</kbd> move</li>
            <li>In the editor: <kbd>Ctrl Enter</kbd> save · <kbd>Ctrl /</kbd> editor help</li>
          </ul>
        </div>
      </div>

      <h2 class="section-label">Add and organise</h2>
      <div class="help-grid">
        <div class="help-card">
          <h3>${icon("lock-open")} Unlock (once per device)</h3>
          <ol>
            <li>Click <strong>Unlock</strong> at the top.</li>
            <li>Paste your fine-grained GitHub token (Contents: read and write, this repo only).</li>
            <li>Optional: also fill in <strong>Unlock password</strong> (14+ characters). Next time you only type the password.</li>
            <li>It's kept only in this browser. <strong>Lock</strong> removes it.</li>
          </ol>
          <p class="muted">Password unlock saves an encrypted copy of the token as <code>vault.json</code>. When the token expires, paste a new one with your password again.</p>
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
            <li>Paste links (press Enter after each). Add difficulty, status and tags if you like.</li>
            <li>Fill in the template, or pick another with <strong>Start from</strong>.</li>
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
            <li>Difficulty, status and tags are saved at the top of the <code>README.md</code>.</li>
            <li><code>index.json</code> lists everything so the site loads fast. <code>search.json</code> holds the text for search.</li>
            <li>Edited files on github.com? Use <strong>⋯ › Rebuild index</strong> on the home page.</li>
          </ul>
        </div>
        <div class="help-card">
          <h3>${icon("sun")} Look and feel</h3>
          <ul>
            <li>Switch light or dark with ${icon("sun")} at the top.</li>
            <li>Fonts, icons and the markdown tools load from this site, so notes open even if a CDN is blocked.</li>
          </ul>
        </div>
      </div>

      <h2 class="section-label">The editor</h2>
      <div class="help-grid">
        ${HELP_TABS.map((t) => `<div class="help-card help-text"><h3>${icon(t.id === "basics" ? "pencil" : t.id === "blocks" ? "layout-grid" : "keyboard")} ${t.label}</h3>${t.html}</div>`).join("")}
      </div>
    </div>`;
}
