import type { GitHubReader } from "@/lib/github/types";
import type { FileKind } from "./github";
import {
  type FindGroup,
  hardwareIn,
  keptToRead,
  licenceOf,
  type NotABuild,
  notABuild,
} from "./hardware";

// What a found repository holds that a builder needs: its details and its
// file list at the default branch, read through the GitHub API (no file is
// downloaded), judged by the tighter rule of 2026-11-10 (hardware.ts):
// hardware outside model folders only, no simulators or collections, and
// its licence as GitHub's check reads the licence file.

export { BUILD_KINDS } from "./hardware";

export interface Evidence {
  stars: number | null;
  description: string | null;
  fork: boolean;
  archived: boolean;
  /** Up to 5 files: a URDF, CAD and boards first, then the rest. */
  files: Array<{ path: string; kind: FileKind }>;
  /** The distinct build kinds found outside model folders. */
  kinds: FileKind[];
  /** A simulator, a model for one, a dataset, or a collection of models. */
  notABuild: NotABuild | null;
  /** Kept despite its name, for a person to read first (keptToRead). */
  readFirst: boolean;
  /** The licence line shown beside the find. */
  licence: string;
  /** "ask_creator": no licence file, never listed as possibly buildable. */
  group: FindGroup;
}

/** A repository's details and hardware files at its default branch. */
export async function readEvidence(
  reader: GitHubReader,
  fullName: string,
): Promise<Evidence> {
  const [owner, name] = fullName.split("/");
  const repo = await reader.repo(owner, name);
  const sha = await reader.commit(
    repo.owner.login,
    repo.name,
    repo.defaultBranch,
  );
  const tree = await reader.tree(repo.owner.login, repo.name, sha);
  const hardware = hardwareIn(tree.keys());
  const notBuild = notABuild({
    name: repo.name,
    description: repo.description,
    hardware,
  });
  return {
    stars: repo.stars,
    description: repo.description,
    fork: repo.fork,
    archived: repo.archived,
    files: hardware.files,
    kinds: hardware.kinds,
    notABuild: notBuild,
    readFirst: keptToRead(notBuild, hardware.kinds),
    ...licenceOf(repo.licenseSpdx, hardware.licenceFiles),
  };
}
