import type { MainModule, MjModel, MjsBody, MjVFS } from "@mujoco/mujoco";

// Physics adjusted to run in the browser (the owner's yes of 2026-11-04,
// only with these words on the page): when MuJoCo refuses a robot's own
// masses, inertias or meshes, the browser loads it again with the smallest
// change that lets MuJoCo run it, and the page lists each change. The
// creator's files are never changed or stored: only the model in memory.

export type Adjustment =
  | "minimum_mass"
  | "inertia"
  | "mesh_shell"
  /** A mesh over MuJoCo's 200,000 triangles, simplified (stl.ts). */
  | "mesh_simplified";

/** How each change reads on the robot page. */
export const ADJUSTMENT_TEXT: Record<Adjustment, string> = {
  minimum_mass:
    "parts lighter than MuJoCo accepts get its smallest mass and inertia",
  inertia:
    "inertias that are not physically possible keep only their main values",
  mesh_shell: "meshes too thin to hold a volume count as hollow shells",
  mesh_simplified:
    "meshes with more than MuJoCo's 200,000 triangles are simplified",
};

/** The change a MuJoCo refusal calls for; null when none applies. */
export function adjustmentFor(message: string): Adjustment | null {
  if (
    /mass and inertia of moving bodies must be larger than mjMINVAL/.test(
      message,
    )
  )
    return "minimum_mass";
  if (
    /inertia must have positive eigenvalues|inertia must satisfy A \+ B >= C/.test(
      message,
    )
  )
    return "inertia";
  if (/mesh volume is too small/.test(message)) return "mesh_shell";
  return null;
}

/** The smallest mass and inertia given to parts MuJoCo finds too light. */
const MIN_MASS = 1e-4; // kg: 0.1 g
const MIN_INERTIA = 1e-9; // kg·m²

/**
 * Whether a full inertia (MuJoCo's order: xx, yy, zz, xy, xz, yz) is
 * physically possible: a positive-definite matrix (Sylvester's criterion).
 */
export function possibleInertia(f: ArrayLike<number>): boolean {
  const [xx, yy, zz, xy, xz, yz] = Array.from(f);
  const minor2 = xx * yy - xy * xy;
  const det =
    xx * (yy * zz - yz * yz) -
    xy * (xy * zz - yz * xz) +
    xz * (xy * yz - yy * xz);
  return xx > 0 && minor2 > 0 && det > 0;
}

/** Keeps the main values of an impossible full inertia (a body's own frame). */
function mainValues(body: MjsBody) {
  const f = body.fullinertia as Float64Array | number[];
  if (Number.isNaN(f[0]) || possibleInertia(f)) return false;
  for (let k = 0; k < 3; k++)
    body.inertia[k] = Math.max(Math.abs(f[k]), MIN_INERTIA);
  f[0] = Number.NaN; // MuJoCo's "no full inertia"
  return true;
}

/**
 * Loads the model with the changes listed, adding the one each refusal
 * calls for (at most one of each); throws MuJoCo's last refusal otherwise.
 */
export function compileAdjusted(
  mujoco: MainModule,
  vfs: MjVFS,
  /** The model's text, as given to MuJoCo the first time. */
  xml: string,
  first: Adjustment,
): { model: MjModel; adjustments: Adjustment[] } {
  const adjustments = new Set<Adjustment>([first]);
  for (;;) {
    const spec = mujoco.parseXMLString(xml, vfs);
    try {
      if (adjustments.has("minimum_mass") || adjustments.has("inertia")) {
        spec.compiler.balanceinertia = true;
        spec.compiler.boundmass = MIN_MASS;
        spec.compiler.boundinertia = MIN_INERTIA;
      }
      for (
        let el = mujoco.mjs_firstElement(spec, mujoco.mjtObj.mjOBJ_MESH);
        el && adjustments.has("mesh_shell");
        el = mujoco.mjs_nextElement(spec, el)
      ) {
        const mesh = mujoco.mjs_asMesh(el);
        if (mesh) mesh.inertia = mujoco.mjtMeshInertia.mjMESH_INERTIA_SHELL;
      }
      for (
        let el = mujoco.mjs_firstElement(spec, mujoco.mjtObj.mjOBJ_BODY);
        el && adjustments.has("inertia");
        el = mujoco.mjs_nextElement(spec, el)
      ) {
        const body = mujoco.mjs_asBody(el);
        if (body) mainValues(body);
      }
      return {
        model: mujoco.mj_compile(spec, vfs),
        adjustments: [...adjustments],
      };
    } catch (e) {
      const next = adjustmentFor(e instanceof Error ? e.message : String(e));
      if (!next || adjustments.has(next)) throw e;
      adjustments.add(next);
    } finally {
      spec.delete();
    }
  }
}
