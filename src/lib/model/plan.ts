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
