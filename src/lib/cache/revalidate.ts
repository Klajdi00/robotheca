import "server-only";
import { revalidatePath as revalidateHere } from "next/cache";
import { after } from "next/server";
import { type PathType, tellPeers, webPeers } from "./peers";

/**
 * next/cache's revalidatePath for every web process: this one now, the
 * others right after the response (src/lib/cache/peers.ts). The site's
 * actions use this one.
 */
export function revalidatePath(path: string, type?: PathType): void {
  revalidateHere(path, type);
  if (webPeers().length === 0) return;
  after(() => tellPeers({ path, type }));
}
