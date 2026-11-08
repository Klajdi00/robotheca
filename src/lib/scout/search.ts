import { readFile } from "node:fs/promises";
import path from "node:path";
import { Octokit } from "@octokit/rest";
import { BOT_USER_AGENT } from "@/lib/bot";
import { GitHubError } from "@/lib/github/types";
import { testMode } from "@/lib/test-mode";

// The scout's GitHub search (BUILD_PLAN 2c, docs/SCOUT_PLAN.md): GitHub's
// REST search API with Robotheca's token, as RobothecaBot. Search is not
// part of the import's GitHubReader (src/lib/github, shared with the
// import), so it has its own small interface here, with the same two
// sides: the API on the server, fixtures in tests
// (tests/fixtures/github/_scout-search.json). Nothing found is read here:
// a repository's files are read later, by the import, at a pinned commit.

export interface FoundRepo {
  /** "owner/name". */
  fullName: string;
  description: string | null;
  topics: string[];
  stars: number;
  fork: boolean;
  archived: boolean;
  createdAt: string | null;
  pushedAt: string | null;
}

export interface FoundFile {
  /** "owner/name" of the repository holding it. */
  fullName: string;
  path: string;
}

export interface GitHubSearch {
  /** Repository search (one page, newest pushes first). */
  repositories(query: string): Promise<FoundRepo[]>;
  /** Code search: files whose name or content matches (one page). */
  code(query: string): Promise<FoundFile[]>;
}

/** GitHub allows 30 searches a minute, 10 for code: the scout waits between. */
export const SEARCH_SPACING_MS = 2_500;
export const CODE_SEARCH_SPACING_MS = 7_000;
const PER_PAGE = 50;
const TIMEOUT_MS = 20_000;

function rethrow(e: unknown): never {
  const status =
    typeof e === "object" && e !== null && "status" in e
      ? Number((e as { status: unknown }).status)
      : undefined;
  if (status === 403 || status === 429)
    throw new GitHubError("rate_limited", "GitHub search limit reached");
  throw new GitHubError("unavailable", "GitHub search did not answer");
}

export function octokitSearch(token = process.env.GITHUB_TOKEN): GitHubSearch {
  const octokit = new Octokit({
    auth: token || undefined,
    userAgent: BOT_USER_AGENT,
    request: { timeout: TIMEOUT_MS },
  });
  return {
    async repositories(q) {
      try {
        const { data } = await octokit.rest.search.repos({
          q,
          sort: "updated",
          order: "desc",
          per_page: PER_PAGE,
        });
        return data.items.map((r) => ({
          fullName: r.full_name,
          description: r.description ?? null,
          topics: r.topics ?? [],
          stars: r.stargazers_count ?? 0,
          fork: r.fork,
          archived: r.archived ?? false,
          createdAt: r.created_at ?? null,
          pushedAt: r.pushed_at ?? null,
        }));
      } catch (e) {
        rethrow(e);
      }
    },
    async code(q) {
      try {
        const { data } = await octokit.rest.search.code({
          q,
          per_page: PER_PAGE,
        });
        return data.items.map((f) => ({
          fullName: f.repository.full_name,
          path: f.path,
        }));
      } catch (e) {
        rethrow(e);
      }
    },
  };
}

interface SearchFixture {
  repositories?: Record<string, FoundRepo[]>;
  code?: Record<string, FoundFile[]>;
}

/** Test mode: answers read from the fixture file, by exact query. */
export function fixtureSearch(
  file = path.join(
    process.cwd(),
    "tests",
    "fixtures",
    "github",
    "_scout-search.json",
  ),
): GitHubSearch {
  const load = async (): Promise<SearchFixture> => {
    try {
      return JSON.parse(await readFile(file, "utf8")) as SearchFixture;
    } catch {
      return {};
    }
  };
  return {
    async repositories(q) {
      return (await load()).repositories?.[q] ?? [];
    },
    async code(q) {
      return (await load()).code?.[q] ?? [];
    },
  };
}

/** The search for this process: fixtures in test mode. */
export function githubSearch(): GitHubSearch {
  return testMode() ? fixtureSearch() : octokitSearch();
}
