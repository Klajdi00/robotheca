// Several robots in one repository (track A, robotheca.yaml 1.1, the
// owner's yes of 2026-11-11): a robot can live in its own folder of a
// repository (robotheca.yaml `source.path`), so a robot is named by its
// repository **and** its folder. No folder means the whole repository, as
// every robot before 1.1. Pure: the import, the pages and the tests read
// it.

/** A folder's longest written form. */
const MAX_FOLDER = 300;

/**
 * A robot's folder as it is stored: a path inside the repository, with
 * "/" between its parts and one at its end ("hardware/arm_b/"). Null for
 * the whole repository ("", "/", "."), and "invalid" for anything that
 * could leave the repository or is not a plain path.
 */
export function readFolder(
  input: string | null | undefined,
): string | null | "invalid" {
  const text = (input ?? "").trim();
  if (text === "" || text === "/" || text === "." || text === "./") return null;
  if (text.length > MAX_FOLDER) return "invalid";
  // No backslash, no control character, no scheme or drive ("C:", "https:").
  if (/[\\\u0000-\u001f]/.test(text) || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(text))
    return "invalid";
  if (text.startsWith("/") || text.startsWith("~")) return "invalid";
  const parts = text.replace(/\/+$/, "").split("/");
  if (parts.some((p) => p === "" || p === "." || p === "..")) return "invalid";
  return `${parts.join("/")}/`;
}

/** Whether a repository path is inside the folder. */
export const inFolder = (path: string, folder: string) =>
  path.startsWith(folder);

/** A repository's address as robots are matched by it: lower case, no end slash. */
export const repoKey = (repository: string) =>
  repository
    .trim()
    .replace(/\/+$/, "")
    .replace(/\.git$/i, "")
    .toLowerCase();

/**
 * The key of one robot among every robot: its repository and its folder.
 * Folders keep their capitals (GitHub's paths tell them apart).
 */
export const robotKey = (repository: string, folder: string | null) =>
  `${repoKey(repository)}#${folder ?? ""}`;

export interface RepoRobot {
  slug: string;
  name: string;
  /** Its folder, or null when it is the whole repository. */
  folder: string | null;
}

export type AddCheck =
  | { ok: true }
  /** The repository is already a robot, and no folder was given. */
  | { ok: false; why: "repository_taken"; robot: RepoRobot }
  /** This folder is already a robot. */
  | { ok: false; why: "folder_taken"; robot: RepoRobot }
  /** The folder is inside another robot's folder, or holds one. */
  | { ok: false; why: "folder_overlaps"; robot: RepoRobot };

/**
 * Whether a new robot may be added from a repository that may already
 * have robots. Without a folder: only when the repository has none. With
 * one: when no robot has that folder, or a folder above or below it. A
 * robot that is the whole repository (no folder) does not block a folder:
 * it gets its own folder at its next reading.
 */
export function canAddRobot(
  existing: RepoRobot[],
  folder: string | null,
): AddCheck {
  if (folder === null) {
    return existing.length === 0
      ? { ok: true }
      : { ok: false, why: "repository_taken", robot: existing[0] };
  }
  for (const robot of existing) {
    if (robot.folder === null) continue;
    if (robot.folder === folder) {
      return { ok: false, why: "folder_taken", robot };
    }
    if (inFolder(folder, robot.folder) || inFolder(robot.folder, folder)) {
      return { ok: false, why: "folder_overlaps", robot };
    }
  }
  return { ok: true };
}

/** Root files every robot of a repository shares: its README and licences. */
const SHARED_ROOT =
  /^(README(\.(md|markdown|rst|txt))?|((hardware|hw|software|sw|firmware|code|docs?|documentation|cad|mechanical|electronics|pcb)[-_.])?(LICEN[CS]E|COPYING)([-_.][A-Za-z0-9._-]*)?(\.(md|txt|rst))?)$/i;
const REUSE_LICENSE = /^LICENSES\/[^/]+\.(txt|md)$/i;

/**
 * The repository's files as one robot's folder sees them: everything in
 * its folder, and what the whole repository shares (the root README and
 * the root licence files). Paths stay written from the repository's root.
 * Another robot's folder is never in it.
 */
export function scopeTree(
  tree: Map<string, number>,
  folder: string | null,
  /**
   * Files and folders outside its folder that the robot's own file names
   * (a guide the two robots share): kept too.
   */
  named: string[] = [],
): Map<string, number> {
  if (folder === null) return tree;
  const extra = named.map((p) => p.replace(/^\.\//, ""));
  const scoped = new Map<string, number>();
  for (const [path, size] of tree) {
    if (
      inFolder(path, folder) ||
      (!path.includes("/") && SHARED_ROOT.test(path)) ||
      REUSE_LICENSE.test(path) ||
      extra.some(
        (p) => path === p || path.startsWith(p.endsWith("/") ? p : `${p}/`),
      )
    ) {
      scoped.set(path, size);
    }
  }
  return scoped;
}

/** "hardware/arm_b/stl/x.stl" seen from "hardware/arm_b/": "stl/x.stl". */
export const fromFolder = (path: string, folder: string) =>
  inFolder(path, folder) ? path.slice(folder.length) : path;

/**
 * One robot's address, for lists that hold one line per robot (a batch's
 * candidates): the repository, then "#" and the folder when it has one.
 */
export const robotAddress = (repository: string, folder: string | null) =>
  folder ? `${repository}#${folder}` : repository;

/** The repository and the folder of a robot's address. */
export function splitAddress(address: string): {
  repository: string;
  folder: string | null | "invalid";
} {
  const at = address.indexOf("#");
  if (at < 0) return { repository: address, folder: null };
  return {
    repository: address.slice(0, at),
    folder: readFolder(address.slice(at + 1)),
  };
}

/**
 * What a list kept by hand is matched with (cost corrections, photo
 * choices, kits, "based on"…: each names robots by repository). A robot
 * that is the whole repository is its repository's address, as always. A
 * robot in a folder is its repository, "#" and its folder with no slash
 * at its end ("https://github.com/a/b#hardware/arm_b"): several lists
 * drop an end slash before they compare, so the key has none. Such a
 * robot only ever takes an entry written for it, never one meant for the
 * repository or for a neighbour.
 */
export const listKey = (robot: {
  sourceRepo: string;
  folder?: string | null;
}) => {
  const folder = robot.folder ?? null;
  if (!folder) return robot.sourceRepo;
  const noEndSlash = (text: string) => text.replace(/\/+$/, "");
  return `${noEndSlash(robot.sourceRepo.trim())}#${noEndSlash(folder)}`;
};

/** What giving a folder to a robot would do, before anything is written. */
export interface FolderPlan {
  /** The folder as it would be stored ("hardware/arm_b/"). */
  folder: string | null;
  /** Why it cannot be done; empty: it can. */
  problems: string[];
  /** Of the files kept with the robot today, how many are in the folder. */
  filesInFolder: number;
  files: number;
}

/**
 * Giving a folder to a robot that is the whole repository today (the lead's
 * `npm run robots:folder`), or moving it to another one: the folder must be
 * a plain path, hold files the robot has today, and be free among the
 * repository's other robots. Pure: the script reads, this decides.
 */
export function planFolder(input: {
  /** The folder asked for, as typed. */
  asked: string;
  /** The robot's folder today, or null. */
  current: string | null;
  /** The repository's other robots. */
  others: RepoRobot[];
  /** The paths of the files kept with the robot (Robot.repoTree). */
  paths: string[];
}): FolderPlan {
  const folder = readFolder(input.asked);
  const files = input.paths.length;
  if (folder === "invalid" || folder === null) {
    return {
      folder: null,
      problems: [
        folder === null
          ? "Give a folder (the whole repository is what a robot has without one)."
          : `"${input.asked}" is not a plain folder of the repository.`,
      ],
      filesInFolder: 0,
      files,
    };
  }
  const filesInFolder = input.paths.filter((p) => inFolder(p, folder)).length;
  const problems: string[] = [];
  if (folder === input.current) problems.push("It already has this folder.");
  if (filesInFolder === 0) {
    problems.push(
      `None of the ${files} files kept with the robot is in ${folder} (folders tell capitals apart).`,
    );
  }
  const free = canAddRobot(input.others, folder);
  if (!free.ok) {
    problems.push(
      free.why === "folder_taken"
        ? `${free.robot.name} (${free.robot.slug}) already has this folder.`
        : `${free.robot.name} (${free.robot.slug}) is in ${free.robot.folder}, inside or around this folder.`,
    );
  }
  return { folder, problems, filesInFolder, files };
}
