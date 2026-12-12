// Hash routes work on GitHub Pages with no server setup:
//   #/                 home (all categories)
//   #/c/<path>         a category or subsection, e.g. #/c/sql/joins
//   #/r/<path>         a record, e.g. #/r/sql/joins/customers-who-never-order
//   #/r/<path>@<id>    a record, scrolled to a heading (from search), or @revise for revise mode
//   #/t  #/t/<tag>     all tags, or every record with one tag
//   #/new/<path>       new record inside a section (#/new picks one)
//   #/edit/<path>      edit a record
//   #/help             how to use the app

import * as home from "./views/home.js";
import * as section from "./views/section.js";
import * as record from "./views/record.js";
import * as recordForm from "./views/record-form.js";
import * as help from "./views/help.js";
import * as tags from "./views/tags.js";
import { setCurrent } from "./ui/sidebar.js";
import { esc } from "./ui/dom.js";

const routes = [
  { pattern: /^\/?$/, view: home, kind: "home", live: true },
  { pattern: /^\/c\/(.+)$/, view: section, kind: "section", live: true },
  { pattern: /^\/r\/(.+)$/, view: record, kind: "record", live: true },
  { pattern: /^\/new(?:\/(.+))?$/, view: recordForm, kind: "new", live: false },
  { pattern: /^\/edit\/(.+)$/, view: recordForm, kind: "edit", live: false },
  { pattern: /^\/help$/, view: help, kind: "help", live: true },
  { pattern: /^\/t(?:\/(.+))?$/, view: tags, kind: "tags", live: true },
];

let container;
let current;
let leaveGuard = null;

/** A view can block navigation (e.g. unsaved changes). Return true to allow leaving. */
export const setLeaveGuard = (fn) => (leaveGuard = fn);

function match() {
  const path = decodeURIComponent(location.hash.replace(/^#/, "")) || "/";
  for (const r of routes) {
    const m = path.match(r.pattern);
    if (m) return { route: r, param: (m[1] || "").replace(/\/+$/, "") };
  }
  return { route: routes[0], param: "" };
}

let lastHash = location.hash;

export async function render({ keepScroll = false } = {}) {
  let { route, param } = match();
  current = route;
  leaveGuard = null;
  lastHash = location.hash;
  // "#/r/<path>@<anchor>": the anchor is a heading to scroll to, or "revise".
  let anchor = "";
  if (route.kind === "record" && param.includes("@")) [param, anchor] = [param.slice(0, param.indexOf("@")), param.slice(param.indexOf("@") + 1)];
  setCurrent(route.kind, param);
  if (!keepScroll) container.scrollTo?.(0, 0), window.scrollTo(0, 0);
  try {
    await route.view.render(container, param, route.kind, anchor);
  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class="page"><div class="empty"><i class="ti ti-alert-triangle"></i><h2>Something went wrong</h2><p>${esc(err.message || err)}</p><a class="btn" href="#/">Go home</a></div></div>`;
  }
}

/** Re-draw after new data arrives, but never while you are typing in a form. */
export function refreshIfLive() {
  if (current?.live) render({ keepScroll: true });
}

export function startRouter(el) {
  container = el;
  window.addEventListener("hashchange", () => {
    if (leaveGuard && !leaveGuard()) {
      history.replaceState(null, "", lastHash || "#/"); // stay on the page
      return;
    }
    render();
  });
  return render();
}

export const go = (hash) => {
  if (location.hash === hash) render();
  else location.hash = hash;
};
