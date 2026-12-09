// Hash routes work on GitHub Pages with no server setup:
//   #/                      home
//   #/new                   add entry
//   #/entry/<id>            entry detail
//   #/entry/<id>/edit       edit entry

import * as home from "./views/home.js";
import * as entryForm from "./views/entry-form.js";
import * as entryDetail from "./views/entry-detail.js";
import * as entryEdit from "./views/entry-edit.js";

const routes = [
  { pattern: /^\/?$/, view: home, live: true },
  { pattern: /^\/new$/, view: entryForm, live: false },
  { pattern: /^\/entry\/([^/]+)\/edit$/, view: entryEdit, live: false },
  { pattern: /^\/entry\/([^/]+)$/, view: entryDetail, live: true },
];

let container;
let current;

function match() {
  const path = location.hash.replace(/^#/, "") || "/";
  for (const r of routes) {
    const m = path.match(r.pattern);
    if (m) return { route: r, params: m.slice(1).map(decodeURIComponent) };
  }
  return { route: routes[0], params: [] };
}

export async function render({ keepScroll = false } = {}) {
  const { route, params } = match();
  current = route;
  if (!keepScroll) window.scrollTo(0, 0);
  try {
    await route.view.render(container, ...params);
  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class="card empty"><h2>Something went wrong</h2><p class="muted">${String(err.message || err)}</p><a class="btn" href="#/">Go home</a></div>`;
  }
}

/** Re-draw after new data arrives, but never while you are typing in a form. */
export function refreshIfLive() {
  if (current?.live) render({ keepScroll: true });
}

export function startRouter(el) {
  container = el;
  window.addEventListener("hashchange", () => render());
  return render();
}

export const go = (hash) => {
  if (location.hash === hash) render();
  else location.hash = hash;
};
