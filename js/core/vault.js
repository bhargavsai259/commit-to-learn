// Password unlock: the GitHub token, encrypted with a password you choose.
//
// vault.json (in the repo, public) = { version, kdf, iterations, salt, iv, data }
//   - PBKDF2-SHA256 turns the password + salt into an AES key (slow on purpose).
//   - AES-GCM encrypts the token. A wrong password fails to decrypt instead of giving garbage.
// Your password and the plain token are never saved anywhere. Use a long password:
// anyone can download vault.json and try guesses offline.

export const VAULT_PATH = "vault.json";
const ITERATIONS = 600000;

const enc = new TextEncoder();
const dec = new TextDecoder();
const toB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function deriveKey(password, salt, iterations) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

/** Encrypt `token` with `password`. Returns the object to save as vault.json. */
export async function encryptToken(token, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt, ITERATIONS);
  const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(token.trim()));
  return {
    version: 1,
    kdf: "PBKDF2-SHA256",
    iterations: ITERATIONS,
    salt: toB64(salt),
    iv: toB64(iv),
    data: toB64(data),
  };
}

/** Decrypt the token. Throws if the password is wrong or the vault was changed. */
export async function decryptToken(vault, password) {
  const key = await deriveKey(password, fromB64(vault.salt), vault.iterations || ITERATIONS);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(vault.iv) }, key, fromB64(vault.data));
  return dec.decode(plain);
}

/** Read vault.json from the published site. Returns null if there isn't one yet. */
export async function loadVault() {
  try {
    const res = await fetch(VAULT_PATH, { cache: "no-store" });
    if (!res.ok) return null;
    const v = await res.json();
    return v && v.salt && v.iv && v.data ? v : null;
  } catch {
    return null;
  }
}
