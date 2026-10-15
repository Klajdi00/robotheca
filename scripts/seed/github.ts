import type { GitHubRepo } from "../../src/lib/robots/from-yaml";
import type { RepoSource } from "../../src/lib/ingest/check";
import { repoTree } from "../../src/lib/robots/executables";
import { BOT_USER_AGENT } from "../../src/lib/bot";

// Read-only access to public repositories at a pinned commit.
// GITHUB_TOKEN is optional (raises the API rate limit).

const TIMEOUT_MS = 30_000;
/** Default download limit (BOM files, URDFs); meshes pass a larger one. */
const MAX_DOWNLOAD = 2 * 1024 * 1024;

function headers(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": BOT_USER_AGENT,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

const encodePath = (path: string) => path.split("/").map(encodeURIComponent).join("/");

export const githubSource: RepoSource = {
  async tree(repo, sha) {
    const url = `https://api.github.com/repos/${repo.owner}/${repo.repo}/git/trees/${sha}?recursive=1`;
    const response = await fetch(url, {
      headers: headers(),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`GitHub API ${response.status}`);
    const body = (await response.json()) as {
      truncated: boolean;
      tree: Array<{ path: string; type: string; size?: number; mode?: string }>;
    };
    if (body.truncated) throw new Error("repository tree too large (truncated)");
    return repoTree(
      body.tree
        .filter((e) => e.type === "blob")
        .map((e) => ({ path: e.path, size: e.size ?? 0, mode: e.mode })),
    );
  },

  async file(repo: GitHubRepo, sha: string, path: string, maxBytes = MAX_DOWNLOAD) {
    const url = `https://raw.githubusercontent.com/${repo.owner}/${repo.repo}/${sha}/${encodePath(path)}`;
    const response = await fetch(url, {
      headers: { "User-Agent": BOT_USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength > maxBytes) throw new Error("file too large");
    return bytes;
  },
};
