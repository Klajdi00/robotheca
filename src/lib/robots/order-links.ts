// "Order this board" (public beta step 6, 2026-10-14): a robot page links to
// the creator's own project page on PCBWay (Shared Projects) or Elecrow
// (Project Community), where the maker pays the project's author a share of
// each order (docs/surveys/creator-rewards-2026-10-11.md). Only a project
// the creator shared themselves: found in their own repository (README, or
// robot.yaml `external_links` of any type), or added by an admin who checked
// that the project's author is the robot's creator. Never a project shared
// by someone else: their share would go to them.
//
// Only exact project addresses are accepted (survey §3): profiles, lists,
// sponsor pages and other hosts are not. Query strings are dropped (Elecrow's
// `?r=` among them), so a stored link never carries a referral or affiliate
// code: Robotheca earns nothing from it. Pure functions: the import's
// sandboxed child uses them too, and it never loads the database client.

export type OrderMaker = "pcbway" | "elecrow";

/** One entry of Robot.orderLinks. */
export interface OrderLink {
  maker: OrderMaker;
  /** The normalised project address (normaliseOrderLink). */
  url: string;
  /** "repository": the creator's README or robot.yaml; "admin": checked by hand. */
  source: "repository" | "admin";
  /** ISO date-time: when it was found in the repository, or checked. */
  checkedAt: string;
  /** The admin's user id (source "admin"). */
  by?: string;
  /** The repository file it was found in (source "repository"). */
  foundIn?: string;
  /**
   * An admin found the project was not shared by the robot's creator: never
   * shown, and never taken from the repository again (source "admin").
   */
  refused?: boolean;
}

/** Project pages per robot, at most (a README listing dozens is not a board). */
export const MAX_ORDER_LINKS = 5;
const MAX_URL_CHARS = 400;

export const MAKER_NAMES: Record<OrderMaker, string> = {
  pcbway: "PCBWay",
  elecrow: "Elecrow",
};

const PCBWAY_HOSTS = new Set([
  "pcbway.com",
  "www.pcbway.com",
  // The same project paths answer on PCBWay's Russian site (survey §3).
  "pcbway.ru",
  "www.pcbway.ru",
]);
const ELECROW_HOSTS = new Set(["elecrow.com", "www.elecrow.com"]);

// The name of a PCBWay project page as the URL parser leaves it (already
// percent-encoded): letters, digits, a few safe marks and %XX escapes.
const PCBWAY_PATH =
  /^\/project\/shareproject\/((?:[A-Za-z0-9_~()+,!-]|%[0-9A-Fa-f]{2})(?:[A-Za-z0-9._~()+,!-]|%[0-9A-Fa-f]{2})*)\.html$/i;
// `/sharepj/<slug>-<numeric id>.html`; `/sharepj/feedback.html` has no id.
const ELECROW_PATH = /^\/sharepj\/([a-z0-9][a-z0-9-]*-\d+)\.html$/i;
// An escaped slash or backslash would leave the project folder on a server
// that decodes it.
const ESCAPED_SEPARATOR = /%(2f|5c)/i;

/**
 * The canonical address of a PCBWay or Elecrow project page, or null when the
 * text is anything else (a profile, a list, a sponsor page, another host, a
 * look-alike domain, a javascript: URL…). https, www host, no query string,
 * no fragment.
 */
export function normaliseOrderLink(
  input: string,
): { maker: OrderMaker; url: string } | null {
  const text = input.trim();
  if (!text || text.length > MAX_URL_CHARS) return null;
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  // "https://www.pcbway.com@evil.example/…" or a port: not a plain address.
  if (url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase();

  if (PCBWAY_HOSTS.has(host)) {
    const match = PCBWAY_PATH.exec(url.pathname);
    if (!match || ESCAPED_SEPARATOR.test(match[1])) return null;
    return {
      maker: "pcbway",
      url: `https://www.pcbway.com/project/shareproject/${match[1]}.html`,
    };
  }
  if (ELECROW_HOSTS.has(host)) {
    const match = ELECROW_PATH.exec(url.pathname);
    if (!match) return null;
    // Elecrow's slugs are lower case (its canonical tag says so).
    return {
      maker: "elecrow",
      url: `https://www.elecrow.com/sharepj/${match[1].toLowerCase()}.html`,
    };
  }
  return null;
}

// Addresses in Markdown, HTML or plain text: with a scheme, or starting with
// "www." as GitHub links them. Brackets, quotes and spaces end an address.
const CANDIDATE =
  /(?:\bhttps?:\/\/|(?<![\w.@/-])www\.)[^\s<>"'`()[\]{}|\\^]+/gi;
// Punctuation that ends a sentence or a Markdown emphasis, not the address.
const TRAILING = /[.,;:!?*_~]+$/;

/** The project pages a text links to, normalised, without duplicates. */
export function findOrderLinks(
  text: string,
): Array<{ maker: OrderMaker; url: string }> {
  const found = new Map<string, { maker: OrderMaker; url: string }>();
  for (const [raw] of text.matchAll(CANDIDATE)) {
    if (!/pcbway|elecrow/i.test(raw)) continue;
    const candidate = raw.replace(TRAILING, "");
    const link = normaliseOrderLink(
      /^www\./i.test(candidate) ? `https://${candidate}` : candidate,
    );
    if (link && !found.has(link.url)) found.set(link.url, link);
  }
  return [...found.values()];
}

/**
 * The order links in the creator's repository files at the pinned commit:
 * robot.yaml's external_links first (the creator listed them on purpose),
 * then the README. Each file is passed as its text (for robot.yaml, the
 * external_links addresses, one per line).
 */
export function orderLinksIn(
  files: Array<{ path: string; text: string }>,
  checkedAt: string,
): OrderLink[] {
  const links: OrderLink[] = [];
  for (const file of files) {
    for (const link of findOrderLinks(file.text)) {
      if (links.some((l) => l.url === link.url)) continue;
      links.push({
        ...link,
        source: "repository",
        checkedAt,
        foundIn: file.path,
      });
    }
  }
  return links.slice(0, MAX_ORDER_LINKS);
}

/**
 * Robot.orderLinks as stored, checked again: entries that are not a project
 * address any more (or never were) are dropped. Refused entries are kept;
 * shownOrderLinks leaves them out.
 */
export function readOrderLinks(value: unknown): OrderLink[] {
  if (!Array.isArray(value)) return [];
  const links: OrderLink[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    if (typeof e.url !== "string") continue;
    const link = normaliseOrderLink(e.url);
    if (!link || links.some((l) => l.url === link.url)) continue;
    if (e.source !== "repository" && e.source !== "admin") continue;
    links.push({
      ...link,
      source: e.source,
      checkedAt: typeof e.checkedAt === "string" ? e.checkedAt : "",
      ...(typeof e.by === "string" && { by: e.by }),
      ...(typeof e.foundIn === "string" && { foundIn: e.foundIn }),
      ...(e.refused === true && { refused: true }),
    });
  }
  return links;
}

/**
 * After a publish or a refresh: the links found in the repository at the new
 * commit replace the ones found before; an admin's entries (added or
 * refused) stay. A refused project is never taken from the repository.
 */
export function mergeOrderLinks(
  stored: OrderLink[],
  found: OrderLink[],
): OrderLink[] {
  const admin = stored.filter((l) => l.source === "admin");
  const fromRepository = found.filter(
    (l) => !admin.some((a) => a.url === l.url),
  );
  const shown = admin.filter((l) => !l.refused).length;
  return [
    ...fromRepository.slice(0, Math.max(0, MAX_ORDER_LINKS - shown)),
    ...admin,
  ];
}

/**
 * The links a robot page shows: every one the creator shared, whatever the
 * robot's license (the owner's decision, 2026-10-11): the creator offers
 * their own board on the maker's site, so it is not Robotheca selling a kit
 * (the one exception to docs/ARCHITECTURE.md §6). Never refused ones.
 */
export function shownOrderLinks(robot: { orderLinks: unknown }): OrderLink[] {
  return readOrderLinks(robot.orderLinks).filter((l) => !l.refused);
}

/**
 * A readable name from the project's address, so a visitor knows which
 * board a button orders: "Combat_robot_project_6437d712" → "Combat robot
 * project", "3dof-robot-1151" → "3dof robot".
 */
export function projectName(link: { maker: OrderMaker; url: string }): string {
  const file = link.url
    .split("/")
    .pop()!
    .replace(/\.html$/i, "");
  let name: string;
  try {
    name = decodeURIComponent(file);
  } catch {
    name = file;
  }
  name =
    link.maker === "pcbway"
      ? name.replace(/_[0-9a-f]{8}$/i, "").replace(/_+/g, " ")
      : name.replace(/-\d+$/, "").replace(/-+/g, " ");
  return name.replace(/\s+/g, " ").trim() || file;
}
