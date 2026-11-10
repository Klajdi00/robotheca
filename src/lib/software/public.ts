import { cache } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import type {
  CommercialUse,
  Prisma,
  SoftwareCategory,
  SoftwareDifficulty,
  SoftwareKind,
  SoftwareLinkRelation,
  SoftwareLinkSource,
  SoftwarePlatform,
  SoftwareRole,
  SoftwareType,
} from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { freshCache } from "@/lib/data/fresh-cache";
import { testMode } from "@/lib/test-mode";
import { classifyLicense, parseSpdx, type SpdxNode } from "@/lib/licenses";
import {
  forbidsCommercialUse,
  sourceAvailableReading,
} from "@/lib/software/license-readings";
import { PAGE_SIZE } from "@/lib/robots/explore";
import { spdxUrl } from "@/lib/robots/links";
import { originName } from "@/lib/robots/origin";
import { listedRobots } from "@/lib/robots/visibility";
import { matchesWords, queryWords } from "@/lib/search/words";
import {
  LABEL_NAMES,
  type MaintenanceStatus,
  maintenanceStatus,
  openConflicts,
  softwareCommercialUse,
  type SoftwareLabel,
  softwareLabels,
} from "./facts";
import { readStoredHub } from "./hub";
import { readmeAllowed, readStoredReadme } from "./readme";
import { readUseIt, shownUseIt } from "./use-it";
import { CATEGORY_NAMES, DIFFICULTY_NAMES, PLATFORM_NAMES } from "./names";
import { starGains } from "@/lib/robots/repo-stats";
import { recentSoftwareSnapshots } from "./stats";
import { publicSoftware } from "./visibility";

// The software catalogue's public side (Phase 10, step 8; docs/
// SOFTWARE_PLAN.md "Pages", "Labels", "Software and robots"; docs/
// AI_ASSISTANT.md §3.3–§3.7): /software, /ai-models and /software/[slug].
// Published entries only, never drafts; robots only when public
// (publicRobots()). The pure helpers below turn stored facts into what the
// pages say, each sentence from the data: labels with their reasons, where
// each license was read, how each robot link was found. Nothing is guessed.

// ---------------------------------------------------------------------------
// Which entries the public sees (visibility.ts).

export { publicSoftware };

/** The two tabs' addresses (the owner, 2026-10-16). */
export const KIND_PATHS: Record<SoftwareKind, string> = {
  SOFTWARE: "/software",
  AI_MODEL: "/ai-models",
};

export const KIND_TITLES: Record<SoftwareKind, string> = {
  SOFTWARE: "Software",
  AI_MODEL: "AI models",
};

/** The tab's name inside a sentence ("Show AI models"). */
export const KIND_IN_SENTENCE: Record<SoftwareKind, string> = {
  SOFTWARE: "software",
  AI_MODEL: "AI models",
};

/** Every entry's page, software or AI model. */
export const entryHref = (slug: string) =>
  `/software/${encodeURIComponent(slug)}`;

// ---------------------------------------------------------------------------
// Words and small readings shared by the cards and the entry pages.

export const USE_NAMES: Record<CommercialUse, string> = {
  YES: "Yes",
  NO: "No",
  UNKNOWN: "Unknown",
};

export const STATUS_NAMES: Record<MaintenanceStatus, string> = {
  active: "Active",
  maintained: "Maintained",
  stale: "Stale",
  archived: "Archived",
  discontinued: "Discontinued",
};

/** What each status means, by the plan's rule. */
export const STATUS_RULES: Record<MaintenanceStatus, string> = {
  active: "a commit in the last 90 days",
  maintained: "a commit in the last 12 months",
  stale: "no commit in 12 months",
  archived: "the repository is archived (read-only)",
  discontinued: "its makers have ended it",
};

const timestamp = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Europe/Paris",
});
const calendarDay = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "UTC",
});

/** "16 Oct 2026": a moment (Paris time), or a YYYY-MM-DD day as written. */
export function formatDate(value: Date | string): string {
  if (typeof value === "string") {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return calendarDay.format(new Date(`${value}T00:00:00Z`));
    }
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : timestamp.format(date);
  }
  return timestamp.format(value);
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() !== "" ? value.trim() : null;

/** An https address, or null (stored links are shown only when safe). */
export function httpsUrl(value: unknown): string | null {
  const url = text(value);
  if (!url) return null;
  try {
    return new URL(url).protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

/** "github.com/unitreerobotics": an address shortened for reading. */
export function shortUrl(url: string): string {
  try {
    const u = new URL(url);
    const label = `${u.host.replace(/^www\./, "")}${u.pathname.replace(/\/$/, "")}`;
    return label.length > 60 ? `${label.slice(0, 59)}…` : label;
  } catch {
    return url;
  }
}

const COMMIT = /^[0-9a-f]{7,40}$/i;

const encodePath = (path: string) =>
  path
    .replace(/^\.\//, "")
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/");

/** A safe repository path: no "..", no address, no spaces at the ends. */
const safePath = (path: string) =>
  path !== "" && !path.split("/").includes("..") && !/^[a-z]+:/i.test(path);

const BLOB: Partial<Record<SoftwarePlatform, string>> = {
  GITHUB: "blob",
  GITEE: "blob",
  GITLAB: "-/blob",
};
const TREE: Partial<Record<SoftwarePlatform, string>> = {
  GITHUB: "tree",
  GITEE: "tree",
  GITLAB: "-/tree",
};

/** A file of the repository at a commit; null when it cannot be linked. */
export function fileHref(
  repo: { sourceUrl: string; platform: SoftwarePlatform },
  commit: string,
  path: string,
): string | null {
  const blob = BLOB[repo.platform];
  if (!blob || !httpsUrl(repo.sourceUrl) || !COMMIT.test(commit)) return null;
  if (!safePath(path)) return null;
  return `${repo.sourceUrl.replace(/\/$/, "")}/${blob}/${commit}/${encodePath(path)}`;
}

/** The repository browsed at a commit; null when it cannot be linked. */
export function commitHref(
  repo: { sourceUrl: string; platform: SoftwarePlatform },
  commit: string,
): string | null {
  const tree = TREE[repo.platform];
  if (!tree || !httpsUrl(repo.sourceUrl) || !COMMIT.test(commit)) return null;
  return `${repo.sourceUrl.replace(/\/$/, "")}/${tree}/${commit}`;
}

/** One piece of a license expression as shown: a license, or the words between. */
export interface LicensePart {
  text: string;
  /** A license (not an operator, a bracket or a space). */
  license: boolean;
  /** The SPDX page of a listed license. */
  href: string | null;
  /** A license of its own (LicenseRef-…), shown by its name. */
  custom: boolean;
}

const OPERATOR = /^(AND|OR|WITH)$/i;

/**
 * A license expression in pieces: "EPL-2.0 OR Apache-2.0" gives two linked
 * licenses around " OR "; "LicenseRef-Gemma-Terms-of-Use" reads "Gemma
 * Terms of Use".
 */
export function licenseParts(expression: string): LicensePart[] {
  const parts: LicensePart[] = [];
  const between = (s: string) => {
    const last = parts.at(-1);
    if (last && !last.license) last.text += s;
    else parts.push({ text: s, license: false, href: null, custom: false });
  };
  for (const token of expression.trim().split(/(\s+|\(|\))/)) {
    if (token === "") continue;
    if (/^\s+$/.test(token)) between(" ");
    else if (token === "(" || token === ")") between(token);
    else if (OPERATOR.test(token)) between(token.toUpperCase());
    else {
      const ref = /^(?:DocumentRef-[^:]+:)?LicenseRef-(.+)$/.exec(token);
      parts.push(
        ref
          ? {
              text: ref[1].replace(/[-_]+/g, " ").trim(),
              license: true,
              href: null,
              custom: true,
            }
          : { text: token, license: true, href: spdxUrl(token), custom: false },
      );
    }
  }
  return parts;
}

/** A license as one line of text (cards, labels, metadata). */
export function licenseText(
  expression: string | null,
  perPackage = false,
): string {
  if (expression === null) return "Not read yet";
  if (expression.toUpperCase() === "NONE") {
    return perPackage ? "Licensed per package" : "No license";
  }
  return licenseParts(expression)
    .map((p) => p.text)
    .join("");
}

type CopyleftKind = "gpl" | "agpl" | null;
const RANK: Record<"none" | "gpl" | "agpl", number> = {
  none: 0,
  gpl: 1,
  agpl: 2,
};

function copyleftRank(node: SpdxNode): number {
  if (node.type === "license") {
    const id = node.id ?? node.written;
    if (/^AGPL-/i.test(id)) return RANK.agpl;
    if (/^L?GPL-/i.test(id)) return RANK.gpl;
    return RANK.none;
  }
  const ranks = node.children.map(copyleftRank);
  // AND: every license applies (the strongest wins); OR: anyone may choose
  // the lightest.
  return node.type === "and" ? Math.max(...ranks) : Math.min(...ranks);
}

/** GPL, LGPL or AGPL that cannot be avoided by choosing another license. */
export function copyleftOf(expression: string | null): CopyleftKind {
  if (!expression || expression.toUpperCase() === "NONE") return null;
  const tree = parseSpdx(expression);
  if (!tree) return null;
  const rank = copyleftRank(tree);
  return rank === RANK.agpl ? "agpl" : rank === RANK.gpl ? "gpl" : null;
}

/** The copyleft note shown under the licenses (docs/SOFTWARE_PLAN.md). */
export function copyleftNote(expression: string | null): string | null {
  const kind = copyleftOf(expression);
  if (kind === "agpl") {
    return "Modified source must be published, also when it runs as a service.";
  }
  if (kind === "gpl") return "Modified source must be published.";
  return null;
}

/** A closed part as stored ([{ name, note }]). */
export interface ClosedPart {
  name: string;
  note: string;
}

export function readClosedParts(value: unknown): ClosedPart[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((part) => {
    if (!isObject(part)) return [];
    const name = text(part.name);
    if (!name) return [];
    return [{ name, note: text(part.note) ?? "" }];
  });
}

/** Whether a person checked that each package carries its own license. */
export function isPerPackage(review: unknown): boolean {
  return isObject(review) && review.perPackage === true;
}

// ---------------------------------------------------------------------------
// The filters of /software and /ai-models, from the address (a plain GET
// form: works without JavaScript).

export const SOFTWARE_SORTS = {
  updated: "Recently updated",
  name: "Name",
} as const;
export type SoftwareSort = keyof typeof SOFTWARE_SORTS;
export const DEFAULT_SOFTWARE_SORT: SoftwareSort = "updated";

/** The note under the count, for each sort. */
export const SORT_NOTES: Record<SoftwareSort, string> = {
  updated: "newest commit first",
  name: "by name",
};

export interface SoftwareQuery {
  q: string;
  categories: SoftwareCategory[];
  difficulties: SoftwareDifficulty[];
  /** Commercial use allowed (YES). */
  commercial: boolean;
  /** Active or maintained (a commit in the last 12 months). */
  maintained: boolean;
  sort: SoftwareSort;
  /** The page shown, PAGE_SIZE entries each. */
  page: number;
}

type Params = Record<string, string | string[] | undefined>;

const MAX_PAGES = 100;

const list = (value: string | string[] | undefined) =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];
const first = (value: string | string[] | undefined) => list(value)[0] ?? "";
const unique = <T>(values: T[]) => [...new Set(values)];

/** An enum value as written in an address: SIMULATORS → simulators. */
export const valueSlug = (value: string) =>
  value.toLowerCase().replace(/_/g, "-");

function bySlug<T extends string>(values: T[]): Map<string, T> {
  return new Map(values.map((v) => [valueSlug(v), v]));
}

const CATEGORY_SLUGS = bySlug(
  Object.keys(CATEGORY_NAMES) as SoftwareCategory[],
);
const DIFFICULTY_SLUGS = bySlug(
  Object.keys(DIFFICULTY_NAMES) as SoftwareDifficulty[],
);

const fromSlugs = <T extends string>(
  values: string[],
  known: Map<string, T>,
): T[] =>
  unique(
    values.flatMap((v) => {
      const found = known.get(valueSlug(v.trim()));
      return found ? [found] : [];
    }),
  );

export function parseSoftwareQuery(params: Params): SoftwareQuery {
  const sort = first(params.sort);
  return {
    q: first(params.q).trim().slice(0, 100),
    categories: fromSlugs(list(params.category), CATEGORY_SLUGS),
    difficulties: fromSlugs(list(params.difficulty), DIFFICULTY_SLUGS),
    commercial: first(params.commercial) === "1",
    maintained: first(params.maintained) === "1",
    sort:
      sort in SOFTWARE_SORTS ? (sort as SoftwareSort) : DEFAULT_SOFTWARE_SORT,
    page: Math.min(
      MAX_PAGES,
      Math.max(1, Math.floor(Number(first(params.page))) || 1),
    ),
  };
}

export const NO_SOFTWARE_FILTERS: SoftwareQuery = parseSoftwareQuery({});

/** The filters as address parameters, in the form's order. */
function filterParams(query: SoftwareQuery): URLSearchParams {
  const p = new URLSearchParams();
  if (query.q) p.set("q", query.q);
  for (const c of query.categories) p.append("category", valueSlug(c));
  for (const d of query.difficulties) p.append("difficulty", valueSlug(d));
  if (query.commercial) p.set("commercial", "1");
  if (query.maintained) p.set("maintained", "1");
  return p;
}

/** The address of a tab with these filters (defaults left out). */
export function softwareHref(kind: SoftwareKind, query: SoftwareQuery): string {
  const p = filterParams(query);
  if (query.sort !== DEFAULT_SOFTWARE_SORT) p.set("sort", query.sort);
  if (query.page > 1) p.set("page", String(query.page));
  const search = p.toString();
  return search ? `${KIND_PATHS[kind]}?${search}` : KIND_PATHS[kind];
}

/** Whether any filter or search is on (sort and page aside). */
export function isSoftwareFiltered(query: SoftwareQuery): boolean {
  return filterParams(query).toString() !== "";
}

export interface ActiveSoftwareFilter {
  label: string;
  /** The same tab without this filter (back to the first page). */
  href: string;
}

/** The filters in use, each with the address that removes it. */
export function activeSoftwareFilters(
  kind: SoftwareKind,
  query: SoftwareQuery,
): ActiveSoftwareFilter[] {
  const base = { ...query, page: 1 };
  const out: ActiveSoftwareFilter[] = [];
  const add = (label: string, without: Partial<SoftwareQuery>) =>
    out.push({ label, href: softwareHref(kind, { ...base, ...without }) });
  if (query.q) add(`“${query.q}”`, { q: "" });
  for (const c of query.categories) {
    add(CATEGORY_NAMES[c], {
      categories: query.categories.filter((x) => x !== c),
    });
  }
  for (const d of query.difficulties) {
    add(DIFFICULTY_NAMES[d], {
      difficulties: query.difficulties.filter((x) => x !== d),
    });
  }
  if (query.commercial) add("Allows commercial use", { commercial: false });
  if (query.maintained) add("Maintained", { maintained: false });
  return out;
}

const DESCRIPTIONS: Record<SoftwareKind, string> = {
  SOFTWARE:
    "Open software that robots run on: middleware, simulators, navigation, firmware tools and more. Each entry shows its license read from the license file, whether it is maintained, and the robots on Robotheca that use it.",
  AI_MODEL:
    "Open AI models for robots, with the license of their code and of their weights, whether commercial use is allowed, and the robots on Robotheca that can run them.",
};

/** A tab's page metadata: filtered pages and empty pages are not indexed. */
export function softwareListMetadata(
  kind: SoftwareKind,
  query: SoftwareQuery,
  total: number,
): Metadata {
  const path = KIND_PATHS[kind];
  const title = KIND_TITLES[kind];
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const indexed =
    !isSoftwareFiltered(query) &&
    query.sort === DEFAULT_SOFTWARE_SORT &&
    query.page <= pages;
  return {
    title: query.page > 1 ? `${title}, page ${query.page}` : title,
    description: DESCRIPTIONS[kind],
    alternates: {
      canonical:
        indexed && query.page > 1 ? `${path}?page=${query.page}` : path,
    },
    ...(!indexed && { robots: { index: false, follow: true } }),
  };
}

// ---------------------------------------------------------------------------
// The list: every published entry, summarised for the cards.

export interface SoftwareSummary {
  slug: string;
  name: string;
  originalName: string | null;
  /** Robotheca's summary; null until written and reviewed. */
  summary: string | null;
  kind: SoftwareKind;
  category: SoftwareCategory;
  type: SoftwareType;
  role: SoftwareRole | null;
  difficulty: SoftwareDifficulty | null;
  organisation: string | null;
  codeLicense: string | null;
  weightsLicense: string | null;
  assetsLicense: string | null;
  perPackage: boolean;
  /** Effective commercial use; null while the licenses are not read. */
  commercialUse: CommercialUse | null;
  labels: SoftwareLabel[];
  status: MaintenanceStatus | null;
  lastCommitAt: Date | null;
  /** When it was published on Robotheca ("New this week"). */
  publishedAt?: Date | null;
  /** When its repository was created on GitHub ("Just open-sourced"). */
  repoCreatedAt?: Date | null;
  /** Stars gained on GitHub over about a week ("Trending"), never shown. */
  starsThisWeek?: number | null;
}

const SUMMARY_SELECT = {
  id: true,
  publishedAt: true,
  repoCreatedAt: true,
  slug: true,
  name: true,
  originalName: true,
  summary: true,
  kind: true,
  category: true,
  type: true,
  role: true,
  difficulty: true,
  organisation: true,
  codeLicense: true,
  weightsLicense: true,
  assetsLicense: true,
  closedParts: true,
  licenseSources: true,
  review: true,
  commercialUse: true,
  commercialUseOverride: true,
  archived: true,
  discontinued: true,
  lastCommitAt: true,
  movedTo: true,
  // The custom licences a person read there (license-readings.ts).
  sourceUrl: true,
} satisfies Prisma.SoftwareSelect;

type SummaryRow = Prisma.SoftwareGetPayload<{ select: typeof SUMMARY_SELECT }>;

/** Effective commercial use: as stored, or by the rule when not stored. */
const effectiveUse = (
  row: Parameters<typeof softwareCommercialUse>[0] & {
    commercialUse: CommercialUse | null;
  },
) => row.commercialUse ?? softwareCommercialUse(row);

export function toSummary(row: SummaryRow, now: Date): SoftwareSummary {
  return {
    slug: row.slug,
    name: row.name,
    originalName: row.originalName,
    summary: text(row.summary),
    kind: row.kind,
    category: row.category,
    type: row.type,
    role: row.role,
    difficulty: row.difficulty,
    organisation: row.organisation,
    codeLicense: row.codeLicense,
    weightsLicense: row.weightsLicense,
    assetsLicense: row.assetsLicense,
    perPackage: isPerPackage(row.review),
    commercialUse: effectiveUse(row),
    labels: softwareLabels(row, now),
    status: maintenanceStatus(row, now),
    lastCommitAt: row.lastCommitAt,
    publishedAt: row.publishedAt,
    repoCreatedAt: row.repoCreatedAt,
  };
}

/** Every published entry, both kinds; once per request. */
export const getPublishedSoftware = cache(
  async (): Promise<SoftwareSummary[]> => {
    await connection();
    return testMode() ? loadPublishedSoftware() : publishedSoftware.get();
  },
);

/**
 * The same, for a page kept as a ready copy (the home page, the redesign's
 * step 3): connection() there would make the page fail when it is made on
 * its first visit (DYNAMIC_SERVER_USAGE).
 */
export const getPublishedSoftwareForCopy = cache(
  async (): Promise<SoftwareSummary[]> =>
    testMode() ? loadPublishedSoftware() : publishedSoftware.get(),
);

async function loadPublishedSoftware(): Promise<SoftwareSummary[]> {
  const now = new Date();
  const [rows, snapshots] = await Promise.all([
    db.software.findMany({
      where: publicSoftware(),
      select: SUMMARY_SELECT,
      orderBy: { name: "asc" },
    }),
    recentSoftwareSnapshots(db, now),
  ]);
  const gains = starGains(snapshots, now);
  return rows.map((row) => ({
    ...toSummary(row, now),
    starsThisWeek: gains.get(row.id) ?? null,
  }));
}

// Kept between requests, as the robot list is (the owner's capacity fix,
// 2026-10-28: about 800 entries and 11,000 star counts were read on every
// view of the home page, Explore and search): read again when an entry is
// published, removed or saved, when the day changes (the stars of the week,
// maintenance labels), and at least every minute. Not in test mode:
// browser tests change rows with SQL.
const publishedSoftware = freshCache({
  version: async () => {
    const all = await db.software.aggregate({
      where: publicSoftware(),
      _count: { _all: true },
      _max: { updatedAt: true },
    });
    return [
      all._count._all,
      all._max.updatedAt?.toISOString() ?? "",
      new Date().toISOString().slice(0, 10),
    ].join("|");
  },
  load: loadPublishedSoftware,
  maxAgeMs: 60_000,
});

export function matchesSoftware(
  entry: SoftwareSummary,
  query: SoftwareQuery,
): boolean {
  // Every word, in any order, with the words for the same thing and model
  // names without dashes (src/lib/search/words.ts, 2026-10-21).
  const words = queryWords(query.q);
  if (words.length > 0) {
    const text = [
      entry.name,
      entry.originalName,
      entry.organisation,
      entry.summary,
    ]
      .filter(Boolean)
      .join(" \n ");
    if (!matchesWords(text, words)) return false;
  }
  if (
    query.categories.length > 0 &&
    !query.categories.includes(entry.category)
  ) {
    return false;
  }
  if (
    query.difficulties.length > 0 &&
    (!entry.difficulty || !query.difficulties.includes(entry.difficulty))
  ) {
    return false;
  }
  if (query.commercial && entry.commercialUse !== "YES") return false;
  if (
    query.maintained &&
    entry.status !== "active" &&
    entry.status !== "maintained"
  ) {
    return false;
  }
  return true;
}

const byName = (a: SoftwareSummary, b: SoftwareSummary) =>
  a.name.localeCompare(b.name, "en", { sensitivity: "base" }) ||
  a.slug.localeCompare(b.slug);

/** Newest commit first; entries not checked yet at the end, by name. */
const byUpdated = (a: SoftwareSummary, b: SoftwareSummary) =>
  (b.lastCommitAt?.getTime() ?? -Infinity) -
    (a.lastCommitAt?.getTime() ?? -Infinity) || byName(a, b);

/** One tab's entries matching the filters, in the chosen order. */
export function filterSoftware(
  entries: SoftwareSummary[],
  kind: SoftwareKind,
  query: SoftwareQuery,
): SoftwareSummary[] {
  return entries
    .filter((e) => e.kind === kind && matchesSoftware(e, query))
    .sort(query.sort === "name" ? byName : byUpdated);
}

// ---------------------------------------------------------------------------
// Labels with their reasons, one line each, from the data.

export interface LabelReason {
  label: SoftwareLabel;
  name: string;
  reason: string;
}

/** The successor or new home of a moved entry, as the page links it. */
export type Successor =
  | { kind: "entry"; slug: string; name: string }
  | { kind: "url"; url: string }
  /** A slug of an entry not published yet. */
  | { kind: "unlisted" };

export interface Discontinued {
  note: string;
  source: string | null;
  /** YYYY-MM-DD, as the editor wrote it. */
  date: string | null;
}

export function readDiscontinued(value: unknown): Discontinued | null {
  if (!value) return null;
  if (!isObject(value)) return { note: "", source: null, date: null };
  return {
    note: text(value.note) ?? "",
    source: httpsUrl(value.source),
    date: text(value.date),
  };
}

const isNo = (license: string | null) =>
  Boolean(license) && classifyLicense(license).commercialUse === "NO";

const joinWords = (items: string[]) =>
  items.length <= 1
    ? (items[0] ?? "")
    : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

export interface LabelEntry {
  codeLicense: string | null;
  weightsLicense: string | null;
  assetsLicense: string | null;
  closedParts: unknown;
  commercialUseOverride: CommercialUse | null;
  licenseSources: unknown;
  review: unknown;
  archived: boolean;
  discontinued: unknown;
  lastCommitAt: Date | null;
  movedTo: string | null;
  platform: SoftwarePlatform;
  /** For the custom licences a person read there (license-readings.ts). */
  sourceUrl?: string | null;
}

/** Each label the entry carries, with why, in the data's own terms. */
export function labelReasons(
  entry: LabelEntry,
  now: Date,
  successor: Successor | null,
): LabelReason[] {
  return softwareLabels(entry, now).map((label) => ({
    label,
    name: LABEL_NAMES[label],
    reason: labelReason(label, entry, successor),
  }));
}

function labelReason(
  label: SoftwareLabel,
  entry: LabelEntry,
  successor: Successor | null,
): string {
  switch (label) {
    case "no_license":
      return "No license file at the repository's root: the source is available, but all rights are reserved.";
    case "licensed_per_package":
      return "No license at the repository's root: each of its packages carries its own license.";
    case "non_commercial": {
      const parts = [
        forbidsCommercialUse(entry.codeLicense, entry.sourceUrl) &&
          `the code license (${licenseText(entry.codeLicense)})`,
        isNo(entry.assetsLicense) &&
          `the assets license (${licenseText(entry.assetsLicense)})`,
      ].filter((p): p is string => Boolean(p));
      const sentence = `${joinWords(parts)} ${parts.length > 1 ? "do" : "does"} not allow commercial use.`;
      return sentence.charAt(0).toUpperCase() + sentence.slice(1);
    }
    case "source_available":
      return `Source available, not open source in the usual sense: ${licenseText(entry.codeLicense)}, ${sourceAvailableReading(entry.codeLicense, entry.sourceUrl)?.limit ?? "use limited by its terms"}.`;
    case "non_commercial_weights":
      return isNo(entry.weightsLicense)
        ? `The weights license (${licenseText(entry.weightsLicense)}) does not allow commercial use.`
        : `The weights come under their maker's own terms (${licenseText(entry.weightsLicense)}), which do not allow commercial use as read by a person at Robotheca.`;
    case "custom_weights_terms":
      return `The weights come under their maker's own terms (${licenseText(entry.weightsLicense)}), not a standard license: read their conditions before any use.`;
    case "closed_core": {
      const names = readClosedParts(entry.closedParts).map((p) => p.name);
      return `It needs closed parts: ${joinWords(names)}.`;
    }
    case "conflicting_licenses": {
      const names = openConflicts(entry);
      return `The README names ${joinWords(names)}, which the license files do not.`;
    }
    case "archived":
      return `The repository is archived on ${PLATFORM_NAMES[entry.platform]}: read-only, no more changes.`;
    case "discontinued": {
      const d = readDiscontinued(entry.discontinued);
      const when = d?.date ? `Ended on ${formatDate(d.date)}` : "Ended";
      return d?.note ? `${when}: ${d.note}` : `${when} by its makers.`;
    }
    case "stale":
      return entry.lastCommitAt
        ? `No commit in 12 months: the newest is from ${formatDate(entry.lastCommitAt)}.`
        : "No commit in 12 months.";
    case "moved":
      if (successor?.kind === "entry") return `Moved to ${successor.name}.`;
      if (successor?.kind === "url")
        return `Moved to ${shortUrl(successor.url)}.`;
      return "Moved to a new home, not on Robotheca yet.";
  }
}

// ---------------------------------------------------------------------------
// Where each license was read, and commercial use.

/** The code license's source, as licenseSources and the review record it. */
export interface CodeLicenseSource {
  /** The root license files read, each linked at the commit when possible. */
  files: Array<{ path: string; href: string | null; license: string | null }>;
  commit: string | null;
  commitHref: string | null;
  readAt: string | null;
  /** The files held several licenses or an unknown text: a person settled it. */
  problem: "several_licenses" | "not_recognised" | null;
  /** When a person reviewed the entry (review.at). */
  reviewedAt: string | null;
  /** Gitee and AtomGit: "checked by hand on <date>". */
  checkedByHandAt: Date | null;
  /** The README's licenses the files do not name, still open. */
  conflicts: string[];
  readme: { path: string; href: string | null } | null;
}

export function codeLicenseSource(entry: {
  sourceUrl: string;
  platform: SoftwarePlatform;
  licenseSources: unknown;
  review: unknown;
  checkedByHandAt: Date | null;
}): CodeLicenseSource {
  const sources = isObject(entry.licenseSources) ? entry.licenseSources : {};
  const commit = text(sources.commit);
  const validCommit = commit && COMMIT.test(commit) ? commit : null;
  const files = (Array.isArray(sources.files) ? sources.files : []).flatMap(
    (f: unknown) => {
      if (!isObject(f)) return [];
      const path = text(f.path);
      if (!path) return [];
      return [
        {
          path,
          href: validCommit ? fileHref(entry, validCommit, path) : null,
          license: text(f.id),
        },
      ];
    },
  );
  const problem =
    sources.problem === "several_licenses" ||
    sources.problem === "not_recognised"
      ? sources.problem
      : null;
  const readmeRaw = isObject(sources.readme) ? text(sources.readme.path) : null;
  const review = isObject(entry.review) ? entry.review : null;
  return {
    files,
    commit: validCommit,
    commitHref: validCommit ? commitHref(entry, validCommit) : null,
    readAt: text(sources.readAt),
    problem,
    reviewedAt: review ? text(review.at) : null,
    checkedByHandAt: entry.checkedByHandAt,
    conflicts: openConflicts(entry),
    readme: readmeRaw
      ? {
          path: readmeRaw,
          href: validCommit ? fileHref(entry, validCommit, readmeRaw) : null,
        }
      : null,
  };
}

/**
 * Why commercial use is not "yes", when no editor's note says it; from the
 * licenses and closed parts (ARCHITECTURE §6). Null when it is yes or not
 * read yet.
 */
export function commercialUseReason(entry: {
  codeLicense: string | null;
  weightsLicense: string | null;
  assetsLicense: string | null;
  closedParts: unknown;
  review: unknown;
  commercialUse: CommercialUse | null;
}): string | null {
  if (entry.commercialUse === null || entry.commercialUse === "YES")
    return null;
  if (entry.codeLicense?.toUpperCase() === "NONE") {
    return isPerPackage(entry.review)
      ? "Each package has its own license: read the license of each package you use."
      : "No license: all rights are reserved by its authors.";
  }
  const no = [
    isNo(entry.codeLicense) && "code",
    isNo(entry.weightsLicense) && "weights",
    isNo(entry.assetsLicense) && "assets",
  ].filter((p): p is string => Boolean(p));
  if (no.length > 0) {
    return `The ${joinWords(no)} ${no.length > 1 ? "licenses do" : "license does"} not allow commercial use.`;
  }
  if (readClosedParts(entry.closedParts).length > 0) {
    return "It needs closed parts under their own terms: read them before any commercial use.";
  }
  return "A license Robotheca cannot classify by itself: read it before any commercial use.";
}

// ---------------------------------------------------------------------------
// What it does: Robotheca's words from the README (Software.about).

export interface SoftwareAbout {
  /** What it does, one point each. */
  points: string[];
  /** The hardware it needs, as the project states it. */
  hardware: string | null;
  /** The project's own getting-started page. */
  howToStart: { url: string; label: string } | null;
  /** The README it was written from, and the commit. */
  from: { path: string; commit: string } | null;
}

/** The stored `about`, checked field by field; null when nothing to show. */
export function readAbout(value: unknown): SoftwareAbout | null {
  if (!isObject(value)) return null;
  const points = (Array.isArray(value.points) ? value.points : [])
    .map(text)
    .filter((p): p is string => p !== null)
    .slice(0, 12);
  const hardware = text(value.hardware);
  let howToStart: SoftwareAbout["howToStart"] = null;
  if (isObject(value.howToStart)) {
    const url = httpsUrl(value.howToStart.url);
    const label = text(value.howToStart.label);
    if (url) howToStart = { url, label: label ?? shortUrl(url) };
  }
  let from: SoftwareAbout["from"] = null;
  if (isObject(value.from)) {
    const path = text(value.from.path);
    const commit = text(value.from.commit);
    if (path && commit && COMMIT.test(commit) && safePath(path)) {
      from = { path, commit };
    }
  }
  if (points.length === 0 && !hardware && !howToStart) return null;
  return { points, hardware, howToStart, from };
}

// ---------------------------------------------------------------------------
// Robots on Robotheca linked to an entry.

export interface RobotLink {
  slug: string;
  name: string;
  relation: SoftwareLinkRelation;
  /** "Stated by the creator in robot.yaml", "Found by Robotheca in …"… */
  how: string;
  /** FOUND: the file at the robot's pinned commit. */
  evidence: { path: string; href: string | null } | null;
  /** CAN_RUN: why, in the editor's words. */
  reason: string | null;
}

/** How a link was found, in the words of docs/SOFTWARE_PLAN.md. */
export function linkHow(
  source: SoftwareLinkSource,
  path: string | null,
): string {
  if (source === "CREATOR") return "Stated by the creator in robot.yaml";
  if (source === "FOUND") {
    return path
      ? `Found by Robotheca in ${path}`
      : "Found by Robotheca in the robot's files";
  }
  return "Linked by Robotheca";
}

const GITHUB_REPO = /^https:\/\/github\.com\/[^/]+\/[^/]+$/;

export function toRobotLink(link: {
  relation: SoftwareLinkRelation;
  source: SoftwareLinkSource;
  reason: string | null;
  evidence: unknown;
  robot: { slug: string; name: string; sourceRepo: string };
}): RobotLink {
  const ev = isObject(link.evidence) ? link.evidence : null;
  const path = ev ? text(ev.path) : null;
  const sha = ev ? text(ev.commitSha) : null;
  const line =
    ev &&
    typeof ev.line === "number" &&
    Number.isInteger(ev.line) &&
    ev.line > 0
      ? ev.line
      : null;
  const href =
    path &&
    sha &&
    COMMIT.test(sha) &&
    safePath(path) &&
    GITHUB_REPO.test(link.robot.sourceRepo)
      ? `${link.robot.sourceRepo}/blob/${sha}/${encodePath(path)}${line ? `#L${line}` : ""}`
      : null;
  const shownPath = link.source === "FOUND" ? path : null;
  return {
    slug: link.robot.slug,
    name: link.robot.name,
    relation: link.relation,
    how: linkHow(link.source, shownPath),
    evidence: shownPath ? { path: shownPath, href } : null,
    reason: text(link.reason),
  };
}

// ---------------------------------------------------------------------------
// One entry's page.

/** The columns a public page may show: never survey, checkError, aliases. */
const PAGE_SELECT = {
  slug: true,
  // The side column's stars, with their day (item 21).
  stars: true,
  starsAt: true,
  name: true,
  originalName: true,
  summary: true,
  about: true,
  kind: true,
  category: true,
  type: true,
  role: true,
  difficulty: true,
  organisation: true,
  country: true,
  countrySource: true,
  sourceUrl: true,
  platform: true,
  relatedRepos: true,
  sourceRef: true,
  codeLicense: true,
  weightsLicense: true,
  weightsSource: true,
  assetsLicense: true,
  closedParts: true,
  licenseSources: true,
  commercialUse: true,
  commercialUseOverride: true,
  commercialUseNote: true,
  lastCommitAt: true,
  defaultBranch: true,
  latestRelease: true,
  hubFigures: true,
  hubReadAt: true,
  useIt: true,
  readme: true,
  archived: true,
  discontinued: true,
  movedTo: true,
  checkedAt: true,
  checkedByHandAt: true,
  review: true,
  note: true,
  searchMeta: true,
  updatedAt: true,
} satisfies Prisma.SoftwareSelect;

export function readRelatedRepos(
  value: unknown,
): Array<{ url: string; note: string | null }> {
  if (!Array.isArray(value)) return [];
  return value.flatMap((repo) => {
    if (!isObject(repo)) return [];
    const url = httpsUrl(repo.url);
    return url ? [{ url, note: text(repo.note) }] : [];
  });
}

export function readRelease(
  value: unknown,
): { name: string; date: string | null } | null {
  if (!isObject(value)) return null;
  const name = text(value.name);
  return name ? { name, date: text(value.date) } : null;
}

/**
 * Cached per request: the page and its metadata share one query. No
 * connection(): the entry's page is a ready copy kept 5 minutes (its
 * `revalidate`, the owner's capacity fix 3, 2026-10-28).
 */
export const getSoftwarePage = cache(async (slug: string) => {
  const entry = await db.software.findFirst({
    where: publicSoftware({ slug }),
    select: {
      ...PAGE_SELECT,
      robotLinks: {
        // Only robots the public sees and that are listed (an unlisted
        // Thingiverse pilot page is not named here, visibility.ts).
        where: { robot: listedRobots() },
        select: {
          relation: true,
          source: true,
          reason: true,
          evidence: true,
          robot: { select: { slug: true, name: true, sourceRepo: true } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  if (!entry) return null;

  let successor: Successor | null = null;
  if (entry.movedTo) {
    const url = httpsUrl(entry.movedTo);
    if (url) {
      successor = { kind: "url", url };
    } else {
      const next = await db.software.findFirst({
        where: publicSoftware({ slug: entry.movedTo }),
        select: { slug: true, name: true },
      });
      successor = next
        ? { kind: "entry", slug: next.slug, name: next.name }
        : { kind: "unlisted" };
    }
  }

  const now = new Date();
  // The README's text goes once, as creatorReadme, never inside entry.
  const { robotLinks, review, readme: _readme, ...facts } = entry;
  const links = robotLinks.map(toRobotLink);
  const commercialUse = effectiveUse(entry);
  return {
    entry: facts,
    about: readAbout(entry.about),
    labels: labelReasons(entry, now, successor),
    status: maintenanceStatus(entry, now),
    successor,
    discontinued: readDiscontinued(entry.discontinued),
    release: readRelease(entry.latestRelease),
    /** Its figures on Hugging Face, with entry.hubReadAt (layouts step 3). */
    hub: readStoredHub(entry.hubFigures),
    /** The creator's own commands the owner approved, with their lines. */
    useIt: shownUseIt(readUseIt(entry.useIt)),
    /**
     * The creator's README, copied as written, only while the code's licence
     * allows copying and commercial use (step 5; src/lib/software/readme.ts).
     */
    creatorReadme: readmeAllowed(entry.codeLicense)
      ? readStoredReadme(entry.readme)
      : null,
    relatedRepos: readRelatedRepos(entry.relatedRepos),
    closedParts: readClosedParts(entry.closedParts),
    perPackage: isPerPackage(review),
    codeSource: codeLicenseSource(entry),
    commercialUse,
    /** The editor's note, or why it is not "yes" by the rules. */
    commercialNote:
      text(entry.commercialUseNote) ??
      commercialUseReason({ ...entry, commercialUse }),
    copyleft: copyleftNote(entry.codeLicense),
    weightsSource: httpsUrl(entry.weightsSource),
    country: entry.country
      ? {
          name: originName(entry.country),
          source: httpsUrl(entry.countrySource),
        }
      : null,
    uses: links.filter((l) => l.relation === "USES"),
    canRun: links.filter((l) => l.relation === "CAN_RUN"),
  };
});

export type SoftwarePageData = NonNullable<
  Awaited<ReturnType<typeof getSoftwarePage>>
>;

/**
 * For the sitemap: published entries a listed robot on Robotheca links to
 * (uses or can run), and when they last changed. The others carry noindex
 * (the owner's OK of 2026-11-09, the Search Console review a2) and come
 * back by themselves once a robot links to them.
 */
export async function getSoftwareSlugs() {
  await connection();
  return db.software.findMany({
    where: {
      ...publicSoftware(),
      robotLinks: { some: { robot: listedRobots() } },
    },
    select: { slug: true, kind: true, updatedAt: true },
    orderBy: { slug: "asc" },
  });
}
