import { isStepPath } from "./plan";
import type { ViewerModel } from "./viewer";

// "View in your room" (Phase 8): the stored preview placed at real size on
// a phone. Only where the real size is known, never a guess:
// - a URDF robot: URDF lengths are metres;
// - one STEP file (an assembly, or a single part): converted in millimetres.
// Sets of STL parts (units unknown, not assembled) and several STEP parts
// laid side by side get no AR. Only robots with a stored preview: the
// license allows it and the creator has not opted out.

/** Metres per preview unit, or null when the real size is not known. */
export function arScale(
  model: Pick<ViewerModel, "kind" | "mode" | "previewUrl" | "files">,
): number | null {
  if (model.mode !== "preview" || !model.previewUrl) return null;
  if (model.kind === "URDF") return 1;
  if (model.files.length === 1 && isStepPath(model.files[0].path)) {
    return 0.001;
  }
  return null;
}

/** "42 × 30 × 25 cm", "1.2 × 0.6 × 0.9 m": width × depth × height. */
export function formatSize([x, y, z]: [number, number, number]): string {
  const max = Math.max(x, y, z);
  if (max >= 1) {
    return `${[x, z, y].map((v) => v.toFixed(1)).join(" × ")} m`;
  }
  return `${[x, z, y].map((v) => Math.max(1, Math.round(v * 100))).join(" × ")} cm`;
}
