import { isLicenceFile } from "@/lib/updates/files";
import type { FileKind } from "./github";

// The scout's tighter hardware rule (the owner's brief of 2026-11-10, after
// the second trial: 17 of 20 finds were simulation models, simulators or
// research code, because a robot's mesh files inside its model folder
// counted as hardware). Pure: it reads a repository's file list (paths
// only), its name and its description; nothing is downloaded.
//
// 1. Hardware is a parts list, CAD source files (mechanical or a circuit
//    board) or print files OUTSIDE a model's folder. A model's folder holds
//    what a simulator loads: description/, meshes/, assets/, a URDF's or a
//    MuJoCo scene's own folder. Meshes there are the robot's look.
// 2. Simulators and collections of models are left out.
// 3. Each find carries its licence, as GitHub's check reads the licence
//    file; a find without a licence file is never "possibly buildable": it
//    goes to "No licence found: ask the creator".

/**
 * The kinds that make a repository buildable. A circuit board counts (the
 * owner, 2026-11-11: a micromouse or a PCB drone is a whole robot made of
 * boards; the review sorts out boards that are only parts).
 */
export const BUILD_KINDS: ReadonlySet<FileKind> = new Set([
  "print",
  "cad",
  "board",
  "parts",
]);

const KIND: Array<[RegExp, FileKind]> = [
  [/\.urdf$/i, "urdf"],
  [/\.(stl|3mf)$/i, "print"],
  [/\.(step|stp|f3d|sldprt|sldasm|fcstd|iges|igs)$/i, "cad"],
  [/\.(kicad_pcb|brd)$/i, "board"],
  [
    /(^|\/)[^/]*(bom|bill[_ -]?of[_ -]?materials?|parts[_ -]?list)[^/]*\.(csv|tsv|md|xlsx?|ods|pdf)$/i,
    "parts",
  ],
];

/** Folder names that hold a simulator's model, wherever they are. */
const MODEL_FOLDER =
  /^(.*[_-])?descriptions?$|^(.*[_-])?(meshes|mesh)$|^assets?$|^(.*[_-])?urdfs?$|^(.*[_-])?(mjcf|mujoco|xacro|sdf|gazebo)([_-].*)?$|^(collision|collisions|visual|visuals)$/i;
/** Files a simulator loads: their folder, and those below, is a model's. */
const MODEL_FILE = /\.(urdf|xacro|sdf|mjcf)$|(^|\/)scene[^/]*\.xml$/i;

const dirname = (path: string) => path.split("/").slice(0, -1).join("/");

/** The folders (and everything below them) that are a model's. */
export function modelFolders(paths: Iterable<string>): Set<string> {
  const all = [...paths];
  const folders = new Set<string>();
  for (const path of all) {
    const parts = path.split("/");
    for (let i = 0; i < parts.length - 1; i++)
      if (MODEL_FOLDER.test(parts[i])) {
        folders.add(parts.slice(0, i + 1).join("/"));
        break;
      }
    // A model file at the root makes no folder: the whole repository is
    // not a model for that.
    if (MODEL_FILE.test(path) && dirname(path)) folders.add(dirname(path));
  }
  // No separate model folder (the owner, 2026-11-11, modulino_smars): the
  // model files sit at the top of the repository and the only "model
  // folder" is a top-level meshes/. Its files are then the robot's print
  // files, not a model's.
  const models = all.filter((p) => MODEL_FILE.test(p));
  if (
    models.length > 0 &&
    models.every((p) => !p.includes("/")) &&
    folders.size > 0 &&
    [...folders].every((f) => /^(meshes|mesh)$/i.test(f))
  )
    return new Set();
  return folders;
}

const inside = (path: string, folders: ReadonlySet<string>) => {
  const parts = path.split("/");
  for (let i = 1; i < parts.length; i++)
    if (folders.has(parts.slice(0, i).join("/"))) return true;
  return false;
};

export interface Hardware {
  /** Up to 5 files: a URDF, then CAD, boards, a parts list, print files. */
  files: Array<{ path: string; kind: FileKind }>;
  /** The distinct build kinds found outside model folders. */
  kinds: FileKind[];
  /** Mesh or CAD files inside model folders: counted, never hardware. */
  modelFiles: number;
  /** Different folders holding a URDF (a collection has many). */
  urdfFolders: number;
  /** The licence files at the top of the repository. */
  licenceFiles: string[];
}

const ORDER: FileKind[] = ["urdf", "cad", "board", "parts", "print"];
const MAX_FILES_KEPT = 5;

export function hardwareIn(paths: Iterable<string>): Hardware {
  const all = [...paths];
  const folders = modelFolders(all);
  const found: Array<{ path: string; kind: FileKind }> = [];
  const urdfDirs = new Set<string>();
  let modelFiles = 0;
  for (const path of all) {
    const kind = KIND.find(([re]) => re.test(path))?.[1];
    if (!kind) continue;
    if (kind === "urdf") {
      urdfDirs.add(dirname(path));
      found.push({ path, kind });
      continue;
    }
    // A parts list counts wherever it is; meshes and CAD only outside a
    // model's folder.
    if (kind !== "parts" && inside(path, folders)) {
      modelFiles++;
      continue;
    }
    found.push({ path, kind });
  }
  found.sort(
    (a, b) =>
      ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) ||
      a.path.localeCompare(b.path),
  );
  // One file of each kind first, so 300 STL files never hide a parts list.
  const files: Array<{ path: string; kind: FileKind }> = [];
  for (const kind of ORDER) {
    const first = found.find((f) => f.kind === kind);
    if (first) files.push(first);
  }
  for (const f of found)
    if (files.length < MAX_FILES_KEPT && !files.includes(f)) files.push(f);
  return {
    files: files.slice(0, MAX_FILES_KEPT),
    kinds: ORDER.filter(
      (k) => BUILD_KINDS.has(k) && found.some((f) => f.kind === k),
    ),
    modelFiles,
    urdfFolders: urdfDirs.size,
    licenceFiles: all
      .filter((p) => !p.includes("/") && isLicenceFile(p))
      .sort(),
  };
}

/** More URDF folders than this: a collection of models, not one robot. */
export const COLLECTION_URDF_FOLDERS = 8;

/** Repository names that say "a simulator, a model or a dataset". */
const NAME =
  /(^|[-_.])(sim|sims|simulator|simulators|simulation|simulations|gym|gymnasium|env|envs|benchmark|benchmarks|dataset|datasets|mujoco|mjcf|mj|gazebo|isaac|isaacsim|isaaclab|webots|pybullet|urdf|urdfs|description|descriptions|model|models|learning|tutorial|tutorials)([-_.]|$)/i;
/** Descriptions that say so (a robot "with a simulation" is not one). */
const DESCRIPTION =
  /\b(simulator|physics engine|robot simulation software|simulation (environment|framework|platform|benchmark)s?|benchmark|dataset|collection of (robot |urdf |mjcf )?(models|urdfs|robots)|(urdf|mjcf|mujoco) models? (of|for))\b/i;
/**
 * Descriptions of software: a library, toolkit, framework or plugin for
 * visualisation, simulation, control… (the second trial's aviz: "Agnostic
 * visualization library based on Rviz").
 */
const SOFTWARE =
  /\b(visuali[sz]ation|simulation|kinematics|dynamics|control|planning|motion planning) (library|toolkit|framework|plugin|package)\b/i;

export type NotABuild = "simulator" | "collection" | "software";

/**
 * Why a repository is not a robot one builds, from its name, description
 * and files: a simulator, a model for one or a dataset ("simulator"), or a
 * collection of many models ("collection"). Null otherwise.
 */
export function notABuild(repo: {
  name: string;
  description: string | null;
  hardware: Pick<Hardware, "urdfFolders">;
}): NotABuild | null {
  if (repo.hardware.urdfFolders > COLLECTION_URDF_FOLDERS) return "collection";
  const description = repo.description ?? "";
  if (NAME.test(repo.name) || DESCRIPTION.test(description)) return "simulator";
  if (SOFTWARE.test(description)) return "software";
  return null;
}

export type FindGroup = "buildable" | "ask_creator";

export const NO_LICENCE = "No licence found: ask the creator";

/**
 * The find's licence line and its group. GitHub's check names the licence
 * it reads in the licence file; a licence file it does not recognise is
 * for a person to read; without any licence file the find is never
 * "possibly buildable".
 */
export function licenceOf(
  spdx: string | null,
  licenceFiles: string[],
): { group: FindGroup; licence: string } {
  if (spdx) return { group: "buildable", licence: spdx };
  if (licenceFiles.length > 0)
    return {
      group: "buildable",
      licence: `Licence file not recognised (${licenceFiles[0]}): read it`,
    };
  return { group: "ask_creator", licence: NO_LICENCE };
}
