import type { TreeFacts } from "./facts";

// File counts the score's reading of a repository's tree gets wrong, each
// checked by hand in the creator's files at the pinned commit. Matched by
// repository, never by slug (lessons.md). The score says only what the
// files hold: no fake numbers.

interface TreeCorrection {
  repo: string;
  printableParts?: number;
  cadFiles?: number;
  why: string;
}

export const TREE_CORRECTIONS: TreeCorrection[] = [
  {
    // The owner's request of 2026-11-05 (OWNER_QUEUE 22.27).
    repo: "https://github.com/robotmabel/open_mabel",
    printableParts: 0,
    cadFiles: 1,
    why: "448a2af: the 312 STL files counted are other robots' meshes in robot_learning/reinforcement_learning/mjlab/ (a bundled library), the iPhone and Vision Pro apps' 3D assets, and the simulation's per-link meshes; the 3 STEP files are electronic component models in electrical/. The robot's CAD is one zipped STEP assembly, hardware/cad/MABEL_full_assembly.step.zip, from which the custom parts are printed or machined (README Step 6.3)",
  },
];

/** The tree's counts, with this repository's correction if it has one. */
export function correctedTreeFacts<T extends Partial<TreeFacts>>(
  repo: string,
  found: T,
): T {
  const fix = TREE_CORRECTIONS.find(
    (c) => c.repo.toLowerCase() === repo.toLowerCase(),
  );
  if (!fix) return found;
  return {
    ...found,
    ...(fix.printableParts !== undefined && {
      printableParts: fix.printableParts,
    }),
    ...(fix.cadFiles !== undefined && { cadFiles: fix.cadFiles }),
  };
}
