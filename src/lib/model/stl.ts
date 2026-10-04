// STL (binary or ASCII) → triangle positions. Input is untrusted: the
// triangle count is capped and malformed files throw.

export const MAX_TRIANGLES_PER_FILE = 3_000_000;

export class StlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StlError";
  }
}

export function parseStl(bytes: Uint8Array): Float32Array<ArrayBuffer> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const count = bytes.byteLength >= 84 ? view.getUint32(80, true) : -1;

  if (count >= 0 && 84 + count * 50 === bytes.byteLength) {
    if (count > MAX_TRIANGLES_PER_FILE)
      throw new StlError("too many triangles");
    const positions = new Float32Array(count * 9);
    for (let i = 0; i < count; i++) {
      const offset = 84 + i * 50 + 12; // skip the facet normal
      for (let k = 0; k < 9; k++) {
        positions[i * 9 + k] = view.getFloat32(offset + k * 4, true);
      }
    }
    return positions;
  }

  // ASCII: "vertex x y z" lines.
  const text = new TextDecoder().decode(bytes);
  if (!/^\s*solid/i.test(text)) throw new StlError("not an STL file");
  const values: number[] = [];
  for (const m of text.matchAll(/vertex\s+(\S+)\s+(\S+)\s+(\S+)/g)) {
    values.push(Number(m[1]), Number(m[2]), Number(m[3]));
    if (values.length > MAX_TRIANGLES_PER_FILE * 9)
      throw new StlError("too many triangles");
  }
  if (
    values.length === 0 ||
    values.length % 9 !== 0 ||
    values.some((v) => !Number.isFinite(v))
  ) {
    throw new StlError("malformed ASCII STL");
  }
  return new Float32Array(values);
}
