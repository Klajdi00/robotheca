import { createHash } from "node:crypto";
import { Octokit } from "@octokit/rest";
import { BOT_USER_AGENT } from "@/lib/bot";
import { repoTree } from "@/lib/robots/executables";
import { lfsMediaUrl, MAX_POINTER_BYTES, parseLfsPointer } from "./lfs";
import { GitHubError, type GitHubReader, type RepoInfo } from "./types";

// The real reader: GitHub's REST API with the server token (GITHUB_TOKEN,
// public repositories only) and raw.githubusercontent.com for file contents
// (media.githubusercontent.com for files kept in Git LFS).

const TIMEOUT_MS = 20_000;

const encodePath = (path: string) =>
  path.split("/").map(encodeURIComponent).join("/");

function status(e: unknown): number | undefined {
  return typeof e === "object" && e !== null && "status" in e
    ? Number((e as { status: unknown }).status)
    : undefined;
}

function rethrow(e: unknown, notFound: GitHubError): never {
  const code = status(e);
  if (code === 404) throw notFound;
  if (code === 403 || code === 429) {
    throw new GitHubError("rate_limited", "GitHub rate limit reached");
  }
  throw new GitHubError("unavailable", "GitHub did not answer");
}

/** A file's bytes, refusing more than maxBytes (stops reading at the limit). */
async function download(
  url: string,
  path: string,
  maxBytes: number,
  signal: AbortSignal,
): Promise<Uint8Array> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { "User-Agent": BOT_USER_AGENT },
      signal,
    });
  } catch {
    throw new GitHubError("unavailable", `Could not download ${path}`);
  }
  if (response.status === 404) {
    throw new GitHubError("not_found", `${path} not found`);
  }
  if (!response.ok || !response.body) {
    throw new GitHubError("unavailable", `Could not download ${path}`);
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new GitHubError("too_large", `${path} is too large`);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

export function octokitReader(token = process.env.GITHUB_TOKEN): GitHubReader {
  const octokit = new Octokit({
    auth: token || undefined,
    userAgent: BOT_USER_AGENT,
    request: { timeout: TIMEOUT_MS },
  });
  const signal = () => AbortSignal.timeout(TIMEOUT_MS);

  return {
    async repo(owner, name) {
      try {
        const { data } = await octokit.rest.repos.get({
          owner,
          repo: name,
          request: { signal: signal() },
        });
        if (data.private) {
          throw new GitHubError("private", "Private repository");
        }
        const info: RepoInfo = {
          owner: {
            login: data.owner.login,
            id: data.owner.id,
            type: data.owner.type === "Organization" ? "Organization" : "User",
          },
          name: data.name,
          url: data.html_url,
          defaultBranch: data.default_branch,
          description: data.description,
          licenseSpdx:
            data.license?.spdx_id && data.license.spdx_id !== "NOASSERTION"
              ? data.license.spdx_id
              : null,
          fork: data.fork,
          archived: data.archived,
          createdAt: data.created_at ?? null,
          pushedAt: data.pushed_at ?? null,
          stars: data.stargazers_count ?? null,
        };
        return info;
      } catch (e) {
        if (e instanceof GitHubError) throw e;
        rethrow(e, new GitHubError("not_found", "Repository not found"));
      }
    },

    async commit(owner, name, ref) {
      try {
        const { data } = await octokit.request(
          "GET /repos/{owner}/{repo}/commits/{ref}",
          {
            owner,
            repo: name,
            ref,
            mediaType: { format: "sha" },
            request: { signal: signal() },
          },
        );
        const sha = String(data).trim();
        if (!/^[0-9a-f]{40}$/.test(sha)) {
          throw new GitHubError("ref_not_found", "No such branch or tag");
        }
        return sha;
      } catch (e) {
        if (e instanceof GitHubError) throw e;
        rethrow(e, new GitHubError("ref_not_found", "No such branch or tag"));
      }
    },

    async tree(owner, name, sha) {
      try {
        const { data } = await octokit.rest.git.getTree({
          owner,
          repo: name,
          tree_sha: sha,
          recursive: "1",
          request: { signal: signal() },
        });
        if (data.truncated) {
          throw new GitHubError(
            "tree_too_large",
            "The repository has too many files",
          );
        }
        return repoTree(
          data.tree
            .filter((e) => e.type === "blob" && e.path)
            .map((e) => ({ path: e.path!, size: e.size ?? 0, mode: e.mode })),
        );
      } catch (e) {
        if (e instanceof GitHubError) throw e;
        rethrow(e, new GitHubError("not_found", "Commit not found"));
      }
    },

    async file(owner, name, sha, path, maxBytes) {
      const raw = `https://raw.githubusercontent.com/${owner}/${name}/${sha}/${encodePath(path)}`;
      const bytes = await download(raw, path, maxBytes, signal());
      // A Git LFS pointer: the file itself is on GitHub's LFS host.
      const pointer = parseLfsPointer(bytes);
      const media = pointer && lfsMediaUrl(raw);
      if (!pointer || !media) return bytes;
      if (pointer.size > maxBytes) {
        throw new GitHubError("too_large", `${path} is too large`);
      }
      const file = await download(media, path, maxBytes, signal());
      const digest = createHash("sha256").update(file).digest("hex");
      if (file.byteLength !== pointer.size || digest !== pointer.oid) {
        throw new GitHubError(
          "unavailable",
          `${path} did not match its LFS pointer`,
        );
      }
      return file;
    },

    async lfsPointer(owner, name, sha, path) {
      const raw = `https://raw.githubusercontent.com/${owner}/${name}/${sha}/${encodePath(path)}`;
      try {
        return parseLfsPointer(
          await download(raw, path, MAX_POINTER_BYTES, signal()),
        );
      } catch (e) {
        // Larger than any pointer: an ordinary file.
        if (e instanceof GitHubError && e.code === "too_large") return null;
        throw e;
      }
    },

    async isPublicMember(org, login) {
      try {
        await octokit.rest.orgs.checkPublicMembershipForUser({
          org,
          username: login,
          request: { signal: signal() },
        });
        return true;
      } catch (e) {
        if (status(e) === 404) return false;
        rethrow(e, new GitHubError("not_found", "Organisation not found"));
      }
    },

    async loginOf(githubId) {
      if (!/^\d+$/.test(githubId)) return null;
      try {
        const { data } = await octokit.request("GET /user/{account_id}", {
          account_id: Number(githubId),
          request: { signal: signal() },
        });
        return (data as { login?: string }).login ?? null;
      } catch (e) {
        if (status(e) === 404) return null;
        rethrow(e, new GitHubError("not_found", "User not found"));
      }
    },
  };
}
