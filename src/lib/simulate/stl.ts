// Text-format (ASCII) STL meshes, which MuJoCo's decoder refuses ("number
// of faces should be between 1 and 200000": it reads every STL as binary).
// The browser converts such a mesh to binary STL in memory before MuJoCo
// reads it; the creator's file is never changed or stored (the owner's yes,
// 2026-11-04: AM-ARM200, LeKiwi and RAPID Hand).

const HEADER_BYTES = 80;
const FACE_BYTES = 50;

/** Whether the bytes are a binary STL: its face count matches its size. */
function isBinaryStl(bytes: Uint8Array): boolean {
  if (bytes.byteLength < HEADER_BYTES + 4) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const faces = view.getUint32(HEADER_BYTES, true);
  return bytes.byteLength === HEADER_BYTES + 4 + faces * FACE_BYTES;
}

/** Whether the bytes are a text STL ("solid …", then "facet normal …"). */
export function isTextStl(bytes: Uint8Array): boolean {
  if (isBinaryStl(bytes)) return false;
  const head = new TextDecoder().decode(bytes.subarray(0, 1024));
  return /^\s*solid\b/.test(head) && /\bfacet\b/.test(head);
}

const NUMBER = String.raw`([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)`;
const VERTEX = new RegExp(
  String.raw`\bvertex\s+${NUMBER}\s+${NUMBER}\s+${NUMBER}`,
  "g",
);

/**
 * The same mesh as a binary STL; null when the text holds no whole
 * triangle. Normals are left at zero: MuJoCo computes its own.
 */
export function textStlToBinary(bytes: Uint8Array): Uint8Array | null {
  const text = new TextDecoder().decode(bytes);
  const coords: number[] = [];
  for (const m of text.matchAll(VERTEX)) {
    coords.push(Number(m[1]), Number(m[2]), Number(m[3]));
  }
  const faces = Math.floor(coords.length / 9);
  if (faces === 0) return null;
  const out = new Uint8Array(HEADER_BYTES + 4 + faces * FACE_BYTES);
  const view = new DataView(out.buffer);
  view.setUint32(HEADER_BYTES, faces, true);
  for (let f = 0; f < faces; f++) {
    // 12 bytes of normal (zero), then three vertices, then 2 spare bytes.
    let at = HEADER_BYTES + 4 + f * FACE_BYTES + 12;
    for (let k = 0; k < 9; k++, at += 4) {
      view.setFloat32(at, coords[f * 9 + k], true);
    }
  }
  return out;
}

/** The most triangles MuJoCo's STL decoder accepts. */
export const MUJOCO_MAX_FACES = 200_000;

/** Writes triangles (9 numbers each) as a binary STL, normals left at zero. */
function binaryStl(coords: Float32Array, faces: number): Uint8Array {
  const out = new Uint8Array(HEADER_BYTES + 4 + faces * FACE_BYTES);
  const view = new DataView(out.buffer);
  view.setUint32(HEADER_BYTES, faces, true);
  for (let f = 0; f < faces; f++) {
    let at = HEADER_BYTES + 4 + f * FACE_BYTES + 12;
    for (let k = 0; k < 9; k++, at += 4) {
      view.setFloat32(at, coords[f * 9 + k], true);
    }
  }
  return out;
}

/**
 * A binary STL over the limit, simplified (the owner's yes, 2026-11-04:
 * LeKiwi's omni wheel, AM-ARM200's arm parts): corners that fall in the same
 * cell of a grid over the mesh merge into one at their average, triangles
 * that collapse are dropped, and the finest grid that brings the mesh
 * under the limit is kept, so its outline stays where the creator drew it.
 * Null when the mesh is within the limit or not a binary STL.
 */
export function simplifyStl(
  bytes: Uint8Array,
  maxFaces = MUJOCO_MAX_FACES,
): Uint8Array | null {
  if (!isBinaryStl(bytes)) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const faces = view.getUint32(HEADER_BYTES, true);
  if (faces <= maxFaces) return null;
  const points = new Float32Array(faces * 9);
  for (let f = 0; f < faces; f++) {
    const at = HEADER_BYTES + 4 + f * FACE_BYTES + 12;
    for (let k = 0; k < 9; k++) {
      points[f * 9 + k] = view.getFloat32(at + k * 4, true);
    }
  }
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < points.length; i++) {
    const axis = i % 3;
    if (points[i] < min[axis]) min[axis] = points[i];
    if (points[i] > max[axis]) max[axis] = points[i];
  }
  const extent = Math.max(max[0] - min[0], max[1] - min[1], max[2] - min[2]);
  if (!(extent > 0)) return null;
  // A little under the limit, so the result never lands on it.
  const target = Math.floor(maxFaces * 0.95);

  const cluster = (cells: number) => {
    const size = extent / cells;
    const side = cells + 1;
    const index = new Map<number, number>();
    const sums: number[] = [];
    const counts: number[] = [];
    const corner = new Int32Array(faces * 3);
    for (let v = 0; v < faces * 3; v++) {
      const x = points[v * 3];
      const y = points[v * 3 + 1];
      const z = points[v * 3 + 2];
      const key =
        Math.floor((x - min[0]) / size) +
        side *
          (Math.floor((y - min[1]) / size) +
            side * Math.floor((z - min[2]) / size));
      let c = index.get(key);
      if (c === undefined) {
        c = counts.length;
        index.set(key, c);
        sums.push(0, 0, 0);
        counts.push(0);
      }
      sums[c * 3] += x;
      sums[c * 3 + 1] += y;
      sums[c * 3 + 2] += z;
      counts[c]++;
      corner[v] = c;
    }
    const kept: number[] = [];
    for (let f = 0; f < faces; f++) {
      const a = corner[f * 3];
      const b = corner[f * 3 + 1];
      const c = corner[f * 3 + 2];
      if (a !== b && b !== c && a !== c) kept.push(a, b, c);
    }
    return { kept, sums, counts };
  };

  // The finest grid under the target, by halves (triangles only merge once
  // the grid is coarser than the mesh's own spacing).
  let lo = 4;
  let hi = 2048;
  let best: ReturnType<typeof cluster> | null = null;
  while (lo <= hi) {
    const cells = Math.floor((lo + hi) / 2);
    const result = cluster(cells);
    const count = result.kept.length / 3;
    if (count > 0 && count <= target) {
      best = result;
      lo = cells + 1;
    } else if (count === 0) {
      lo = cells + 1;
    } else {
      hi = cells - 1;
    }
  }
  if (!best) return null;
  const { kept, sums, counts } = best;
  const count = kept.length / 3;
  const coords = new Float32Array(count * 9);
  kept.forEach((c, i) => {
    for (let axis = 0; axis < 3; axis++) {
      coords[i * 3 + axis] = sums[c * 3 + axis] / counts[c];
    }
  });
  return binaryStl(coords, count);
}

/**
 * A mesh as MuJoCo can read it: a text STL converted, a binary STL over
 * MuJoCo's limit simplified, anything else as is.
 */
export function meshForMujoco(
  path: string,
  bytes: Uint8Array,
): { bytes: Uint8Array; simplified: boolean } {
  if (!/\.stl$/i.test(path)) return { bytes, simplified: false };
  const binary = isTextStl(bytes) ? (textStlToBinary(bytes) ?? bytes) : bytes;
  const simpler = simplifyStl(binary);
  return simpler
    ? { bytes: simpler, simplified: true }
    : { bytes: binary, simplified: false };
}
