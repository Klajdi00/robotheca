import { createHash, randomBytes } from "node:crypto";

// Visits counted from the server's access log (the owner, 2026-10-21; the
// wording on /privacy, "Counting visits"): once a day, the previous day's
// totals only. Visitors are told apart by a hash of the IP address and the
// browser name with a salt made for that count and thrown away after it, so
// nothing links one day to another. No cookie, no script in the page.
// Known bots, requests for files (not pages), errors and browsers that ask
// not to be tracked (Global Privacy Control, Do Not Track) are left out.

/** One line of Caddy's JSON access log, as far as the count reads it. */
export interface LogEntry {
  ts?: number;
  status?: number;
  request?: {
    method?: string;
    uri?: string;
    host?: string;
    remote_ip?: string;
    client_ip?: string;
    headers?: Record<string, string[] | undefined>;
  };
  resp_headers?: Record<string, string[] | undefined>;
}

export type Device = "phone" | "tablet" | "computer";

export interface DayTotals {
  pageViews: number;
  visitors: number;
  /** The most viewed pages: path → views (at most TOP). */
  pages: Record<string, number>;
  /** Sites that linked to us, by name only: host → views (at most TOP). */
  referrers: Record<string, number>;
  devices: Record<Device, number>;
  /**
   * Every robot page's views: slug → views (track A, item 4: the robot's
   * manage page shows its creator the views per week). The page itself
   * only (/robots/<slug>), at most MAX_ROBOT_PAGES slugs.
   */
  robotPages: Record<string, number>;
}

export const TOP = 30;
/** More slugs than robots will ever be listed: junk addresses stop here. */
export const MAX_ROBOT_PAGES = 5000;
/** A robot page itself, not its files, guide or manage pages. */
const ROBOT_PAGE = /^\/robots\/([a-z0-9]+(?:-[a-z0-9]+)*)\/?$/;

const BOT =
  /bot|crawl|spider|slurp|fetch|preview|scan|monitor|uptime|curl|wget|python|httpclient|okhttp|java\/|go-http|node-fetch|axios|headless|lighthouse|pingdom|facebookexternalhit|embedly|whatsapp|telegram|discord|slack/i;
/** Requests for files, data and internal routes, not pages people read. */
const NOT_A_PAGE =
  /^\/(_next|api|\.well-known)\/|\.(js|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|txt|xml|json|glb|gltf|stl|step|usdz|csv|zip|pdf)(\?|$)/i;

const header = (
  headers: Record<string, string[] | undefined> | undefined,
  name: string,
): string => {
  if (!headers) return "";
  const key = Object.keys(headers).find(
    (k) => k.toLowerCase() === name.toLowerCase(),
  );
  return key ? (headers[key]?.[0] ?? "") : "";
};

export function deviceOf(userAgent: string): Device {
  if (/ipad|tablet|kindle|silk|(android(?!.*mobile))/i.test(userAgent)) {
    return "tablet";
  }
  if (/mobi|iphone|ipod|android/i.test(userAgent)) return "phone";
  return "computer";
}

/** Whether a log line is a page a person viewed and may be counted. */
export function countable(entry: LogEntry): boolean {
  const req = entry.request;
  if (!req || req.method !== "GET" || entry.status !== 200) return false;
  const path = (req.uri ?? "").split("?")[0];
  if (!path.startsWith("/") || NOT_A_PAGE.test(path)) return false;
  const type = header(entry.resp_headers, "Content-Type");
  if (type && !type.startsWith("text/html")) return false;
  const agent = header(req.headers, "User-Agent");
  if (!agent || BOT.test(agent)) return false;
  // Next.js prefetches pages a visitor has not opened.
  if (
    header(req.headers, "Next-Router-Prefetch") ||
    header(req.headers, "Purpose") === "prefetch"
  ) {
    return false;
  }
  // The visitor asks not to be tracked.
  if (
    header(req.headers, "Sec-GPC") === "1" ||
    header(req.headers, "DNT") === "1"
  ) {
    return false;
  }
  return true;
}

/** The referring site's name, or null for none, our own site or bad values. */
export function referrerOf(entry: LogEntry, ownHost: string): string | null {
  const value = header(entry.request?.headers, "Referer");
  if (!value) return null;
  try {
    const host = new URL(value).hostname.replace(/^www\./, "");
    return host && host !== ownHost.replace(/^www\./, "") ? host : null;
  } catch {
    return null;
  }
}

function top(counts: Map<string, number>): Record<string, number> {
  return Object.fromEntries(
    [...counts]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, TOP),
  );
}

/**
 * One day's totals, counted line by line as the log is read: nothing of a
 * line is kept but the counts (the load test's logs of 2026-10-28 held so
 * many lines that keeping them all ran out of memory, and 26–29 October
 * were never counted). The salt is made here and never kept: the hashes
 * cannot be matched with another day's.
 */
export function dayCounter(
  ownHost = "robotheca.org",
  salt: Buffer = randomBytes(32),
): { add(entry: LogEntry): void; totals(): DayTotals } {
  const visitors = new Set<string>();
  const pages = new Map<string, number>();
  const referrers = new Map<string, number>();
  const robotPages = new Map<string, number>();
  const devices: Record<Device, number> = { phone: 0, tablet: 0, computer: 0 };
  let pageViews = 0;
  return {
    add(entry) {
      if (!countable(entry)) return;
      pageViews++;
      const req = entry.request!;
      const agent = header(req.headers, "User-Agent");
      const visitor = createHash("sha256")
        .update(salt)
        .update(req.client_ip ?? req.remote_ip ?? "")
        .update("\n")
        .update(agent)
        .digest("base64");
      if (!visitors.has(visitor)) {
        visitors.add(visitor);
        devices[deviceOf(agent)]++;
      }
      const path = (req.uri ?? "").split("?")[0];
      pages.set(path, (pages.get(path) ?? 0) + 1);
      const robot = ROBOT_PAGE.exec(path)?.[1];
      if (
        robot &&
        (robotPages.has(robot) || robotPages.size < MAX_ROBOT_PAGES)
      ) {
        robotPages.set(robot, (robotPages.get(robot) ?? 0) + 1);
      }
      const site = referrerOf(entry, ownHost);
      if (site) referrers.set(site, (referrers.get(site) ?? 0) + 1);
    },
    totals: () => ({
      pageViews,
      visitors: visitors.size,
      pages: top(pages),
      referrers: top(referrers),
      devices: { ...devices },
      robotPages: Object.fromEntries(robotPages),
    }),
  };
}

/** The totals of one day's log lines (dayCounter, for lines already read). */
export function countDay(
  entries: Iterable<LogEntry>,
  ownHost = "robotheca.org",
  salt: Buffer = randomBytes(32),
): DayTotals {
  const counter = dayCounter(ownHost, salt);
  for (const entry of entries) counter.add(entry);
  return counter.totals();
}
