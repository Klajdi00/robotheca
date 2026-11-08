import "server-only";
import { revalidatePath as revalidateHere } from "next/cache";
import { after } from "next/server";
import { readyCopyOf } from "@/lib/ready-copies";
import { type PathType, tellPeers, webPeers } from "./peers";

/**
 * next/cache's revalidatePath for every web process: this one now, the
 * others right after the response (src/lib/cache/peers.ts). The site's
 * actions use this one. A public address served from a ready copy
 * (/press, /explore…, src/lib/ready-copies.ts) has its copy made again too.
 */
export function revalidatePath(path: string, type?: PathType): void {
  const copy = type ? null : readyCopyOf(path);
  const paths = copy ? [path, copy] : [path];
  for (const p of paths) revalidateHere(p, type);
  if (webPeers().length === 0) return;
  after(async () => {
    for (const p of paths) await tellPeers({ path: p, type });
  });
}
