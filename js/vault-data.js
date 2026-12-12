// Password-only unlock: your GitHub token, encrypted with your password.
//
// How to fill this in:
//   1. Open tools/vault-generator.html in your browser (double-click it).
//   2. Paste your GitHub token, choose a password, click Generate.
//   3. Copy the output and replace this whole file with it, then commit and push.
//
// When VAULT_DATA is filled in, the Unlock button asks only for your password.
// When it is null, the app works as before (paste the token, or use vault.json).
//
// This data is encrypted, so it's safe to commit. But anyone can download it and
// try passwords offline, so use a long password (4+ random words, or 16+ characters).
// NEVER paste the plain token here.

export const VAULT_DATA = null;
