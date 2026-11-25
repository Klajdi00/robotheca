import { fromFolder, inFolder } from "@/lib/robots/folder";
import {
  assignLicenses,
  type FoundLicenses,
  type LicenseFile,
} from "./licenses";

// The licence of a robot that lives in a folder of a repository (the
// owner's rule, 2026-11-11): **its folder's own licence file when there is
// one, else the root's; when both exist and say different things, a person
// decides.** Nothing else about how a licence is read changes: the files
// chosen are read by assignLicenses, exactly as a whole repository's are.
// A robot at the repository's root never comes here.

/** REUSE's folder of licence texts, at the top of the repository or folder. */
const REUSE = /^LICENSES\/[^/]+$/i;
/** A documentation licence is not the robot's (as assignLicenses reads it). */
const DOCS = /^(docs?|documentation)[-_.]/i;

const isTop = (path: string) => !path.includes("/") || REUSE.test(path);

export interface FolderLicenses {
  licenses: FoundLicenses;
  /** Which licence files were read as the robot's own. */
  from: "folder" | "root" | "none";
  /**
   * The folder and the root both have licence files and they name
   * different licences: a person decides, and no licence is given.
   */
  conflict: { folder: string[]; root: string[] } | null;
}

const ids = (files: LicenseFile[]) =>
  [...new Set(files.map((f) => f.id ?? "not recognised"))].sort();

const same = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id, i) => id === b[i]);

export function folderLicenses(
  files: LicenseFile[],
  folder: string,
  /** GitHub's own reading of the root licence, for a root file not recognised. */
  githubSpdx: string | null = null,
  readme = "",
): FolderLicenses {
  const inside = files.filter((f) => inFolder(f.path, folder));
  const root = files.filter(
    (f) => !inFolder(f.path, folder) && isTop(f.path) && !DOCS.test(f.path),
  );
  const own = inside.filter((f) => {
    const seen = fromFolder(f.path, folder);
    return isTop(seen) && !DOCS.test(seen);
  });

  // Files of the folder are read as the folder sees them ("cad/LICENSE"),
  // so the name of a folder above it never gives a licence its role, then
  // written from the repository's root again.
  const seenFromFolder = inside.map((f) => ({
    ...f,
    path: fromFolder(f.path, folder),
  }));

  if (own.length === 0) {
    // The root's licence covers the robot; licence files deeper in its
    // folder are read as a whole repository's sub-folders are.
    return {
      licenses: written(
        assignLicenses([...root, ...seenFromFolder], githubSpdx, readme),
        (path) => (isTop(path) ? path : `${folder}${path}`),
      ),
      from: root.length > 0 ? "root" : "none",
      conflict: null,
    };
  }

  if (root.length > 0 && !same(ids(own), ids(root))) {
    // Both, and different: no script picks one.
    return {
      licenses: {
        hardware: null,
        software: null,
        problems: (["hardware", "software"] as const).map((role) => ({
          code: "several" as const,
          role,
          ids: [...new Set([...ids(own), ...ids(root)])],
        })),
        files: [...own, ...root],
      },
      from: "none",
      conflict: { folder: ids(own), root: ids(root) },
    };
  }

  // The folder's own files, read as if the folder were the repository.
  return {
    licenses: written(
      assignLicenses(seenFromFolder, null, readme),
      (path) => `${folder}${path}`,
    ),
    from: "folder",
    conflict: null,
  };
}

/** The reading with its paths written from the repository's root. */
function written(
  read: FoundLicenses,
  back: (path: string) => string,
): FoundLicenses {
  return {
    hardware: read.hardware && {
      ...read.hardware,
      files: read.hardware.files.map(back),
    },
    software: read.software && {
      ...read.software,
      files: read.software.files.map(back),
    },
    problems: read.problems.map((p) =>
      p.code === "unrecognised" ? { ...p, path: back(p.path) } : p,
    ),
    files: read.files.map((f) => ({ ...f, path: back(f.path) })),
    ...(read.folders && {
      folders: read.folders.map((f) => ({
        ...f,
        folder: back(`${f.folder}/`).replace(/\/$/, ""),
        path: back(f.path),
      })),
    }),
  };
}
