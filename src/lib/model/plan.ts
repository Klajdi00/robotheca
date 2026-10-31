import { MAX_POINTER_BYTES } from "@/lib/github/lfs";
import { resolveMeshRef } from "./resolve";
import type { Urdf } from "./urdf";

// What the 3D viewer needs for a robot, decided at seed/import time from the
// repository tree at the pinned commit (never from paths read in a browser).

/** Originals above this total are not converted into a preview. */
export const MAX_CONVERT_BYTES = 200 * 1024 * 1024;
export const MAX_FILE_BYTES = 80 * 1024 * 1024;

export interface ModelFile {
  path: string;
  size: number;
  /** The URDF reference the file answers (URDF robots). */
  ref?: string;
}

export interface ModelPlan {
  kind: "URDF" | "PARTS";
  urdfPath?: string;
  /** Original files the viewer uses: the URDF first, then its meshes. */
  files: ModelFile[];
  originalBytes: number;
  /** Folder linked as "View the original files from GitHub". */
  originalsPath: string;
  /** URDF mesh references that are not in the repository. */
  missing: string[];
}

const commonFolder = (paths: string[]) => {
  const split = paths.map((p) => p.split("/").slice(0, -1));
  const first = split[0] ?? [];
  let n = 0;
  while (n < first.length && split.every((s) => s[n] === first[n])) n++;
  return first.slice(0, n).join("/");
};

/** Viewer files for a robot with a URDF. */
export function planUrdfModel(
  urdfPath: string,
  urdf: Urdf,
  tree: Map<string, number>,
): ModelPlan {
  const files: ModelFile[] = [
    { path: urdfPath, size: tree.get(urdfPath) ?? 0 },
  ];
  const seen = new Set<string>();
  const missing: string[] = [];
  for (const link of urdf.links) {
    for (const visual of link.visuals) {
      if (seen.has(visual.meshRef)) continue;
      seen.add(visual.meshRef);
      const path = resolveMeshRef(visual.meshRef, urdfPath, tree.keys());
      if (path && /\.stl$/i.test(path))
        files.push({ path, size: tree.get(path)!, ref: visual.meshRef });
      else missing.push(visual.meshRef);
    }
  }
  return {
    kind: "URDF",
    urdfPath,
    files,
    originalBytes: files.reduce((sum, f) => sum + f.size, 0),
    originalsPath: commonFolder(files.map((f) => f.path)),
    missing,
  };
}

/** Viewer files for a robot without URDF: its printable STL parts. */
export function planPartsModel(
  partsPath: string,
  tree: Map<string, number>,
): ModelPlan | null {
  const folder = partsPath.replace(/^\.\//, "").replace(/\/$/, "");
  const files = [...tree]
    .filter(
      ([p]) =>
        (p === folder || p.startsWith(`${folder}/`)) && /\.stl$/i.test(p),
    )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([path, size]) => ({ path, size }));
  if (files.length === 0) return null;
  return {
    kind: "PARTS",
    files,
    originalBytes: files.reduce((sum, f) => sum + f.size, 0),
    originalsPath: folder,
    missing: [],
  };
}

/**
 * A stored preview is allowed when the license allows modification and
 * redistribution (read as effective commercial use YES, since Robotheca is a
 * business) and the creator has not opted out.
 */
export function previewAllowed(robot: {
  commercialUse: "YES" | "NO" | "UNKNOWN";
  previewOptOut: boolean;
}): boolean {
  return robot.commercialUse === "YES" && !robot.previewOptOut;
}

/** STEP files above this are not converted (an assembly is seldom larger). */
export const MAX_STEP_FILE_BYTES = 40 * 1024 * 1024;
/** STEP converted per robot, at most. */
export const MAX_STEP_BYTES = 80 * 1024 * 1024;
const MAX_STEP_FILES = 40;
const STEP = /\.(step|stp)$/i;
const ASSEMBLY =
  /assembl|总装|整机|装配|組立|full|complete|whole|configuration|(^|[^a-z])asm([^a-z]|$)/i;

export const isStepPath = (path: string) => STEP.test(path);

/** Whether a plan's meshes are STEP files (converted by the worker after publishing). */
export const isStepPlan = (plan: Pick<ModelPlan, "files">) =>
  plan.files.some((f) => isStepPath(f.path));

const cadFolder = (cadPath: string) =>
  cadPath.replace(/^\.\//, "").replace(/\/$/, "");

const inFolder = (folder: string, path: string) =>
  folder === "" || path.startsWith(`${folder}/`);

/**
 * STEP files whose listed size is a Git LFS pointer's: the repository's file
 * list gives the pointer's size, not the file's, so the real size is read
 * from the pointer before planning (src/lib/github/lfs.ts).
 */
export function stepPointerPaths(
  cadPath: string,
  tree: Map<string, number>,
): string[] {
  const folder = cadFolder(cadPath);
  return [...tree]
    .filter(
      ([p, size]) =>
        inFolder(folder, p) && STEP.test(p) && size <= MAX_POINTER_BYTES,
    )
    .map(([p]) => p);
}

/** The folder's STEP files with their sizes, by path. */
const stepEntries = (folder: string, tree: Map<string, number>) =>
  [...tree]
    .filter(([p, size]) => inFolder(folder, p) && STEP.test(p) && size > 0)
    .sort(([a], [b]) => a.localeCompare(b));

/** A file whose name says it is the whole robot (an assembly). */
export const isAssemblyPath = (path: string) =>
  ASSEMBLY.test(path.split("/").pop() ?? path);

const isAssembly = ([p]: [string, number]) => isAssemblyPath(p);

/** The whole robot in one file: the largest assembly, whatever its size. */
const wholeRobot = (steps: Array<[string, number]>) =>
  steps.filter(isAssembly).sort(([, a], [, b]) => b - a)[0];

/** A STEP file a parts plan leaves out, and why. */
export interface LeftOutStep {
  path: string;
  /** Larger than MAX_STEP_FILE_BYTES, or past MAX_STEP_FILES or MAX_STEP_BYTES. */
  reason: "too_large" | "over_limits";
}

/**
 * Viewer files for a robot with only CAD files: its STEP files. An assembly
 * (whole robot in one file) is enough on its own, and is kept even when too
 * large to convert: no sub-assembly or part stands in for the robot (a
 * "Front Assembly Plate" would look like the whole robot). Otherwise the
 * parts, up to the limits. Sizes must be the files' own (stepPointerPaths).
 */
export function planStepModel(
  cadPath: string,
  tree: Map<string, number>,
): ModelPlan | null {
  const folder = cadFolder(cadPath);
  const steps = stepEntries(folder, tree);
  const whole = wholeRobot(steps);
  let chosen: Array<[string, number]>;
  if (whole) {
    chosen = [whole];
  } else {
    chosen = [];
    let total = 0;
    for (const entry of steps) {
      if (chosen.length === MAX_STEP_FILES) break;
      if (entry[1] > MAX_STEP_FILE_BYTES) continue;
      if (total + entry[1] > MAX_STEP_BYTES) continue;
      chosen.push(entry);
      total += entry[1];
    }
  }
  if (chosen.length === 0) return null;
  const files = chosen.map(([path, size]) => ({ path, size }));
  return {
    kind: "PARTS",
    files,
    originalBytes: files.reduce((sum, f) => sum + f.size, 0),
    originalsPath: folder,
    missing: [],
  };
}

/**
 * The folder's STEP files a parts plan leaves out, and why. None when the
 * folder has an assembly: the other files are pieces of it, not left out.
 */
export function stepFilesLeftOut(
  cadPath: string,
  tree: Map<string, number>,
  plan: Pick<ModelPlan, "files">,
): LeftOutStep[] {
  const steps = stepEntries(cadFolder(cadPath), tree);
  if (wholeRobot(steps)) return [];
  const planned = new Set(plan.files.map((f) => f.path));
  return steps
    .filter(([path]) => !planned.has(path))
    .map(([path, size]) => ({
      path,
      reason: size > MAX_STEP_FILE_BYTES ? "too_large" : "over_limits",
    }));
}
