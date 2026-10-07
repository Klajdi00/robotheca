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

/**
 * Viewer files for a robot with only CAD files: its STEP files. An assembly
 * (whole robot in one file) is enough on its own; otherwise the parts, up to
 * the limits. Sizes must be the files' own (stepPointerPaths).
 */
export function planStepModel(
  cadPath: string,
  tree: Map<string, number>,
): ModelPlan | null {
  const folder = cadFolder(cadPath);
  const steps = [...tree]
    .filter(
      ([p, size]) =>
        inFolder(folder, p) &&
        STEP.test(p) &&
        size > 0 &&
        size <= MAX_STEP_FILE_BYTES,
    )
    .sort(([a], [b]) => a.localeCompare(b));
  if (steps.length === 0) return null;
  const assemblies = steps
    .filter(([p]) => ASSEMBLY.test(p.split("/").pop() ?? p))
    .sort(([, a], [, b]) => b - a);
  let chosen: Array<[string, number]>;
  if (assemblies.length > 0) {
    chosen = [assemblies[0]];
  } else {
    chosen = [];
    let total = 0;
    for (const entry of steps) {
      if (chosen.length === MAX_STEP_FILES) break;
      if (total + entry[1] > MAX_STEP_BYTES) continue;
      chosen.push(entry);
      total += entry[1];
    }
  }
  const files = chosen.map(([path, size]) => ({ path, size }));
  return {
    kind: "PARTS",
    files,
    originalBytes: files.reduce((sum, f) => sum + f.size, 0),
    originalsPath: folder,
    missing: [],
  };
}
