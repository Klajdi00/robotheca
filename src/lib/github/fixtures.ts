import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { repoTree } from "@/lib/robots/executables";
import { parseLfsPointer } from "./lfs";
import { GitHubError, type GitHubReader, type RepoInfo } from "./types";

// Test mode only (ROBOTHECA_TEST_MODE=1): fake repositories read from
// tests/fixtures/github/<owner>/<repo>/, so browser tests never call GitHub.
// Each repository folder has a _repo.json; _users.json maps GitHub IDs to
// logins and _orgs.json lists each organisation's public members.

const ROOT = path.join(process.cwd(), "tests", "fixtures", "github");
const META = "_repo.json";

interface FixtureRepo extends Partial<RepoInfo> {
  owner: RepoInfo["owner"];
  sha?: string;
  private?: boolean;
  /** Paths git would mark executable (mode 100755). */
  executable?: string[];
}

async function json<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

const safe = (s: string) => /^[A-Za-z0-9._-]+$/.test(s) && !s.startsWith(".");

async function meta(owner: string, name: string) {
  if (!safe(owner) || !safe(name)) {
    throw new GitHubError("not_found", "Repository not found");
  }
  const dir = path.join(ROOT, owner, name);
  const repo = await json<FixtureRepo | null>(path.join(dir, META), null);
  if (!repo) throw new GitHubError("not_found", "Repository not found");
  return { dir, repo };
}

async function walk(dir: string, base = ""): Promise<Array<[string, number]>> {
  const out: Array<[string, number]> = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory())
      out.push(...(await walk(path.join(dir, entry.name), rel)));
    else if (rel !== META)
      out.push([rel, (await stat(path.join(dir, entry.name))).size]);
  }
  return out;
}

export function fixtureReader(): GitHubReader {
  const reader: GitHubReader = {
    async repo(owner, name) {
      const { repo } = await meta(owner, name);
      if (repo.private) throw new GitHubError("private", "Private repository");
      return {
        owner: repo.owner,
        name,
        url: `https://github.com/${owner}/${name}`,
        defaultBranch: repo.defaultBranch ?? "main",
        description: repo.description ?? null,
        licenseSpdx: repo.licenseSpdx ?? null,
        fork: repo.fork ?? false,
        archived: repo.archived ?? false,
        createdAt: repo.createdAt ?? null,
        pushedAt: repo.pushedAt ?? null,
        stars: repo.stars ?? null,
      };
    },
    async commit(owner, name, ref) {
      const { repo } = await meta(owner, name);
      if (ref !== (repo.defaultBranch ?? "main") && ref !== repo.sha) {
        throw new GitHubError("ref_not_found", "No such branch or tag");
      }
      return repo.sha ?? "f".repeat(40);
    },
    async tree(owner, name) {
      const { dir, repo } = await meta(owner, name);
      // Windows has no executable bit: _repo.json lists the marked files.
      const marked = new Set(repo.executable ?? []);
      return repoTree(
        (await walk(dir)).map(([path, size]) => ({
          path,
          size,
          mode: marked.has(path) ? "100755" : "100644",
        })),
      );
    },
    async file(owner, name, _sha, file, maxBytes) {
      const { dir } = await meta(owner, name);
      const full = path.join(dir, ...file.split("/"));
      if (!full.startsWith(dir + path.sep) || file.endsWith(META)) {
        throw new GitHubError("not_found", `${file} not found`);
      }
      let bytes: Buffer;
      try {
        bytes = await readFile(full);
      } catch {
        throw new GitHubError("not_found", `${file} not found`);
      }
      if (bytes.byteLength > maxBytes) {
        throw new GitHubError("too_large", `${file} is too large`);
      }
      return new Uint8Array(bytes);
    },
    async lfsPointer(owner, name, sha, file) {
      return parseLfsPointer(
        await reader.file(owner, name, sha, file, Number.MAX_SAFE_INTEGER),
      );
    },
    async isPublicMember(org, login) {
      const orgs = await json<Record<string, string[]>>(
        path.join(ROOT, "_orgs.json"),
        {},
      );
      return (orgs[org] ?? []).includes(login);
    },
    async loginOf(githubId) {
      const users = await json<Record<string, string>>(
        path.join(ROOT, "_users.json"),
        {},
      );
      return users[githubId] ?? null;
    },
  };
  return reader;
}
