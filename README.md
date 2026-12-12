# commit-to-learn

My learning notes, organised as **categories › subsections › records**. I learn in public, and every save is one commit.

Plain HTML, CSS and JavaScript with no build step: push it and GitHub Pages publishes it. Dark theme by default, with a light theme too.

## How the notes are stored

Each category and subsection is a folder. Each record is a folder with a `README.md`, so the notes also read well on GitHub.

```
content/
├── sql/                              ← category
│   ├── _section.json                 ← name, icon and colour
│   └── joins/                        ← subsection (any depth)
│       ├── _section.json
│       └── customers-who-never-order/
│           └── README.md             ← one record: title and links on top, then your notes
└── system-design/
    └── queues/
        └── design-a-tee-time-waitlist/README.md
index.json                            ← table of contents the site loads (kept up to date by the app)
search.json                           ← the text of every note, for search (kept up to date by the app)
```

A record's header can also hold `difficulty` (easy, medium, hard), `status` (learning, needs-revision, done) and `tags`.

| You do this in the app | Commit |
|---|---|
| Add a category or subsection | adds `content/<path>/_section.json`, updates `index.json` |
| Add a record | adds `content/<path>/README.md`, updates `index.json` and `search.json` |
| Edit a record | updates its `README.md` (and `index.json`, `search.json`) |
| Move a record (change *Saves to*) | deletes the old README and adds the new one in **one** commit |
| Rename a section | updates its `_section.json` (the folder keeps its name) |
| Delete a record or section | deletes its files, updates `index.json` |

If you edit files directly on github.com, open the home page's **⋯ › Rebuild index from GitHub**.

## Setup (once)

1. Push this repo to GitHub (public), on the `main` branch.
2. **Turn on GitHub Pages:** repo → Settings → Pages → *Deploy from a branch* → `main` / `(root)`.
3. Check `owner` in `js/config.js` is your GitHub username.
4. **Create a token** that only you will use. On GitHub, go to Settings → Developer settings → Personal access tokens → **Fine-grained tokens**:
   - Repository access: **Only select repositories** → `commit-to-learn`
   - Repository permissions → **Contents: Read and write**
5. Open your site, click **Unlock** and paste the token.

The token is kept only in your browser (localStorage). It's never in the code. Visitors get a read-only site. **Lock** removes the token. Never put it in any file in this repo.

## Revising

- **Revise mode** (press **R** on a note): each `###` heading becomes a question with a hidden answer. Rate each one *Got it* or *Again*.
- **Mark as revised** schedules the note again after 1, 3, 7, 21, then 60 days. The home page lists what's **due today**. The schedule is kept in your browser (localStorage).
- **Search** (Ctrl K or /) looks inside every note. Type `#tag` to search by tag.
- **Templates**: new records start from their category's template (SQL problem, DSA problem, System design, Concept, Interview Q&A).

## The editor

A rich text editor (TipTap) that saves as markdown:

- headings, bold, italic, strikethrough, inline code and links
- bullet, numbered and checkbox lists, and quotes
- code blocks with a language picker, highlighting and a Copy button
- tables, GitHub-style callouts (`> [!TIP]`), images from a link, and Mermaid diagrams with a live preview
- a `/` menu, a floating bar when you select text, a Markdown view, and full screen

Press **Ctrl /** or click **?** in the toolbar for help. The **Help** page in the top bar covers everything.

The editor is pre-bundled in `vendor/tiptap.bundle.js`, so there's still no build step. To update it, run `cd tools/editor-bundle && npm install && npm run build`.

## Run it on your computer

Browsers block `fetch()` from a double-clicked file, so use a small local server:

```bash
npx serve .
# or
python3 -m http.server 8000
```

## Folder structure

```
index.html          the only page
index.json          table of contents
content/            your notes (folders and README.md files)
css/                app.css (layout and theme), content.css (rendered notes), editor.css
js/
├── app.js          start-up, theme, Unlock/Lock
├── router.js       #/  #/c/<section>  #/r/<record>  #/new/<section>  #/edit/<record>  #/help
├── config.js       repo owner, name and branch (NO token)
├── core/           github.js (API and commits), store.js (index, search and changes), readme.js, token.js, revise.js
├── ui/             sidebar, search (Ctrl K), dialogs, helpers
├── views/          home, section, record (and revise mode), record-form, tags, help
├── editor/         rich text editor, its help, and note templates
└── render/         markdown → HTML for the record page
vendor/             pre-built editor bundle, fonts, icons, markdown libraries
tools/              how the editor bundle and the icon font are built
```
