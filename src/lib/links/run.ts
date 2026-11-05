import type { PrismaClient } from "@/generated/prisma/client";
import { BOT_USER_AGENT } from "@/lib/bot";
import { publicRobots } from "@/lib/robots/visibility";
import { checkLink, type Fetch, TIMEOUT_MS } from "./check";
import {
  allowed,
  blocksAiCrawlers,
  crawlDelay,
  parseRobotsTxt,
} from "./robots-txt";
import { siteStatus } from "./sites";

// The weekly link check (item 22.16c, the owner's yes of 2026-11-05): each
// outside link a robot page shows, on a site it may ask, once a week; at
// most one request per site every 10 seconds, robots.txt read first.
// Two failures in a row: "may be broken". Nothing on a page is ever removed
// or changed.

export const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
export const PER_SITE_GAP_MS = 10_000;
/**
 * A site's own Crawl-delay is kept when longer, up to 10 minutes; a site
 * that asks for more (one asked for 28 hours) is not checked.
 */
export const MAX_CRAWL_DELAY_S = 600;
export const MAY_BE_BROKEN_AFTER = 2;
/** Links checked in one run (the worker runs it every hour). */
export const PER_RUN = 30;

export function mayBeBroken(row: { failuresInRow: number }): boolean {
  return row.failuresInRow >= MAY_BE_BROKEN_AFTER;
}

/** Every web address in a JSON value (part links, external links…). */
function addresses(value: unknown, out: Set<string>) {
  if (typeof value === "string") {
    if (/^https?:\/\//i.test(value)) out.add(value);
  } else if (Array.isArray(value)) {
    for (const v of value) addresses(v, out);
  } else if (value && typeof value === "object") {
    for (const v of Object.values(value)) addresses(v, out);
  }
}

/** The outside links robot pages show: shops in parts lists, the creator's links. */
export async function pageLinks(db: PrismaClient): Promise<Set<string>> {
  const robots = await db.robot.findMany({
    where: publicRobots(),
    select: {
      externalLinks: true,
      partLinks: true,
      robothecaPartLinks: true,
      orderLinks: true,
      bomItems: { select: { supplierUrl: true, euSupplierUrl: true } },
    },
  });
  const out = new Set<string>();
  for (const r of robots) {
    for (const i of r.bomItems)
      addresses([i.supplierUrl, i.euSupplierUrl], out);
    addresses(
      [r.externalLinks, r.partLinks, r.robothecaPartLinks, r.orderLinks],
      out,
    );
  }
  return out;
}

/** A row for each link on a site the check may ask. */
export async function syncLinks(db: PrismaClient): Promise<number> {
  const urls = [...(await pageLinks(db))].filter((u) => siteStatus(u).check);
  const { count } = await db.linkCheck.createMany({
    data: urls.map((url) => ({
      url,
      host: new URL(url).hostname.toLowerCase(),
    })),
    skipDuplicates: true,
  });
  return count;
}

export interface RunDeps {
  db: PrismaClient;
  fetchFn?: Fetch;
  sleep?: (ms: number) => Promise<void>;
  now?: () => number;
}

export interface RunResult {
  checked: number;
  ok: number;
  failed: number;
  notChecked: number;
}

type Robots =
  | { ok: true; rules: ReturnType<typeof parseRobotsTxt> }
  | { ok: false; why: string };

export async function runLinkChecks(
  deps: RunDeps,
  options: { max?: number } = {},
): Promise<RunResult> {
  const { db } = deps;
  const fetchFn = deps.fetchFn ?? fetch;
  const sleep = deps.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const now = deps.now ?? Date.now;
  await syncLinks(db);
  const due = await db.linkCheck.findMany({
    where: {
      OR: [
        { lastCheckedAt: null },
        { lastCheckedAt: { lt: new Date(now() - WEEK_MS) } },
      ],
    },
    orderBy: [
      { lastCheckedAt: { sort: "asc", nulls: "first" } },
      { url: "asc" },
    ],
    take: options.max ?? PER_RUN,
  });
  const result: RunResult = { checked: 0, ok: 0, failed: 0, notChecked: 0 };
  const lastAsked = new Map<string, number>();
  const gapFor = new Map<string, number>();
  const robots = new Map<string, Robots>();
  // At most one request per site every 10 seconds.
  const politely = async <T>(host: string, request: () => Promise<T>) => {
    const gap = gapFor.get(host) ?? PER_SITE_GAP_MS;
    const wait = (lastAsked.get(host) ?? -Infinity) + gap - now();
    if (wait > 0) await sleep(wait);
    try {
      return await request();
    } finally {
      lastAsked.set(host, now());
    }
  };
  const robotsFor = async (origin: string, host: string): Promise<Robots> => {
    const known = robots.get(host);
    if (known) return known;
    const read = await politely(host, async (): Promise<Robots> => {
      try {
        const response = await fetchFn(`${origin}/robots.txt`, {
          headers: { "user-agent": BOT_USER_AGENT },
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        // No robots.txt: everything is allowed (RFC 9309).
        if (response.status >= 400 && response.status < 500) {
          await response.body?.cancel().catch(() => {});
          return { ok: true, rules: parseRobotsTxt("") };
        }
        if (!response.ok) {
          await response.body?.cancel().catch(() => {});
          return { ok: false, why: `robots.txt answered ${response.status}` };
        }
        return { ok: true, rules: parseRobotsTxt(await response.text()) };
      } catch {
        return { ok: false, why: "robots.txt did not answer" };
      }
    });
    robots.set(host, read);
    const delay = read.ok ? crawlDelay(read.rules) : undefined;
    if (delay) gapFor.set(host, Math.max(PER_SITE_GAP_MS, delay * 1000));
    return read;
  };

  // Sites in turn, so one site's 10 seconds do not hold up the others.
  const byHost = new Map<string, typeof due>();
  for (const row of due)
    byHost.set(row.host, [...(byHost.get(row.host) ?? []), row]);
  const order: typeof due = [];
  for (let i = 0; order.length < due.length; i++) {
    for (const rows of byHost.values()) if (rows[i]) order.push(rows[i]);
  }

  for (const row of order) {
    const url = new URL(row.url);
    const site = siteStatus(row.url);
    const rules = site.check ? await robotsFor(url.origin, row.host) : null;
    let note: string | null = null;
    if (!site.check) note = site.why;
    else if (rules && !rules.ok) note = rules.why;
    else if (rules?.ok && (crawlDelay(rules.rules) ?? 0) > MAX_CRAWL_DELAY_S) {
      note = `robots.txt asks for ${crawlDelay(rules.rules)} seconds between requests`;
    } else if (rules?.ok && blocksAiCrawlers(rules.rules)) {
      note = "robots.txt turns AI crawlers away";
    } else if (rules?.ok && !allowed(rules.rules, url.pathname + url.search)) {
      note = "robots.txt disallows it";
    }
    const at = new Date(now());
    if (note) {
      result.notChecked++;
      await db.linkCheck.update({
        where: { id: row.id },
        data: {
          lastResult: "not_checked",
          lastStatus: null,
          note,
          lastCheckedAt: at,
        },
      });
      continue;
    }
    const { result: outcome, status } = await politely(row.host, () =>
      checkLink(row.url, fetchFn),
    );
    result.checked++;
    if (outcome === "ok") result.ok++;
    else if (outcome === "not_checked") result.notChecked++;
    else result.failed++;
    await db.linkCheck.update({
      where: { id: row.id },
      data: {
        lastResult: outcome,
        lastStatus: status,
        note: null,
        lastCheckedAt: at,
        failuresInRow:
          outcome === "ok"
            ? 0
            : outcome === "not_checked"
              ? row.failuresInRow
              : row.failuresInRow + 1,
      },
    });
  }
  return result;
}

export interface SiteSummary {
  host: string;
  links: number;
  check: boolean;
  why: string;
}

/** Every site robot pages link to, with how many links and whether it is checked. */
export async function siteSummaries(db: PrismaClient): Promise<SiteSummary[]> {
  const bySite = new Map<string, SiteSummary>();
  for (const url of await pageLinks(db)) {
    let host: string;
    try {
      host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    } catch {
      continue;
    }
    const status = siteStatus(url);
    const site = bySite.get(host) ?? {
      host,
      links: 0,
      check: status.check,
      why: status.why,
    };
    site.links++;
    bySite.set(host, site);
  }
  return [...bySite.values()].sort(
    (a, b) => b.links - a.links || a.host.localeCompare(b.host),
  );
}
