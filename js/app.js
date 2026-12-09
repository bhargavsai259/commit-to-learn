import { startRouter, refreshIfLive, render } from "./router.js";
import * as store from "./services/store.js";
import { isOwner, saveToken, clearToken, onTokenChange } from "./services/token.js";
import { verifyToken } from "./services/github.js";
import { CONFIG } from "./config.js";
import { icon, toast } from "./utils/html.js";

const app = document.getElementById("app");
const lockBtn = document.getElementById("lock-btn");
const addBtn = document.getElementById("add-btn");

function updateHeader() {
  const owner = isOwner();
  addBtn.hidden = !owner;
  lockBtn.hidden = false;
  lockBtn.innerHTML = owner ? `${icon.lock} Lock` : `${icon.unlock} Unlock`;
  lockBtn.title = owner ? "Forget the token on this device" : "Paste your token to add and edit entries";
}

// ---------- unlock dialog ----------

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
  if (CONFIG.owner === "your-github-username") {
    errorEl.textContent = "First set your GitHub username in js/config.js.";
    errorEl.hidden = false;
    return;
  }
  submit.disabled = true;
  submit.textContent = "Checking…";
  try {
    await verifyToken(token);
    saveToken(token, remember.checked);
    dialog.close();
    toast("Unlocked. You can add and edit entries now.", "success");
  } catch (err) {
    errorEl.textContent =
      err.status === 401 ? "GitHub did not accept this token. Check it was copied fully and has not expired."
      : err.status === 404 ? `The token cannot see ${CONFIG.owner}/${CONFIG.repo}. Check the repo name in config.js and the token's repository access.`
      : err.message;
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
store.loadCached(); // instant paint from the last visit
startRouter(app);

store
  .refresh()
  .then(refreshIfLive)
  .catch((err) => {
    console.error(err);
    if (!store.getEntries().length) {
      app.innerHTML = `<div class="card empty"><h2>Could not load data.json</h2><p class="muted">${err.message}. If you are opening index.html by double-clicking it, run a local server instead (see README).</p></div>`;
    } else {
      toast("Showing saved data. Could not reach the latest copy.", "error");
    }
  });
