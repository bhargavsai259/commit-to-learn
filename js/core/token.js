// The token lives only in this browser (never in the repo).
// "Remember" uses localStorage; otherwise sessionStorage (gone when the tab closes).

const KEY = "ctl_github_token";
const listeners = new Set();

function safeGet(storage) {
  try {
    return storage.getItem(KEY);
  } catch {
    return null;
  }
}

export function getToken() {
  return safeGet(sessionStorage) || safeGet(localStorage);
}

export const isOwner = () => Boolean(getToken());

export function saveToken(token, remember = true) {
  clearToken(false);
  try {
    (remember ? localStorage : sessionStorage).setItem(KEY, token.trim());
  } catch {
    /* storage blocked */
  }
  listeners.forEach((fn) => fn());
}

export function clearToken(notify = true) {
  try {
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  if (notify) listeners.forEach((fn) => fn());
}

export const onTokenChange = (fn) => listeners.add(fn);
