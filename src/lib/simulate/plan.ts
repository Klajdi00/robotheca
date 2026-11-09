import type { Adjustment } from "@/lib/simulate/adjust";
import { heldModel } from "@/lib/model/held";
import type { ModelFile } from "@/lib/model/plan";
import type { PhysicsCheck } from "@/lib/simulate/physics";
import { ORIGINALS_VIEWER_LIMIT } from "@/lib/model/viewer";

// "Try it in the browser" (Phase 8): what the simulator may download for a
// robot, decided on the server from the files checked at publish time and
// the repository tree at the pinned commit. The robot runs in MuJoCo in the
// visitor's browser; nothing runs on Robotheca's servers and no code from
// the repository runs anywhere (URDF and MJCF are data).

export interface SimulationFile {
  path: string;
  size: number;
}

export interface SimulationPlan {
  slug: string;
  name: string;
  repo: { sourceRepo: string; sourceRef: string };
  /** The URDF first, then its meshes, with the reference each answers. */
  urdf: { path: string; files: ModelFile[]; bytes: number };
  /**
   * The creator's MuJoCo scene beside the URDF, tried first, and the
   * repository files its references may name.
   */
  mjcf: { path: string; files: SimulationFile[] } | null;
  /** Most the browser downloads for one model. */
  limit: number;
  /** The physics changes the worker's check needed (shown on its pages). */
  adjustments?: Adjustment[];
}

/** Folders where a robot keeps its MuJoCo model next to its URDF folder. */
const MJCF_FOLDERS = ["xml", "mjcf", "mujoco"];
/** Files an MJCF can name: models, meshes, textures. */
const MJCF_FILE = /\.(xml|stl|obj|msh|png)$/i;
const MAX_MJCF_FILES = 2000;

const dirname = (path: string) => path.split("/").slice(0, -1).join("/");
const basename = (path: string) => path.split("/").pop() ?? path;
const join = (...parts: string[]) => parts.filter(Boolean).join("/");

/**
 * The creator's MuJoCo scene for a URDF: a `scene*.xml` in the URDF's
 * folder, in a sub-folder of it, or in a sibling folder named xml, mjcf or
 * mujoco ("scene.xml" first, then the shortest name). Only scenes: a
 * folder's other XML files may be another robot, a launch file or a ROS
 * package.
 */
export function mjcfScene(
  urdfPath: string,
  tree: ReadonlyArray<readonly [string, number]>,
): string | null {
  const dir = dirname(urdfPath);
  const folders = new Set([
    dir,
    ...MJCF_FOLDERS.map((f) => join(dir, f)),
    ...MJCF_FOLDERS.map((f) => join(dirname(dir), f)),
  ]);
  const scenes = tree
    .map(([path]) => path)
    .filter(
      (path) =>
        folders.has(dirname(path)) && /^scene[^/]*\.xml$/i.test(basename(path)),
    )
    .sort(
      (a, b) =>
        Number(basename(b).toLowerCase() === "scene.xml") -
          Number(basename(a).toLowerCase() === "scene.xml") ||
        dirname(a).length - dirname(b).length ||
        a.length - b.length ||
        a.localeCompare(b),
    );
  return scenes[0] ?? null;
}

/**
 * The worker's check of a robot in MuJoCo (item 22.2, the owner,
 * 2026-11-04), kept in RobotModel.simulation: the files the simulator
 * downloads and whether they loaded, at one commit.
 */
export interface SimulationCheck {
  /** The commit read; a robot pinned to another needs a new check. */
  commit: string;
  /** The URDF, then every mesh it names (visual and collision), found at that commit. */
  files: ModelFile[];
  /** Mesh references that name no file in the repository. */
  missing: string[];
  ok: boolean;
  /** The model that loaded: the creator's MuJoCo scene or the URDF. */
  source: "mjcf" | "urdf" | null;
  /** Why it did not load, in MuJoCo's words when MuJoCo refused it. */
  error: string | null;
  /**
   * The physics changes it needed to load (adjust.ts): its pages then say
   * "Physics adjusted to run in the browser". Absent when none.
   */
  adjustments?: Adjustment[];
  /**
   * The settle test with gravity once it loaded (physics.ts), read by the
   * Sim-ready rule (sim-ready.ts). Absent in checks made before it.
   */
  physics?: PhysicsCheck;
  checkedAt: string;
}

export interface SimulatedRobot {
  slug: string;
  name: string;
  sourceRepo: string;
  sourceRef: string;
  repoTree: unknown;
  model: {
    kind: "URDF" | "PARTS";
    urdfPath: string | null;
    files: unknown;
    originalBytes: number;
    simulation?: unknown;
  } | null;
}

/** The stored check, when it is one. */
export function simulationCheck(value: unknown): SimulationCheck | null {
  if (!value || typeof value !== "object") return null;
  const check = value as Partial<SimulationCheck>;
  return typeof check.commit === "string" &&
    Array.isArray(check.files) &&
    typeof check.ok === "boolean"
    ? (check as SimulationCheck)
    : null;
}

/**
 * The simulator's plan for a published robot: only when the worker loaded it
 * in MuJoCo at the pinned commit, so "Try it in the browser" shows only for
 * robots that load.
 */
export function simulationPlan(robot: SimulatedRobot): SimulationPlan | null {
  // A held model is not the robot: no 3D viewer, so no simulation either
  // (src/lib/model/held.ts, the owner, 2026-11-09).
  if (heldModel(robot.sourceRepo)) return null;
  const check = simulationCheck(robot.model?.simulation);
  if (!check?.ok || check.commit !== robot.sourceRef) return null;
  const plan = planWithFiles(robot, check.files);
  return plan && check.adjustments?.length
    ? { ...plan, adjustments: check.adjustments }
    : plan;
}

/**
 * The plan for given files (the URDF first, then its meshes), checked or
 * not: the worker's check loads this one. Null without a URDF.
 */
export function planWithFiles(
  robot: SimulatedRobot,
  files: ModelFile[],
): SimulationPlan | null {
  const { model } = robot;
  if (!model || model.kind !== "URDF" || !model.urdfPath) return null;
  if (files[0]?.path !== model.urdfPath || files.length < 2) return null;
  // MuJoCo reads STL and OBJ meshes.
  if (files.slice(1).some((f) => !/\.(stl|obj)$/i.test(f.path))) return null;
  const bytes = files.reduce((sum, f) => sum + f.size, 0);
  if (bytes > ORIGINALS_VIEWER_LIMIT) return null;

  const tree = (Array.isArray(robot.repoTree) ? robot.repoTree : []) as Array<
    [string, number]
  >;
  const scene = mjcfScene(model.urdfPath, tree);
  // References are resolved from the scene's folder and the folder above it
  // (meshdir="../meshes").
  const root = scene ? dirname(dirname(scene)) : "";
  const mjcfFiles = scene
    ? tree
        .filter(
          ([path]) =>
            (root === "" || path.startsWith(`${root}/`)) &&
            MJCF_FILE.test(path),
        )
        .slice(0, MAX_MJCF_FILES)
        .map(([path, size]) => ({ path, size }))
    : [];

  return {
    slug: robot.slug,
    name: robot.name,
    repo: { sourceRepo: robot.sourceRepo, sourceRef: robot.sourceRef },
    urdf: { path: model.urdfPath, files, bytes },
    mjcf: scene ? { path: scene, files: mjcfFiles } : null,
    limit: ORIGINALS_VIEWER_LIMIT,
  };
}
