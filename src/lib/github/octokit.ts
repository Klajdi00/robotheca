import { Octokit } from "@octokit/rest";
import { repoTree } from "@/lib/robots/executables";
import { GitHubError, type GitHubReader, type RepoInfo } from "./types";

// The real reader: GitHub's REST API with the server token (GITHUB_TOKEN,
// public repositories only) and raw.githubusercontent.com for file contents.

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

export function octokitReader(token = process.env.GITHUB_TOKEN): GitHubReader {
  const octokit = new Octokit({
    auth: token || undefined,
    userAgent: "robotheca-import",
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
      let response: Response;
      try {
        response = await fetch(
          `https://raw.githubusercontent.com/${owner}/${name}/${sha}/${encodePath(path)}`,
          { headers: { "User-Agent": "robotheca-import" }, signal: signal() },
        );
      } catch {
        throw new GitHubError("unavailable", `Could not download ${path}`);
      }
      if (response.status === 404) {
        throw new GitHubError("not_found", `${path} not found`);
      }
      if (!response.ok || !response.body) {
        throw new GitHubError("unavailable", `Could not download ${path}`);
      }
      // Stop reading as soon as the limit is passed.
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
