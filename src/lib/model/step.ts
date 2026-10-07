import { createRequire } from "node:module";
import { MAX_TRIANGLES_PER_FILE } from "./stl";

// STEP (CAD) → triangle positions, with OpenCascade compiled to WebAssembly
// (occt-import-js, LGPL-2.1, used unmodified). Only in the worker's sandboxed
// child (src/worker/child.ts): STEP files are untrusted and their conversion
// is slow and memory-hungry. Output like parseStl: 9 floats per triangle.

/** Why a STEP file gave no triangles; sent across the sandbox as `code`. */
export type StepErrorCode =
  "not_step" | "unreadable" | "no_shapes" | "too_detailed" | "malformed";

export class StepError extends Error {
  constructor(
    message: string,
    readonly code: StepErrorCode | "too_large" = "unreadable",
  ) {
    super(message);
    this.name = "StepError";
  }
}

interface OcctMesh {
  attributes: { position: { array: ArrayLike<number> } };
  index?: { array: ArrayLike<number> };
}

interface Occt {
  ReadStepFile(
    content: Uint8Array,
    params: Record<string, unknown> | null,
  ): { success: boolean; meshes: OcctMesh[] };
}

let occt: Promise<Occt> | null = null;

function load(): Promise<Occt> {
  if (!occt) {
    const require = createRequire(import.meta.url);
    const factory = require("occt-import-js") as () => Promise<Occt>;
    occt = factory();
  }
  return occt;
}

/** Tessellation coarse enough for a preview: 0.2 % of the model's size. */
const PARAMS = {
  linearUnit: "millimeter",
  linearDeflectionType: "bounding_box_ratio",
  linearDeflection: 0.002,
  angularDeflection: 0.6,
};

export async function parseStep(
  bytes: Uint8Array,
): Promise<Float32Array<ArrayBuffer>> {
  const head = new TextDecoder().decode(bytes.subarray(0, 64));
  if (!/^\s*ISO-10303-21;/.test(head))
    throw new StepError("not a STEP file", "not_step");
  const result = (await load()).ReadStepFile(bytes, PARAMS);
  if (!result.success)
    throw new StepError("the STEP file could not be read", "unreadable");

  let count = 0;
  for (const mesh of result.meshes) {
    count += mesh.index
      ? mesh.index.array.length / 3
      : mesh.attributes.position.array.length / 9;
  }
  if (count === 0)
    throw new StepError("no shapes in the STEP file", "no_shapes");
  if (count > MAX_TRIANGLES_PER_FILE)
    throw new StepError("too many triangles", "too_detailed");

  const positions = new Float32Array(count * 9);
  let out = 0;
  for (const mesh of result.meshes) {
    const p = mesh.attributes.position.array;
    const index = mesh.index?.array;
    const n = index ? index.length : p.length / 3;
    for (let i = 0; i < n; i++) {
      const v = (index ? index[i] : i) * 3;
      if (v + 2 >= p.length) throw new StepError("malformed mesh", "malformed");
      positions[out++] = p[v];
      positions[out++] = p[v + 1];
      positions[out++] = p[v + 2];
    }
  }
  return positions;
}
