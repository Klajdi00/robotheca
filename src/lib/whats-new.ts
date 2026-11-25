import { CATEGORY_LABELS, type RobotSummary } from "@/lib/robots/explore";
import { HOME_FLOOR } from "@/lib/robots/home-rows";
import type { SoftwareSummary } from "@/lib/software/public";

// What is new on Robotheca (the owner, 2026-11-06, item 4a): the home
// page's "New on Robotheca" row (real photos first), the "New" mark on
// cards for 14 days, the "What's new" page by week with its RSS feed, and a
// draft X post per new robot for the owner to post by hand. Real dates
// only: a robot's day of addition (createdAt), a software entry's day of
// publication. Pure: no database.

/** Days a robot, software or AI model is marked "New" after it is added. */
export const NEW_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

export function isNew(addedAt: Date | null | undefined, now: Date): boolean {
  if (!addedAt) return false;
  const age = now.getTime() - addedAt.getTime();
  return age >= 0 && age <= NEW_DAYS * DAY_MS;
}

export type AdditionKind = "robot" | "software" | "ai_model";

export const ADDITION_NAMES: Record<AdditionKind, string> = {
  robot: "Robot",
  software: "Software",
  ai_model: "AI model",
};

export interface Addition {
  kind: AdditionKind;
  slug: string;
  name: string;
  href: string;
  /** Robotheca's one-line summary, when written. */
  summary: string | null;
  /** "Robot arm", "Navigation and mapping"… */
  detail: string;
  addedAt: Date;
  /** The robot's card, for its photo (robots only). */
  robot?: RobotSummary;
}

const byNewest = (a: Addition, b: Addition) =>
  b.addedAt.getTime() - a.addedAt.getTime() || a.name.localeCompare(b.name);

/** Every robot, software entry and AI model with its day of addition, newest first. */
export function additions(
  robots: RobotSummary[],
  software: SoftwareSummary[],
  softwareDetail: (s: SoftwareSummary) => string = () => "",
): Addition[] {
  return [
    ...robots.map((r): Addition => ({
      kind: "robot",
      slug: r.slug,
      name: r.name,
      href: `/robots/${r.slug}`,
      summary: r.summary || null,
      detail: CATEGORY_LABELS[r.category],
      addedAt: r.createdAt,
      robot: r,
    })),
    ...software.flatMap((s): Addition[] =>
      s.publishedAt
        ? [
            {
              kind: s.kind === "AI_MODEL" ? "ai_model" : "software",
              slug: s.slug,
              name: s.name,
              href: `/software/${s.slug}`,
              summary: s.summary,
              detail: softwareDetail(s),
              addedAt: s.publishedAt,
            },
          ]
        : [],
    ),
  ].sort(byNewest);
}

/** A robot whose photo the home page may show by itself (real, not a render). */
const realPhoto = (r: RobotSummary) =>
  r.image !== null &&
  !r.image.render &&
  !r.noBuildPhoto &&
  r.buildability !== null &&
  r.buildability >= HOME_FLOOR;

/**
 * The home page's "New on Robotheca" row: the newest robots with a real
 * photo first (at most `robots`), then the newest software and AI models,
 * `total` in all: those of the last NEW_DAYS days, or the newest of all
 * when fewer than 4 were added (each tile says the day it was added).
 */
export function newOnRobotheca(
  all: Addition[],
  now: Date,
  { robots = 6, total = 10 }: { robots?: number; total?: number } = {},
): Addition[] {
  const recent = all.filter((a) => isNew(a.addedAt, now));
  const pool = recent.length >= 4 ? recent : all;
  const withPhoto = pool
    .filter((a) => a.kind === "robot" && a.robot && realPhoto(a.robot))
    .slice(0, robots);
  const others = pool
    .filter((a) => a.kind !== "robot")
    .slice(0, total - withPhoto.length);
  return [...withPhoto, ...others];
}

/** Monday of the week, as YYYY-MM-DD (UTC). */
export function weekOf(date: Date): string {
  const day = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const fromMonday = (day.getUTCDay() + 6) % 7;
  day.setUTCDate(day.getUTCDate() - fromMonday);
  return day.toISOString().slice(0, 10);
}

/** The additions by week, newest week first. */
export function byWeek(
  all: Addition[],
): Array<{ week: string; items: Addition[] }> {
  const weeks = new Map<string, Addition[]>();
  for (const a of [...all].sort(byNewest)) {
    const week = weekOf(a.addedAt);
    weeks.set(week, [...(weeks.get(week) ?? []), a]);
  }
  return [...weeks].map(([week, items]) => ({ week, items }));
}

/**
 * Weeks a /whats-new page shows (the owner, 2026-11-11: the last 4 weeks,
 * then "Earlier weeks"). Every week of the list once drew on one page:
 * 10,796 elements live, about 2 s of blocking scripts on a phone.
 */
export const WEEKS_PER_PAGE = 4;

/**
 * Pages past the last one answered as coming, empty, rather than "not
 * found": a page made once as "not found" kept that title and lost its
 * canonical when it came to exist (seen on a local build, 2026-11-25; the
 * robot pages' trap of 2026-11-11). A new page comes every 4 weeks.
 */
export const PAGES_AHEAD = 2;

/**
 * One page of weeks, newest first: page 1 is /whats-new, page n
 * /whats-new/earlier/n. The next PAGES_AHEAD pages past the last one are
 * empty and `ahead`. Null beyond them (or for a page that is not a whole
 * number from 1), which answers "not found".
 */
export function weeksPage<T>(
  weeks: T[],
  page: number,
): { weeks: T[]; page: number; pages: number; ahead?: true } | null {
  const pages = Math.max(1, Math.ceil(weeks.length / WEEKS_PER_PAGE));
  if (!Number.isInteger(page) || page < 1 || page > pages + PAGES_AHEAD) {
    return null;
  }
  if (page > pages) return { weeks: [], page, pages, ahead: true };
  const start = (page - 1) * WEEKS_PER_PAGE;
  return { weeks: weeks.slice(start, start + WEEKS_PER_PAGE), page, pages };
}

/** The address of a page of weeks. */
export const weeksHref = (page: number) =>
  page <= 1 ? "/whats-new" : `/whats-new/earlier/${page}`;

/** X counts every link as 23 characters. */
const X_LINK = 23;
const X_LIMIT = 280;

/**
 * A draft X post for a new robot, from its facts only (no @ mention: a
 * GitHub name is not an X account). The owner posts it by hand, or not.
 */
export function xDraft(robot: RobotSummary, url: string): string {
  const what = CATEGORY_LABELS[robot.category].toLowerCase();
  const licence = robot.noLicense
    ? "No license yet: check before reusing it."
    : robot.commercialUse === "NO"
      ? "Free files under a non-commercial license."
      : robot.openSource
        ? "Open source, free files."
        : "Free files: check the license.";
  const head = `New on Robotheca: ${robot.name}, ${/^[aeiou]/i.test(what) ? "an" : "a"} ${what}.`;
  const summary = robot.summary?.trim() ?? "";
  const room = X_LIMIT - X_LINK - head.length - licence.length - 3;
  const middle =
    summary.length === 0 || room < 30
      ? ""
      : summary.length <= room
        ? `\n${summary}`
        : `\n${summary.slice(0, room - 1).replace(/\s+\S*$/, "")}…`;
  return `${head}${middle}\n${licence}\n${url}`;
}

/** The length X counts for a draft (each link as 23 characters). */
export function xLength(text: string): number {
  return text.replace(/https?:\/\/\S+/g, "x".repeat(X_LINK)).length;
}
