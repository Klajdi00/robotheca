import type { PrismaClient } from "@/generated/prisma/client";

// Outbound clicks, counted (the owner, 2026-11-06): the numbers for the
// affiliate applications, and to show partners how many visitors Robotheca
// sends them. Per UTC day and per site a visitor left for, as a shop, a
// source site (GitHub, Thingiverse, OSHWLab...) or another site. Counts
// only: no cookie, no IP address, nothing about the visitor is read or
// kept (/privacy#clicks). Only sites Robotheca's own pages link to are
// counted, at most PER_MINUTE a minute each, so the totals cannot be
// filled with made-up sites or a flood of requests.

export type ClickKind = "shop" | "source" | "other";

/** Where robots and software come from: their source sites. */
const SOURCES = [
  "github.com",
  "gitlab.com",
  "gitee.com",
  "codeberg.org",
  "bitbucket.org",
  "sourceforge.net",
  "atomgit.com",
  "thingiverse.com",
  "printables.com",
  "makerworld.com",
  "myminifactory.com",
  "cults3d.com",
  "grabcad.com",
  "instructables.com",
  "hackaday.io",
  "oshwlab.com",
  "oshwhub.com",
  "huggingface.co",
  "cad.onshape.com",
];

/** At most this many clicks a minute are counted for one site. */
export const PER_MINUTE = 120;

/** A host as counted: lower case, without "www.". */
export function clickHost(href: string): string | null {
  try {
    const url = new URL(href);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/** A source site, or one of its subdomains. */
export function isSource(host: string): boolean {
  return SOURCES.some((s) => host === s || host.endsWith(`.${s}`));
}

export interface KnownHosts {
  /** Hosts of the parts lists' shop links and of the shops' codes. */
  shops: Set<string>;
  /** Every other host Robotheca's pages link to. */
  others: Set<string>;
}

/** What a click to this host counts as, or null when it is not counted. */
export function classify(host: string, known: KnownHosts): ClickKind | null {
  if (isSource(host)) return "source";
  if (known.shops.has(host)) return "shop";
  if (known.others.has(host)) return "other";
  return null;
}

const recent = new Map<string, { minute: number; count: number }>();

/** Whether one more click for this host may be counted this minute. */
export function underCap(host: string, now = Date.now()): boolean {
  const minute = Math.floor(now / 60_000);
  const seen = recent.get(host);
  if (!seen || seen.minute !== minute) {
    if (recent.size > 5_000) recent.clear();
    recent.set(host, { minute, count: 1 });
    return true;
  }
  if (seen.count >= PER_MINUTE) return false;
  seen.count++;
  return true;
}

/** Adds one click to the day's total for that site. */
export async function countClick(
  db: PrismaClient,
  host: string,
  kind: ClickKind,
  now = new Date(),
): Promise<void> {
  const day = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  await db.outboundClickDay.upsert({
    where: { day_host: { day, host } },
    create: { day, host, kind, count: 1 },
    update: { count: { increment: 1 }, kind },
  });
}

/** Totals per site since a day, the most clicked first (/admin/clicks). */
export async function clickTotals(db: PrismaClient, since: Date) {
  const rows = await db.outboundClickDay.groupBy({
    by: ["host", "kind"],
    where: { day: { gte: since } },
    _sum: { count: true },
  });
  return rows
    .map((r) => ({
      host: r.host,
      kind: r.kind as ClickKind,
      count: r._sum.count ?? 0,
    }))
    .sort((a, b) => b.count - a.count || a.host.localeCompare(b.host));
}
