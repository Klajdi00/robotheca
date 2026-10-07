import { lfsMediaUrl, parseLfsPointer } from "@/lib/github/lfs";
import { rawUrl } from "@/lib/robots/links";

// Downloads for the 3D viewer and the simulator, with byte progress and
// hard size limits.

export type ViewerErrorCode = "webgl" | "download" | "file" | "too-large";

export class ViewerError extends Error {
  constructor(
    readonly code: ViewerErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "ViewerError";
  }
}

export async function download(
  url: string,
  options: {
    signal: AbortSignal;
    maxBytes: number;
    onBytes: (n: number) => void;
    /** Third-party host (GitHub): no cookies, no referrer. */
    external?: boolean;
  },
): Promise<Uint8Array<ArrayBuffer>> {
  let response: Response;
  try {
    response = await fetch(url, {
      signal: options.signal,
      ...(options.external && {
        credentials: "omit",
        referrerPolicy: "no-referrer",
      }),
    });
  } catch (e) {
    if (options.signal.aborted) throw e;
    throw new ViewerError("download", `Network error for ${url}`);
  }
  if (!response.ok) {
    throw new ViewerError("download", `HTTP ${response.status} for ${url}`);
  }
  const declared = Number(response.headers.get("Content-Length"));
  if (declared > options.maxBytes) {
    throw new ViewerError("too-large", `${url} is larger than expected`);
  }

  const reader = response.body?.getReader();
  if (!reader) {
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength > options.maxBytes) {
      throw new ViewerError("too-large", `${url} is larger than expected`);
    }
    options.onBytes(bytes.byteLength);
    return bytes;
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > options.maxBytes) {
      await reader.cancel();
      throw new ViewerError("too-large", `${url} is larger than expected`);
    }
    chunks.push(value);
    options.onBytes(value.byteLength);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

/** Run tasks with at most `limit` at a time. */
export function limiter(limit: number) {
  let active = 0;
  const queue: Array<() => void> = [];
  const next = () => {
    if (active >= limit) return;
    const start = queue.shift();
    if (start) {
      active++;
      start();
    }
  };
  return <T>(task: () => Promise<T>): Promise<T> =>
    new Promise<T>((resolve, reject) => {
      queue.push(() => {
        task()
          .then(resolve, reject)
          .finally(() => {
            active--;
            next();
          });
      });
      next();
    });
}

/**
 * Downloads a repository's files at the pinned commit from GitHub, or from
 * GitHub's LFS host for files kept in Git LFS. The file list only knew LFS
 * pointers' sizes, so their real sizes count against what `listed` leaves
 * of `limit`.
 */
export function repoFetcher(
  repo: { sourceRepo: string; sourceRef: string },
  listed: number,
  limit: number,
) {
  let lfsBudget = limit - listed;
  const url = (path: string) => {
    const href = rawUrl(repo, path);
    if (!href) throw new ViewerError("download", "Not a GitHub repository");
    return href;
  };
  return async (
    path: string,
    options: Omit<Parameters<typeof download>[1], "external">,
  ) => {
    const bytes = await download(url(path), { ...options, external: true });
    const pointer = parseLfsPointer(bytes);
    const media = pointer && lfsMediaUrl(url(path));
    if (!pointer || !media) return bytes;
    lfsBudget -= pointer.size;
    if (lfsBudget < 0) {
      throw new ViewerError("too-large", "The original files are too large");
    }
    return download(media, {
      ...options,
      maxBytes: pointer.size + 1024,
      external: true,
    });
  };
}
