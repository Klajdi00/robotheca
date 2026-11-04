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

/** A mesh as MuJoCo can read it: a text STL converted, anything else as is. */
export function meshForMujoco(path: string, bytes: Uint8Array): Uint8Array {
  if (!/\.stl$/i.test(path) || !isTextStl(bytes)) return bytes;
  return textStlToBinary(bytes) ?? bytes;
}
