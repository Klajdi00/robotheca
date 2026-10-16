import { readFile } from "node:fs/promises";
import path from "node:path";
import { Octokit } from "@octokit/rest";
import { BOT_USER_AGENT } from "@/lib/bot";
import { githubReader } from "@/lib/github";
import { GitHubError, type GitHubReader } from "@/lib/github/types";
import type { RepoTree } from "@/lib/robots/executables";
import { testMode } from "@/lib/test-mode";

// What the software catalogue's weekly check reads about a repository
// (Phase 10, steps 2 and 3): the facts of the import's reader (tree and
// files at a commit, through GitHub's API with the server token) plus three
// it does not need: stars, the newest commit's date and the latest release.
// Read only; nothing from the repository runs.

export interface RepoFacts {
  archived: boolean;
  defaultBranch: string;
  /** GitHub's count on the day it was read; a signal, never added up. */
  stars: number | null;
  /** The website the project gives on GitHub (https only), or null. */
  homepage: string | null;
}

export interface HeadCommit {
  sha: string;
  /** ISO date of the commit, null when GitHub gives none. */
  date: string | null;
}

export interface Release {
  name: string;
  /** ISO date it was published. */
  date: string;
}

export interface SoftwareSource {
  repo(owner: string, name: string): Promise<RepoFacts>;
  head(owner: string, name: string, branch: string): Promise<HeadCommit>;
  /** The latest published release, or null when there is none. */
  latestRelease(owner: string, name: string): Promise<Release | null>;
  tree(owner: string, name: string, sha: string): Promise<RepoTree>;
  file(
    owner: string,
    name: string,
    sha: string,
    path: string,
    maxBytes: number,
  ): Promise<Uint8Array>;
}

const TIMEOUT_MS = 20_000;

/** A project's website when it is an https address, else null. */
const httpsOnly = (url: string | null | undefined) =>
  url && /^https:\/\/\S+$/.test(url.trim()) ? url.trim() : null;

const status = (e: unknown) =>
  typeof e === "object" && e !== null && "status" in e
    ? (e as { status: number }).status
    : null;

function failure(e: unknown, what: string): GitHubError {
  if (e instanceof GitHubError) return e;
  const code = status(e);
  if (code === 404) return new GitHubError("not_found", `${what} not found`);
  if (code === 403 || code === 429) {
    return new GitHubError("rate_limited", `GitHub refused (${code})`);
  }
  return new GitHubError("unavailable", `Could not read ${what}`);
}

/** The real source: GitHub's API with GITHUB_TOKEN, as RobothecaBot. */
export function octokitSoftwareSource(
  reader: GitHubReader = githubReader(),
  token = process.env.GITHUB_TOKEN,
): SoftwareSource {
  const octokit = new Octokit({
    auth: token || undefined,
    userAgent: BOT_USER_AGENT,
    request: { timeout: TIMEOUT_MS },
    // Octokit logs every failed request; a project without releases answers
    // 404 by design, and the check records its own errors (checkError).
    log: {
      debug: () => {},
      info: () => {},
      warn: console.warn,
      error: () => {},
    },
  });
  return {
    async repo(owner, name) {
      try {
        const { data } = await octokit.rest.repos.get({ owner, repo: name });
        return {
          archived: data.archived,
          defaultBranch: data.default_branch,
          stars: data.stargazers_count ?? null,
          homepage: httpsOnly(data.homepage),
        };
      } catch (e) {
        throw failure(e, "Repository");
      }
    },
    async head(owner, name, branch) {
      try {
        const { data } = await octokit.rest.repos.getCommit({
          owner,
          repo: name,
          ref: branch,
        });
        return {
          sha: data.sha,
          date: data.commit.committer?.date ?? data.commit.author?.date ?? null,
        };
      } catch (e) {
        throw failure(e, "Branch");
      }
    },
    async latestRelease(owner, name) {
      try {
        const { data } = await octokit.rest.repos.getLatestRelease({
          owner,
          repo: name,
        });
        const date = data.published_at ?? data.created_at;
        return { name: data.name || data.tag_name, date };
      } catch (e) {
        if (status(e) === 404) return null;
        throw failure(e, "Latest release");
      }
    },
    tree: (owner, name, sha) => reader.tree(owner, name, sha),
    file: (owner, name, sha, file, maxBytes) =>
      reader.file(owner, name, sha, file, maxBytes),
  };
}

const FIXTURES = path.join(process.cwd(), "tests", "fixtures", "github");

interface FixtureFacts {
  stars?: number;
  homepage?: string;
  headDate?: string;
  latestRelease?: Release;
}

/**
 * Test mode: the fixture repositories of tests/fixtures/github, whose
 * _repo.json may also give stars, headDate and latestRelease.
 */
export function fixtureSoftwareSource(
  reader: GitHubReader = githubReader(),
): SoftwareSource {
  const extra = async (owner: string, name: string): Promise<FixtureFacts> => {
    try {
      return JSON.parse(
        await readFile(path.join(FIXTURES, owner, name, "_repo.json"), "utf8"),
      ) as FixtureFacts;
    } catch {
      return {};
    }
  };
  return {
    async repo(owner, name) {
      const repo = await reader.repo(owner, name);
      return {
        archived: repo.archived,
        defaultBranch: repo.defaultBranch,
        stars: (await extra(owner, name)).stars ?? null,
        homepage: httpsOnly((await extra(owner, name)).homepage),
      };
    },
    async head(owner, name, branch) {
      return {
        sha: await reader.commit(owner, name, branch),
        date: (await extra(owner, name)).headDate ?? null,
      };
    },
    async latestRelease(owner, name) {
      return (await extra(owner, name)).latestRelease ?? null;
    },
    tree: (owner, name, sha) => reader.tree(owner, name, sha),
    file: (owner, name, sha, file, maxBytes) =>
      reader.file(owner, name, sha, file, maxBytes),
  };
}

export function softwareSource(): SoftwareSource {
  return testMode() ? fixtureSoftwareSource() : octokitSoftwareSource();
}
