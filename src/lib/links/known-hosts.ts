import type { PrismaClient } from "@/generated/prisma/client";
import type { KnownHosts } from "./clicks";
import { clickHost } from "./clicks";
import { BOM_SOURCES } from "@/lib/robots/bom-sources";
import { MAKER_KITS } from "@/lib/robots/maker-kits";
import { publicRobots } from "@/lib/robots/visibility";

// The sites Robotheca's own pages link to, for the click counter
// (clicks.ts): shops from the public robots' parts lists and the shops'
// codes; every other link of their pages. Read again at most once an hour.

const HOUR = 60 * 60 * 1000;
let cached: { at: number; hosts: KnownHosts } | null = null;

function add(set: Set<string>, href: unknown) {
  if (typeof href !== "string") return;
  const host = clickHost(href);
  if (host) set.add(host);
}

function addAll(set: Set<string>, value: unknown) {
  if (typeof value === "string") {
    for (const m of value.match(/https?:\/\/[^\s"'<>)\]]+/g) ?? []) add(set, m);
  } else if (Array.isArray(value)) {
    for (const v of value) addAll(set, v);
  } else if (value && typeof value === "object") {
    for (const v of Object.values(value)) addAll(set, v);
  }
}

export async function readKnownHosts(db: PrismaClient): Promise<KnownHosts> {
  const [robots, codes, software] = await Promise.all([
    db.robot.findMany({
      where: publicRobots(),
      select: {
        sourceRepo: true,
        externalLinks: true,
        partLinks: true,
        robothecaPartLinks: true,
        orderLinks: true,
        bomItems: { select: { supplierUrl: true, euSupplierUrl: true } },
      },
    }),
    db.affiliateCode.findMany({ select: { hosts: true } }),
    db.software.findMany({
      where: { status: "PUBLISHED" },
      select: { sourceUrl: true },
    }),
  ]);
  const shops = new Set<string>();
  const others = new Set<string>();
  for (const r of robots) {
    for (const i of r.bomItems) {
      add(shops, i.supplierUrl);
      add(shops, i.euSupplierUrl);
    }
    add(others, r.sourceRepo);
    addAll(others, [
      r.externalLinks,
      r.partLinks,
      r.robothecaPartLinks,
      r.orderLinks,
    ]);
  }
  for (const c of codes)
    for (const h of c.hosts) shops.add(h.toLowerCase().replace(/^www\./, ""));
  for (const s of software) add(others, s.sourceUrl);
  // The makers' own kits (maker-kits.ts): where a visitor buys, counted
  // with the shops (the owner, 2026-11-10: Menlo Research's order page);
  // the makers' parts-list documents (bom-sources.ts) with the others.
  for (const k of MAKER_KITS) add(shops, k.url);
  for (const s of BOM_SOURCES) if (s.url) add(others, s.url);
  for (const h of shops) others.delete(h);
  return { shops, others };
}

export async function knownHosts(
  db: PrismaClient,
  now = Date.now(),
): Promise<KnownHosts> {
  if (!cached || now - cached.at > HOUR) {
    cached = { at: now, hosts: await readKnownHosts(db) };
  }
  return cached.hosts;
}
