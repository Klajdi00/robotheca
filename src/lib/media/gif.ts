// What a GIF file holds, read from its blocks without decoding a pixel
// (the owner's capacity fix 4, 2026-10-28): its size, its number of frames
// and whether it repeats. Untrusted bytes from a repository: every length
// is checked against the end of the file, and anything that does not read
// as a GIF gives null.

export interface GifInfo {
  width: number;
  height: number;
  frames: number;
  /**
   * Whether it repeats: a GIF without the NETSCAPE2.0 block plays once in
   * browsers. A repeat count (rare) is read as repeating.
   */
  loop: boolean;
}

const SIGNATURES = ["GIF87a", "GIF89a"];

export function gifInfo(bytes: Uint8Array): GifInfo | null {
  if (bytes.length < 13) return null;
  const signature = String.fromCharCode(...bytes.subarray(0, 6));
  if (!SIGNATURES.includes(signature)) return null;
  const width = bytes[6] | (bytes[7] << 8);
  const height = bytes[8] | (bytes[9] << 8);
  if (width === 0 || height === 0) return null;
  let at = 13 + colorTableSize(bytes[10]);
  let frames = 0;
  let loop = false;

  // The sub-blocks after a block: a length byte, that many bytes, until a
  // zero length. Returns where they end, or -1 past the end of the file.
  const skipSubBlocks = (from: number) => {
    let i = from;
    while (i < bytes.length) {
      const size = bytes[i];
      if (size === 0) return i + 1;
      i += size + 1;
    }
    return -1;
  };

  while (at < bytes.length) {
    const block = bytes[at];
    if (block === 0x3b) break; // The trailer.
    if (block === 0x21) {
      // An extension: its label, then sub-blocks.
      if (at + 2 > bytes.length) return null;
      if (bytes[at + 1] === 0xff && isNetscape(bytes, at + 2)) loop = true;
      at = skipSubBlocks(at + 2);
    } else if (block === 0x2c) {
      // An image: its descriptor (9 bytes), its own colour table, the LZW
      // code size, then its data in sub-blocks.
      if (at + 10 >= bytes.length) return null;
      frames += 1;
      at = skipSubBlocks(at + 10 + colorTableSize(bytes[at + 9]) + 1);
    } else {
      return null;
    }
    if (at < 0) return null;
  }
  return frames > 0 ? { width, height, frames, loop } : null;
}

/** The colour table's length in bytes, from a descriptor's packed byte. */
function colorTableSize(packed: number): number {
  return packed & 0x80 ? 3 * 2 ** ((packed & 0x07) + 1) : 0;
}

/** An application extension whose first sub-block reads "NETSCAPE2.0". */
function isNetscape(bytes: Uint8Array, at: number): boolean {
  if (bytes[at] !== 11 || at + 12 > bytes.length) return false;
  return (
    String.fromCharCode(...bytes.subarray(at + 1, at + 12)) === "NETSCAPE2.0"
  );
}
