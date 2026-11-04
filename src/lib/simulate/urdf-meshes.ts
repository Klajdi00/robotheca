// The meshes a URDF names for MuJoCo, and the URDF rewritten so MuJoCo finds
// them (item 22.2, the owner, 2026-11-04). MuJoCo opens a mesh by the path
// the URDF gives, "package://meshes/pelvis.STL" included, in the files the
// simulator hands it; the simulator stores each file under a short name of
// its own and gives MuJoCo that name. The rewrite happens in memory, in the
// visitor's browser or the worker's check: Robotheca never stores a changed
// copy of a creator's file. Read as text (data), like the rest of the URDF.

/** `<mesh filename="…">` in visual and collision elements alike. */
const MESH = /(<mesh\b[^>]*?\bfilename\s*=\s*)(?:"([^"]*)"|'([^']*)')/g;

/** Every mesh reference of a URDF, once each, in the file's order. */
export function urdfMeshRefs(urdf: string): string[] {
  const refs = new Set<string>();
  for (const m of urdf.matchAll(MESH)) {
    const ref = (m[2] ?? m[3] ?? "").trim();
    if (ref) refs.add(ref);
  }
  return [...refs];
}

/**
 * The name a mesh is stored under for MuJoCo: no folder, unique by its
 * number, the extension in lower case (MuJoCo reads the format from it).
 */
export function simulatorName(index: number, path: string): string {
  const name = path.split("/").pop() ?? path;
  const dot = name.lastIndexOf(".");
  const stem = (dot > 0 ? name.slice(0, dot) : name).replace(
    /[^A-Za-z0-9_-]+/g,
    "_",
  );
  const ext = dot > 0 ? name.slice(dot).toLowerCase() : "";
  return `m${index}_${stem}${ext}`;
}

/** The URDF with each known mesh reference replaced by its stored name. */
export function rewriteMeshRefs(
  urdf: string,
  names: ReadonlyMap<string, string>,
): string {
  return urdf.replace(
    MESH,
    (whole: string, open: string, dq?: string, sq?: string) => {
      const name = names.get((dq ?? sq ?? "").trim());
      return name ? `${open}"${name}"` : whole;
    },
  );
}
