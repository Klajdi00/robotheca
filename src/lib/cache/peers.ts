import { createHmac, timingSafeEqual } from "node:crypto";

// Two web processes behind Caddy (the owner's capacity fix 5, 2026-10-28)
// each keep their own ready copies of pages. When the site's own actions
// make a copy again (a robot published, unpublished or edited, the featured
// robot changed), the process that did it tells the others, so every
// visitor sees the change at once, not after up to 5 minutes for half of
// them. The message is signed with a key derived from BETTER_AUTH_SECRET,
// which every web process has; Caddy answers 404 to /api/internal from
// outside (deploy/Caddyfile).

export type PathType = "page" | "layout";

export interface Refresh {
  path: string;
  type?: PathType;
}

export const SIGNATURE_HEADER = "x-robotheca-signature";
export const REFRESH_ROUTE = "/api/internal/refresh";

/** A message older than this is refused: it may be replayed. */
const MAX_AGE_MS = 60_000;
/** A page's address or route pattern ("/robots/[slug]"). */
const PATH = /^\/[A-Za-z0-9\-._~/[\]]{0,200}$/;
const PEER = /^https?:\/\/[a-z0-9.-]+(:\d{1,5})?$/i;

/** WEB_PEERS: the other web processes, "http://web2:3000,…" (compose.yaml). */
export function webPeers(value = process.env.WEB_PEERS): string[] {
  return (value ?? "")
    .split(",")
    .map((peer) => peer.trim())
    .filter((peer) => PEER.test(peer));
}

function key(secret: string): Buffer {
  return createHmac("sha256", secret)
    .update("robotheca:refresh-pages:v1")
    .digest();
}

export function sign(body: string, secret: string): string {
  return createHmac("sha256", key(secret)).update(body).digest("hex");
}

export function signatureValid(
  body: string,
  signature: string | null,
  secret: string | undefined,
): boolean {
  if (!secret || !signature || !/^[0-9a-f]{64}$/.test(signature)) {
    return false;
  }
  return timingSafeEqual(
    Buffer.from(sign(body, secret), "hex"),
    Buffer.from(signature, "hex"),
  );
}

/** The message's refresh, when it is one the site sends, and recent. */
export function readRefresh(body: string, now = Date.now()): Refresh | null {
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const { path, type, at } = data as Record<string, unknown>;
  if (typeof path !== "string" || !PATH.test(path) || path.includes("//")) {
    return null;
  }
  if (type !== undefined && type !== "page" && type !== "layout") return null;
  if (typeof at !== "number" || Math.abs(now - at) > MAX_AGE_MS) return null;
  return type ? { path, type } : { path };
}

/**
 * Tells every other web process to make a copy again; returns how many
 * did. One that does not answer makes it again by itself within 5 minutes.
 */
export async function tellPeers(
  refresh: Refresh,
  {
    peers = webPeers(),
    secret = process.env.BETTER_AUTH_SECRET,
    fetcher = fetch,
    now = Date.now(),
  }: {
    peers?: string[];
    secret?: string;
    fetcher?: typeof fetch;
    now?: number;
  } = {},
): Promise<number> {
  if (!secret || peers.length === 0) return 0;
  const body = JSON.stringify({ ...refresh, at: now });
  const headers = {
    "content-type": "application/json",
    [SIGNATURE_HEADER]: sign(body, secret),
  };
  const told = await Promise.all(
    peers.map(async (peer) => {
      try {
        const response = await fetcher(`${peer}${REFRESH_ROUTE}`, {
          method: "POST",
          body,
          headers,
          signal: AbortSignal.timeout(3000),
        });
        if (response.ok) return true;
        console.warn(
          `[refresh] ${peer} answered ${response.status} for ${refresh.path}`,
        );
      } catch (e) {
        console.warn(
          `[refresh] ${peer} did not answer for ${refresh.path}: ${String(e)}`,
        );
      }
      return false;
    }),
  );
  return told.filter(Boolean).length;
}
