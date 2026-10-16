import type { RepoTree } from "@/lib/robots/executables";
import type { LfsPointer } from "./lfs";

// Read-only access to public GitHub repositories, for the import.
// Repository content is data: it is read, never executed.

export interface RepoInfo {
  owner: { login: string; id: number; type: "User" | "Organization" };
  name: string;
  /** https://github.com/owner/repo */
  url: string;
  defaultBranch: string;
  description: string | null;
  /** GitHub's detected license (SPDX id), or null. */
  licenseSpdx: string | null;
  fork: boolean;
  archived: boolean;
  /** When the repository was created (ISO), for "Just open-sourced". */
  createdAt: string | null;
  /** The newest push to any branch (ISO). */
  pushedAt: string | null;
  /** Its stars on GitHub now: orders "Trending this week", never shown. */
  stars: number | null;
}

export class GitHubError extends Error {
  constructor(
    readonly code:
      | "not_found"
      | "private"
      | "ref_not_found"
      | "tree_too_large"
      | "too_large"
      | "rate_limited"
      | "unavailable",
    message: string,
  ) {
    super(message);
    this.name = "GitHubError";
  }
}

export interface GitHubReader {
  /** A public repository; throws not_found (also for private ones). */
  repo(owner: string, name: string): Promise<RepoInfo>;
  /** The commit SHA a branch, tag or SHA points to. */
  commit(owner: string, name: string, ref: string): Promise<string>;
  /** Every file at a commit, with its size in bytes. */
  tree(owner: string, name: string, sha: string): Promise<RepoTree>;
  /** One file at a commit, refused above `maxBytes`. */
  file(
    owner: string,
    name: string,
    sha: string,
    path: string,
    maxBytes: number,
  ): Promise<Uint8Array>;
  /**
   * The Git LFS pointer a file at a commit is (its real size and hash), or
   * null for an ordinary file. Reads the pointer only, never the file.
   */
  lfsPointer(
    owner: string,
    name: string,
    sha: string,
    path: string,
  ): Promise<LfsPointer | null>;
  /** Whether `login` is a public member of the organisation `org`. */
  isPublicMember(org: string, login: string): Promise<boolean>;
  /** The current login of a GitHub user ID (logins can change). */
  loginOf(githubId: string): Promise<string | null>;
}
