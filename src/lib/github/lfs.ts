// Git LFS (Phase 7): many robot repositories keep meshes, CAD and pictures in
// Git Large File Storage. Their raw address answers a small text "pointer"
// (oid and size); the file itself is served at media.githubusercontent.com,
// which answers 404 for ordinary files. Used by the server (previews,
// guides) and in the browser (project files, original 3D files).

const POINTER = "version https://git-lfs.github.com/spec/v1";
/** Pointers are about 130 bytes; anything larger is a real file. */
export const MAX_POINTER_BYTES = 512;

export interface LfsPointer {
  /** SHA-256 of the file, hex. */
  oid: string;
  size: number;
}

export function parseLfsPointer(bytes: Uint8Array): LfsPointer | null {
  if (bytes.byteLength > MAX_POINTER_BYTES) return null;
  const text = new TextDecoder().decode(bytes);
  if (!text.startsWith(POINTER)) return null;
  const oid = /^oid sha256:([0-9a-f]{64})$/m.exec(text)?.[1];
  const size = Number(/^size (\d+)$/m.exec(text)?.[1]);
  return oid && Number.isSafeInteger(size) ? { oid, size } : null;
}

/** raw.githubusercontent.com/o/r/sha/path → media.githubusercontent.com/media/o/r/sha/path */
export function lfsMediaUrl(rawUrl: string): string | null {
  const m =
    /^https:\/\/raw\.githubusercontent\.com\/([^/]+\/[^/]+\/[^/]+\/.+)$/.exec(
      rawUrl,
    );
  return m ? `https://media.githubusercontent.com/media/${m[1]}` : null;
}

const external: RequestInit = {
  credentials: "omit",
  referrerPolicy: "no-referrer",
};

/**
 * A repository file's bytes from its raw address, in the browser: the file
 * itself when the raw address gives an LFS pointer.
 */
export async function fetchRepoBytes(
  rawUrl: string,
  signal?: AbortSignal,
): Promise<ArrayBuffer> {
  const response = await fetch(rawUrl, { ...external, signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const bytes = await response.arrayBuffer();
  const media = parseLfsPointer(new Uint8Array(bytes)) && lfsMediaUrl(rawUrl);
  if (!media) return bytes;
  const file = await fetch(media, { ...external, signal });
  if (!file.ok) throw new Error(`HTTP ${file.status}`);
  return file.arrayBuffer();
}

/**
 * The address that serves a file's content, for viewers that fetch on their
 * own (KiCanvas, pictures): the LFS address when the raw one gives a
 * pointer. Only files small enough to be a pointer (by the file list's
 * size; 0 when unknown) are checked.
 */
export async function resolveRepoUrl(
  rawUrl: string,
  size: number,
  signal?: AbortSignal,
): Promise<string> {
  if (size > MAX_POINTER_BYTES) return rawUrl;
  const response = await fetch(rawUrl, { ...external, signal });
  if (!response.ok) return rawUrl;
  const pointer = parseLfsPointer(new Uint8Array(await response.arrayBuffer()));
  return (pointer && lfsMediaUrl(rawUrl)) || rawUrl;
}
