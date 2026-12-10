# commit-to-learn  [![pages-build-deployment](https://github.com/bhargavsai259/commit-to-learn/actions/workflows/pages/pages-build-deployment/badge.svg)](https://github.com/bhargavsai259/commit-to-learn/actions/workflows/pages/pages-build-deployment)

My daily learning log for **DSA, SQL and System Design**, learning in public.
Every new entry is one commit.

Plain HTML, CSS and JavaScript. No build step: push and it's live on GitHub Pages.

## Setup (once)

1. **Create the repo** `commit-to-learn` on GitHub (public) and push these files to `main`.
2. **Turn on GitHub Pages:** repo → Settings → Pages → *Deploy from a branch* → `main` / `(root)` → Save.
   Your site will be at `https://<your-username>.github.io/commit-to-learn/`.
3. **Edit `js/config.js`:** set `owner` to your GitHub username. Commit and push.
4. **Create a token** (only you need this):
   GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token
   - Repository access: **Only select repositories** → `commit-to-learn`
   - Permissions → Repository permissions → **Contents: Read and write**
   - Set an expiry (e.g. 90 days)
5. **Open your site → click Unlock → paste the token.** Now *Add entry* and *Edit* appear.

## The token is never in the code

- It is saved only in **your** browser (localStorage, or sessionStorage if you untick "Remember").
- Visitors get a read-only site with no buttons and no token.
- Click **Lock** to remove it from a device. If it leaks, revoke it on GitHub and make a new one.
- Never paste it into `config.js` or any file in this repo. GitHub will block the push or cancel the token.

## Folder structure

```
commit-to-learn/
├── index.html            # the only page; views load inside it
├── data.json             # all entries (table data and links, no notes)
├── notes/                # one markdown file per entry, loaded only when opened
├── css/                  # base, layout, components, markdown
└── js/
    ├── app.js            # starts everything, Unlock/Lock
    ├── router.js         # #/  #/new  #/entry/<id>  #/entry/<id>/edit
    ├── config.js         # repo owner, name, branch (NO token)
    ├── services/         # token.js, github.js (API + commits), store.js (data + cache)
    ├── views/            # home, entry-form, entry-detail, entry-edit
    └── utils/            # markdown, links, dates, stats, html helpers
```

## Run it on your computer

Browsers block `fetch()` from a double-clicked file, so use a tiny local server:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then open the address it prints (e.g. http://localhost:3000).

## How it stays fast

- The home page loads only `data.json` (small: no notes inside).
- Notes are separate `.md` files, fetched when you open an entry, or earlier when you hover over its row.
- Markdown tools load only on the detail page; the diagram library loads only if a note has a ` ```mermaid ` block.
- The last data is cached in the browser, so the page appears instantly and then updates.

## Entry format (`data.json`)

```json
{
  "id": "2026-12-09-two-sum",
  "date": "2026-12-09",
  "track": "DSA",                // DSA | SQL | System Design
  "topic": "Hashing",
  "title": "Two Sum",
  "difficulty": "Easy",          // Easy | Medium | Hard
  "status": "Solved",            // Solved | With hints | Couldn't solve
  "minutes": 10,
  "keyIdea": "Map value to index in one pass",
  "links": [{ "url": "https://leetcode.com/problems/two-sum/", "title": "1. Two Sum" }],
  "notesFile": "notes/2026-12-09-two-sum.md",   // or null
  "revisit": "2026-12-12",       // next revision date, null when finished
  "revisions": [{ "date": "2026-12-12", "result": "Revised" }]
}
```

Revisions are scheduled after 3, 7, 14 and 30 days (change `REVISIT_STEPS` in `config.js`).

## Start fresh

The repo ships with sample entries. To start clean, replace `data.json` with:

```json
{ "version": 1, "updatedAt": null, "entries": [] }
```

and delete the files in `notes/`.
