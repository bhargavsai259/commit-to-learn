import { startRouter, refreshIfLive, render } from "./router.js";
import * as store from "./core/store.js";
import { isOwner, saveToken, clearToken, onTokenChange } from "./core/token.js";
import { verifyToken } from "./core/github.js";
import { CONFIG } from "./config.js";
import { icon, toast, errorText } from "./ui/dom.js";
import { initSidebar } from "./ui/sidebar.js";
import { initSearch } from "./ui/search.js";

const app = document.getElementById("app");
const lockBtn = document.getElementById("lock-btn");
const newBtn = document.getElementById("new-btn");

// ---------- theme (dark by default) ----------

const themeBtn = document.getElementById("theme-btn");
function showTheme() {
  const dark = document.documentElement.dataset.theme !== "light";
  themeBtn.innerHTML = icon(dark ? "sun" : "moon");
  themeBtn.title = dark ? "Switch to light theme" : "Switch to dark theme";
}
themeBtn.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("ctl_theme", next);
  } catch {
    /* ignore */
  }
  showTheme();
  if (location.hash.startsWith("#/r/")) render({ keepScroll: true }); // redraw diagrams in the new colours
});
showTheme();

// ---------- sidebar on small screens ----------

const scrim = document.getElementById("scrim");
const setSidebar = (open) => {
  document.body.classList.toggle("sidebar-open", open);
  scrim.hidden = !open;
};
document.getElementById("menu-btn").addEventListener("click", () => setSidebar(!document.body.classList.contains("sidebar-open")));
scrim.addEventListener("click", () => setSidebar(false));
window.addEventListener("hashchange", () => setSidebar(false));

// ---------- header ----------

function updateHeader() {
  const owner = isOwner();
  newBtn.hidden = !owner;
  lockBtn.hidden = false;
  lockBtn.innerHTML = owner ? `${icon("lock")} Lock` : `${icon("lock-open")} Unlock`;
  lockBtn.title = owner ? "Forget the token on this device" : "Paste your token to add and edit";
}

// New: start in the section you're looking at.
newBtn.addEventListener("click", (e) => {
  const m = location.hash.match(/^#\/(c|r)\/(.+)$/);
  if (!m) return;
  e.preventDefault();
  const section = m[1] === "c" ? m[2] : store.parentOf(m[2]);
  location.hash = `#/new/${section}`;
});

// ---------- unlock ----------

const dialog = document.getElementById("unlock-dialog");
const form = document.getElementById("unlock-form");
const input = document.getElementById("unlock-input");
const remember = document.getElementById("unlock-remember");
const errorEl = document.getElementById("unlock-error");
const submit = document.getElementById("unlock-submit");

lockBtn.addEventListener("click", () => {
  if (isOwner()) {
    clearToken();
    toast("Locked. The token was removed from this browser.");
    return;
  }
  input.value = "";
  errorEl.hidden = true;
  dialog.showModal();
  input.focus();
});
document.getElementById("unlock-cancel").addEventListener("click", () => dialog.close());

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const token = input.value.trim();
  if (!token) return;
  submit.disabled = true;
  submit.textContent = "Checking…";
  try {
    await verifyToken(token);
    saveToken(token, remember.checked);
    dialog.close();
    toast("Unlocked. You can add and edit now.", "success");
  } catch (err) {
    errorEl.textContent =
      err.status === 401 ? "GitHub didn't accept this token. Check it was copied fully and hasn't expired."
      : err.status === 404 ? `The token can't see ${CONFIG.owner}/${CONFIG.repo}. Check the repo name in js/config.js and the token's repository access.`
      : errorText(err);
    errorEl.hidden = false;
  } finally {
    submit.disabled = false;
    submit.textContent = "Unlock";
  }
});

onTokenChange(async () => {
  updateHeader();
  try {
    await store.refresh();
  } catch (err) {
    console.warn(err);
  }
  render({ keepScroll: true });
});

// ---------- start ----------

updateHeader();
initSidebar(document.getElementById("sidebar"));
initSearch();
store.loadCached(); // instant paint from the last visit
startRouter(app);

store
  .refresh()
  .then(refreshIfLive)
  .catch((err) => {
    console.error(err);
    if (!store.allSections().length) {
      app.innerHTML = `<div class="page"><div class="empty">${icon("cloud-off")}<h2>Couldn't load your notes</h2><p>${errorText(err)}. If you opened index.html by double-clicking it, run a local server instead (see README).</p></div></div>`;
    } else {
      toast("Showing saved data. Couldn't reach the latest copy.", "error");
    }
  });
