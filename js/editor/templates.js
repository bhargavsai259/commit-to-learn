// Starting text for a new record. The form picks one from the category's name
// (SQL → "SQL problem", DSA → "DSA problem", System design → "System design");
// you can switch with the "Start from" menu above the editor.

export const TEMPLATES = [
  { id: "blank", name: "Blank", body: "" },
  {
    id: "sql",
    name: "SQL problem",
    body: `> [!TIP]
> **Key idea:** one line you'll remember in 3 months.

## Problem
What the question asks, in your own words.

## Approach
1. First step
2. Next step

## Solution
\`\`\`sql
SELECT …
\`\`\`

## Time and space
About O(n) with an index on …

> [!WARNING]
> **Mistakes I made:** what went wrong the first time.

## Related
- A similar problem`,
  },
  {
    id: "dsa",
    name: "DSA problem",
    body: `> [!TIP]
> **Pattern:** two pointers, sliding window, BFS… **Key idea:** one line.

## Problem
What the question asks, in your own words. Note the constraints.

## Approach
1. Brute force first: …
2. Better: …

## Solution
\`\`\`python
def solve():
    pass
\`\`\`

## Time and space
Time O(…), space O(…).

## Edge cases
- Empty input
- One element

> [!WARNING]
> **Mistakes I made:** what went wrong the first time.

## Related
- A similar problem`,
  },
  {
    id: "system-design",
    name: "System design",
    body: `> [!TIP]
> **One-line design:** the core idea in a sentence.

## Requirements
- **Functional:** what users can do
- **Non-functional:** scale, latency, availability

## Numbers
Users, requests per second, storage per year.

## High-level design
\`\`\`mermaid
flowchart LR
  Client --> API --> DB[(Database)]
\`\`\`

## Deep dive
### Data model
Tables or documents, and the keys you look things up by.

### Bottlenecks and how to fix them
Caching, queues, sharding…

## Trade-offs
| Choice | Why | Cost |
|---|---|---|
| SQL vs NoSQL | … | … |

> [!WARNING]
> **What I'd forget in an interview:** …`,
  },
  {
    id: "concept",
    name: "Concept / topic",
    body: `> [!TIP]
> **In one line:** what it is and why it matters.

## How it works
Explain it as if to a friend.

## Example
A small, concrete example.

## When to use it (and when not)
- Use it when …
- Avoid it when …

> [!IMPORTANT]
> **Remember:** the 2–3 points worth revising.

## Sources
- Link or book`,
  },
  {
    id: "qa",
    name: "Interview Q&A",
    body: `> [!TIP]
> Each ### heading is a question. Use **Revise mode** on this note to hide the answers and test yourself.

### 1. Question?
Answer.

### 2. Question?
Answer.`,
  },
];

export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];

/** Which template a new record in `sectionPath` starts with. */
export function templateFor(sectionPath = "") {
  const top = sectionPath.split("/")[0].toLowerCase();
  if (/sql|database/.test(top)) return "sql";
  if (/dsa|algo|leetcode|coding/.test(top)) return "dsa";
  if (/system/.test(top)) return "system-design";
  if (/interview|q-?a/.test(sectionPath.toLowerCase())) return "qa";
  return "blank";
}
