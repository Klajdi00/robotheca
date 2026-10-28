// Serving a stored video or poster (capacity fix 4): the byte range a
// browser asks for (Safari plays a video only through range requests), and
// a small copy of the files in memory, so a busy page does not read the
// database for every visitor.

/** One "bytes=" range, as asked: null when the whole file is wanted. */
export function parseRange(
  header: string | null,
  size: number,
): { start: number; end: number } | "unsatisfiable" | null {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  // Several ranges, or another unit: the whole file (allowed by RFC 9110).
  if (!match) return null;
  const [, from, to] = match;
  if (from === "" && to === "") return null;
  let start: number;
  let end: number;
  if (from === "") {
    // "bytes=-500": the last 500 bytes.
    const suffix = Number(to);
    if (suffix === 0) return "unsatisfiable";
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(from);
    end = to === "" ? size - 1 : Math.min(Number(to), size - 1);
  }
  if (start >= size || start > end) return "unsatisfiable";
  return { start, end };
}

/** At most this many bytes of files kept in memory (about 20 videos). */
export const KEPT_BYTES = 32 * 1024 * 1024;

/** A small least-recently-used store of files by name. */
export function keptFiles(limit = KEPT_BYTES) {
  const files = new Map<string, Uint8Array>();
  let total = 0;
  return {
    get(name: string): Uint8Array | undefined {
      const file = files.get(name);
      if (file) {
        files.delete(name);
        files.set(name, file);
      }
      return file;
    },
    set(name: string, file: Uint8Array) {
      if (file.byteLength > limit) return;
      const old = files.get(name);
      if (old) {
        files.delete(name);
        total -= old.byteLength;
      }
      files.set(name, file);
      total += file.byteLength;
      for (const [oldest, bytes] of files) {
        if (total <= limit) break;
        files.delete(oldest);
        total -= bytes.byteLength;
      }
    },
    get bytes() {
      return total;
    },
  };
}
