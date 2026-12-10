// Talks to the GitHub REST API.
// commitFiles() writes, moves and deletes several files in ONE commit.

import { CONFIG } from "../config.js";
import { getToken } from "./token.js";

const API = "https://api.github.com";
const repoPath = () => `/repos/${CONFIG.owner}/${CONFIG.repo}`;
const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");
const branch = () => encodeURIComponent(CONFIG.branch);

async function gh(path, { method = "GET", body, accept = "application/vnd.github+json", token = getToken() } = {}) {
  const res = await fetch(API + path, {
    method,
    cache: "no-store",
    headers: {
      Accept: accept,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let detail = "";
    try {
      detail = (await res.json()).message || "";
    } catch {
      /* not JSON */
    }
    const err = new Error(
      res.status === 401 ? "Your token was rejected or has expired. Lock, then unlock with a new token."
      : res.status === 403 && /rate limit/i.test(detail) ? "GitHub's rate limit was reached. Wait a few minutes and try again."
      : `GitHub ${res.status}${detail ? `: ${detail}` : ""}`
    );
    err.status = res.status;
    throw err;
  }
  return res;
}

/** Read a file's text straight from the repo (always the latest). Returns null if missing. */
export async function readFile(path) {
  try {
    const res = await gh(`${repoPath()}/contents/${encodePath(path)}?ref=${branch()}`, {
      accept: "application/vnd.github.raw+json",
    });
    return await res.text();
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

/** Every file path in the repo under `prefix` (e.g. "content/sql/"). */
export async function listFiles(prefix) {
  const res = await gh(`${repoPath()}/git/trees/${branch()}?recursive=1`);
  const tree = await res.json();
  return tree.tree.filter((t) => t.type === "blob" && t.path.startsWith(prefix)).map((t) => t.path);
}

/** Check a token before saving it: must see the repo and be allowed to push. */
export async function verifyToken(token) {
  const res = await gh(repoPath(), { token });
  const repo = await res.json();
  if (!repo.permissions?.push) {
    throw new Error("This token can read the repo but can't write to it. Give it Contents: Read and write.");
  }
  return true;
}

/**
 * Commit several files at once.
 * `buildFiles` runs right before committing (and again on a retry), so it can read the
 * newest data first. It returns the files ([{ path, content }] or [{ path, delete: true }]),
 * or { files, message } when the commit message depends on what it found.
 */
export async function commitFiles(buildFiles, defaultMessage) {
  const refPath = `${repoPath()}/git/refs/heads/${branch()}`;

  for (let attempt = 0; attempt < 2; attempt++) {
    const built = await buildFiles();
    const files = Array.isArray(built) ? built : built.files;
    const message = (!Array.isArray(built) && built.message) || defaultMessage;

    const ref = await (await gh(`${repoPath()}/git/ref/heads/${branch()}`)).json();
    const parentSha = ref.object.sha;
    const parent = await (await gh(`${repoPath()}/git/commits/${parentSha}`)).json();

    const tree = await (
      await gh(`${repoPath()}/git/trees`, {
        method: "POST",
        body: {
          base_tree: parent.tree.sha,
          tree: files.map((f) =>
            f.delete
              ? { path: f.path, mode: "100644", type: "blob", sha: null }
              : { path: f.path, mode: "100644", type: "blob", content: f.content }
          ),
        },
      })
    ).json();

    const commit = await (
      await gh(`${repoPath()}/git/commits`, {
        method: "POST",
        body: { message, tree: tree.sha, parents: [parentSha] },
      })
    ).json();

    try {
      await gh(refPath, { method: "PATCH", body: { sha: commit.sha } });
      return commit.sha;
    } catch (err) {
      // 422: something else was pushed in between. Rebuild from the newest data and try once more.
      if (err.status !== 422 || attempt === 1) throw err;
    }
  }
}

export const githubUrl = (path) =>
  `https://github.com/${CONFIG.owner}/${CONFIG.repo}/blob/${CONFIG.branch}/${encodePath(path)}`;
export const githubTreeUrl = (path) =>
  `https://github.com/${CONFIG.owner}/${CONFIG.repo}/tree/${CONFIG.branch}/${encodePath(path)}`;
