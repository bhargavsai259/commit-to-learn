import { startRouter, refreshIfLive, render } from "./router.js";
import * as store from "./core/store.js";
import { isOwner, saveToken, clearToken, onTokenChange } from "./core/token.js";
import { verifyToken, commitFiles } from "./core/github.js";
import { VAULT_PATH, HAS_EMBEDDED_VAULT, loadVault, encryptToken, decryptToken } from "./core/vault.js";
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
  lockBtn.title = owner ? "Forget the token on this device" : HAS_EMBEDDED_VAULT ? "Enter your password to add and edit" : "Paste your token to add and edit";
}

// New: start in the section you're looking at.
newBtn.addEventListener("click", (e) => {
  const m = location.hash.match(/^#\/(c|r)\/(.+)$/);
  if (!m) return;
  e.preventDefault();
  const section = m[1] === "c" ? m[2] : store.parentOf(m[2]);
  location.hash = `#/new/${section}`;
});

// ---------- keyboard shortcuts (not while typing) ----------
//   /  search      R  revise mode on a note      E  edit the note      N  new record

document.addEventListener("keydown", (e) => {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.("input, textarea, select, [contenteditable], dialog[open]")) return;
  const rec = location.hash.match(/^#\/r\/([^@]+)(@.*)?$/);
  const k = e.key.toLowerCase();
  if (e.key === "/") {
    e.preventDefault();
    document.getElementById("search-btn").click();
  } else if (k === "r" && rec && !rec[2]?.startsWith("@revise")) {
    location.hash = `#/r/${rec[1]}@revise`;
  } else if (k === "e" && rec && isOwner()) {
    location.hash = `#/edit/${rec[1]}`;
  } else if (k === "n" && isOwner() && !location.hash.startsWith("#/new") && !location.hash.startsWith("#/edit")) {
    newBtn.click(); // starts in the section you're looking at
  }
});

// ---------- unlock ----------
// Two ways in: your password (decrypts js/vault-data.js or vault.json) or pasting the token.
// If js/vault-data.js is filled in, the dialog asks only for the password ("Paste token instead"
// stays as a fallback). Otherwise, pasting the token with an "Unlock password" (re)creates vault.json.

const dialog = document.getElementById("unlock-dialog");
const form = document.getElementById("unlock-form");
const input = document.getElementById("unlock-input");
const pwInput = document.getElementById("unlock-password");
const newPwInput = document.getElementById("unlock-new-password");
// vault-data.js wins over vault.json, so saving a vault.json would do nothing: hide that option.
if (HAS_EMBEDDED_VAULT) document.getElementById("unlock-new-password-field").hidden = true;
const pwPanel = document.getElementById("unlock-pw-panel");
const tokenPanel = document.getElementById("unlock-token-panel");
const modeBtn = document.getElementById("unlock-mode");
const remember = document.getElementById("unlock-remember");
const errorEl = document.getElementById("unlock-error");
const submit = document.getElementById("unlock-submit");

let vault = null;
const vaultReady = loadVault().then((v) => (vault = v));
let mode = "token";

function setMode(next) {
  mode = next === "password" && vault ? "password" : "token";
  pwPanel.hidden = mode !== "password";
  tokenPanel.hidden = mode !== "token";
  modeBtn.hidden = !vault;
  modeBtn.textContent = mode === "password" ? "Paste token instead" : "Use password instead";
  errorEl.hidden = true;
  (mode === "password" ? pwInput : input).focus();
}

const friendly = (message) => Object.assign(new Error(message), { friendly: true });

lockBtn.addEventListener("click", async () => {
  if (isOwner()) {
    clearToken();
    toast("Locked. The token was removed from this browser.");
    return;
  }
  input.value = pwInput.value = newPwInput.value = "";
  errorEl.hidden = true;
  dialog.showModal();
  await vaultReady;
  setMode("password");
});
modeBtn.addEventListener("click", () => setMode(mode === "password" ? "token" : "password"));
document.getElementById("unlock-cancel").addEventListener("click", () => dialog.close());

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorEl.hidden = true;
  submit.disabled = true;
  try {
    let token;
    let newPassword = "";
    if (mode === "password") {
      const password = pwInput.value;
      if (!password) throw friendly("Enter your password.");
      submit.textContent = "Decrypting…";
      try {
        token = await decryptToken(vault, password);
      } catch {
        throw friendly("Wrong password. Try again, or paste your token instead.");
      }
    } else {
      token = input.value.trim();
      if (!token) throw friendly("Paste your GitHub token.");
      newPassword = HAS_EMBEDDED_VAULT ? "" : newPwInput.value;
    }

    submit.textContent = "Checking…";
    await verifyToken(token);
    saveToken(token, remember.checked);
    dialog.close();
    toast("Unlocked. You can add and edit now.", "success");

    if (newPassword) {
      try {
        const blob = await encryptToken(token, newPassword);
        await commitFiles(() => [{ path: VAULT_PATH, content: JSON.stringify(blob, null, 2) + "\n" }], "Update password unlock (vault.json)");
        vault = blob; // works on this device right away; elsewhere once GitHub Pages updates
        toast("Password unlock saved. Next time, unlock with your password.", "success");
      } catch (err) {
        console.error(err);
        toast(`Unlocked, but the password couldn't be saved: ${errorText(err)}`, "error");
      }
    }
  } catch (err) {
    errorEl.textContent =
      err.friendly ? err.message
      : err.status === 401 && mode === "password" && HAS_EMBEDDED_VAULT ? "The saved token has expired or was revoked. Make a new token, run tools/vault-generator.html again and push the new js/vault-data.js."
      : err.status === 401 && mode === "password" ? "The saved token has expired or was revoked. Paste a new token and set your password again."
      : err.status === 401 ? "GitHub didn't accept this token. Check it was copied fully and hasn't expired."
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
