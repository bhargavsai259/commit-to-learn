// Editor help: shown in the editor's help panel and on the Help page.

const k = (keys) => keys.split(" ").map((x) => `<kbd>${x}</kbd>`).join(" ");
const row = (label, keys) => `<div class="hrow"><span>${label}</span><span>${keys}</span></div>`;

export const HELP_TABS = [
  {
    id: "basics",
    label: "Basics",
    html: `
      <h4><i class="ti ti-keyboard"></i>Format text</h4>
      ${row("Bold", k("Ctrl B"))}
      ${row("Italic", k("Ctrl I"))}
      ${row("Strikethrough", k("Ctrl Shift S"))}
      ${row("Inline code", k("Ctrl E"))}
      ${row("Link", k("Ctrl K"))}
      <p class="htip">Or select some text: a small bar pops up with the same buttons.</p>

      <h4><i class="ti ti-markdown"></i>Type to format</h4>
      ${row("<code>#</code> + space", "Big heading")}
      ${row("<code>##</code> + space", "Heading")}
      ${row("<code>-</code> + space", "Bullet list")}
      ${row("<code>1.</code> + space", "Numbered list")}
      ${row("<code>[ ]</code> + space", "Checkbox")}
      ${row("<code>&gt;</code> + space", "Quote")}
      ${row("<code>\`\`\`sql</code> + Enter", "Code block")}
      ${row("<code>---</code>", "Divider")}
      ${row("<code>\`text\`</code>", "Inline code")}

      <h4><i class="ti ti-slash"></i>Insert anything</h4>
      <p class="htip">On an empty line, type <kbd>/</kbd>, then a word like <em>table</em>, <em>code</em> or <em>tip</em>. Use the arrow keys and <kbd>Enter</kbd>.</p>`,
  },
  {
    id: "blocks",
    label: "Blocks",
    html: `
      <h4><i class="ti ti-source-code"></i>Code blocks</h4>
      <p class="htip">Click <i class="ti ti-source-code"></i> (or type <code>/code</code>), pick the language and paste your code. Spacing is kept exactly. Change the language any time from the box at the top of the block. To leave a code block, press <kbd>Enter</kbd> three times or the down arrow at the end.</p>

      <h4><i class="ti ti-table"></i>Tables</h4>
      <p class="htip">Click <i class="ti ti-table"></i> for a 3 × 3 table. While your cursor is in a table, extra buttons appear in the toolbar to add or remove rows and columns. <kbd>Tab</kbd> moves to the next cell.</p>

      <h4><i class="ti ti-info-square"></i>Callouts</h4>
      <p class="htip">Highlighted boxes for a Note, Tip, Important point, Warning or Caution. Change the type from the box's top-left label. They look the same on GitHub.</p>

      <h4><i class="ti ti-chart-dots-3"></i>Diagrams</h4>
      <p class="htip">Inserts a Mermaid diagram with a preview under it. Edit the text and the picture updates. Example:</p>
      <pre class="hcode">flowchart LR
  Client --> API --> DB</pre>

      <h4><i class="ti ti-photo"></i>Images</h4>
      <p class="htip">Paste an image link (for example from GitHub or Imgur). The image itself isn't uploaded.</p>

      <h4><i class="ti ti-markdown"></i>Markdown view</h4>
      <p class="htip">Shows the raw README text. Handy to paste a whole README at once. Click it again to go back.</p>`,
  },
  {
    id: "shortcuts",
    label: "Shortcuts",
    html: `
      <h4><i class="ti ti-keyboard"></i>All shortcuts</h4>
      ${row("Save and commit", k("Ctrl Enter"))}
      ${row("Open or close help", k("Ctrl /"))}
      ${row("Undo / redo", `${k("Ctrl Z")} ${k("Ctrl Y")}`)}
      ${row("Bold", k("Ctrl B"))}
      ${row("Italic", k("Ctrl I"))}
      ${row("Strikethrough", k("Ctrl Shift S"))}
      ${row("Inline code", k("Ctrl E"))}
      ${row("Link", k("Ctrl K"))}
      ${row("Heading 1 / 2 / 3", k("Ctrl Alt 1-3"))}
      ${row("Normal text", k("Ctrl Alt 0"))}
      ${row("Bullet list", k("Ctrl Shift 8"))}
      ${row("Numbered list", k("Ctrl Shift 7"))}
      ${row("Checklist", k("Ctrl Shift 9"))}
      ${row("Quote", k("Ctrl Shift B"))}
      ${row("Code block", k("Ctrl Alt C"))}
      ${row("Indent list item", k("Tab"))}
      ${row("Outdent list item", k("Shift Tab"))}
      ${row("Line break (same paragraph)", k("Shift Enter"))}
      ${row("Search all notes", k("Ctrl K") + " <small>(outside the editor)</small>")}
      <p class="htip">On a Mac, use <kbd>Cmd</kbd> instead of <kbd>Ctrl</kbd>.</p>`,
  },
];

export const SAMPLE_NOTE = `## Approach

Use a **LEFT JOIN** so every customer stays, then keep rows where \`o.id IS NULL\`. *Italic*, ~~strikethrough~~ and [links](https://leetcode.com) work too.

- [x] Brute force with NOT IN
- [ ] Try the NOT EXISTS version

\`\`\`sql
SELECT c.name AS Customers
FROM Customers c
LEFT JOIN Orders o ON o.customerId = c.id
WHERE o.id IS NULL;
\`\`\`

| Approach | Time | Note |
| --- | --- | --- |
| LEFT JOIN | O(n + m) | Clearest |
| NOT IN | O(n · m) | Breaks with NULLs |

> [!TIP]
> NOT IN returns nothing if the subquery has a NULL.

\`\`\`mermaid
flowchart LR
  Customers --> J{LEFT JOIN} --> Orders
  J --> R[Keep rows with no order]
\`\`\`
`;
