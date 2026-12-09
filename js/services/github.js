// Talks to the GitHub REST API.
// commitFiles() writes several files in ONE commit (data.json + a note together).

import { CONFIG } from "../config.js";
import { getToken } from "./token.js";

const API = "https://api.github.com";
const repoPath = () => `/repos/${CONFIG.owner}/${CONFIG.repo}`;
const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");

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
    const err = new Error(`GitHub ${res.status}${detail ? `: ${detail}` : ""}`);
    err.status = res.status;
    throw err;
  }
  return res;
}

/** Read a file's text straight from the repo (always the latest). Returns null if missing. */
export async function readFile(path) {
  try {
    const res = await gh(`${repoPath()}/contents/${encodePath(path)}?ref=${encodeURIComponent(CONFIG.branch)}`, {
      accept: "application/vnd.github.raw+json",
    });
    return await res.text();
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

/** Check a token before saving it: must see the repo and be allowed to push. */
export async function verifyToken(token) {
  const res = await gh(repoPath(), { token });
  const repo = await res.json();
  if (!repo.permissions?.push) throw new Error("This token can read the repo but cannot write to it. Give it Contents: Read and write.");
  return true;
}

/**
 * Commit several files at once.
 * `buildFiles` is called right before committing (and again on a retry), so it can
 * read the latest data first. It returns [{ path, content }].
 */
export async function commitFiles(buildFiles, message) {
  const branchRef = `${repoPath()}/git/refs/heads/${encodeURIComponent(CONFIG.branch)}`;

  for (let attempt = 0; attempt < 2; attempt++) {
    const files = await buildFiles();

    const ref = await (await gh(`${repoPath()}/git/ref/heads/${encodeURIComponent(CONFIG.branch)}`)).json();
    const parentSha = ref.object.sha;
    const parent = await (await gh(`${repoPath()}/git/commits/${parentSha}`)).json();

    const tree = await (
      await gh(`${repoPath()}/git/trees`, {
        method: "POST",
        body: {
          base_tree: parent.tree.sha,
          // { path, delete: true } removes a file; otherwise { path, content } writes it.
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
      await gh(branchRef, { method: "PATCH", body: { sha: commit.sha } });
      return commit.sha;
    } catch (err) {
      // 422: someone pushed in between. Rebuild from the newest data and try once more.
      if (err.status !== 422 || attempt === 1) throw err;
    }
  }
}
