import { classifyLicense, type CommercialUse } from "@/lib/licenses";
import { generateRobotYaml, type RobotYaml } from "@/lib/robot-yaml";
import { CATEGORIES, DIFFICULTIES } from "@/lib/robot-yaml/types";
import { slugify } from "@/lib/robots/from-yaml";
import { originFromPlatform } from "@/lib/robots/origin";

// Robots hosted outside GitHub (docs/HOSTED_ELSEWHERE.md, the owner,
// 2026-10-24): listings typed by hand from a research file, checked by the
// owner by eye on the original page. No script ever reads OSHWHub or
// MakerWorld; this file only checks what a person typed.

export const LISTING_PLATFORMS = ["oshwhub", "makerworld"] as const;
export type ListingPlatform = (typeof LISTING_PLATFORMS)[number];

/** The Robot.sourcePlatform value of each listing platform. */
export const PLATFORM_COLUMN = {
  oshwhub: "OSHWHUB",
  makerworld: "MAKERWORLD",
} as const;

/** As the sites write their own names. */
export const PLATFORM_NAMES = {
  GITHUB: "GitHub",
  OSHWHUB: "OSHWHub",
  MAKERWORLD: "MakerWorld",
} as const;

/** The kinds of build files a page offers, as the research file read them. */
export const OFFERS = {
  cad: "CAD files (STEP or source CAD)",
  printable_parts: "3D printable parts (STL)",
  /** "3D files" when the research does not say which kind. */
  "3d_files": "3D files",
  print_profile: "3D print profile",
  chassis: "Chassis files",
  pcb: "Circuit boards (PCB files)",
  schematic: "Schematics",
  bom: "Parts list",
  guide: "Assembly guide",
  firmware: "Firmware",
  code: "Code",
  app: "Phone app",
} as const;
export type Offer = keyof typeof OFFERS;

const MECHANICAL: Offer[] = [
  "cad",
  "printable_parts",
  "3d_files",
  "print_profile",
  "chassis",
];
/** Besides the mechanical files, at least one of these. */
const BUILD_INFO: Offer[] = ["pcb", "schematic", "bom", "guide"];

/** One robot of a listing file (docs/batches/<id>.json), as typed by hand. */
export interface ListingEntry {
  /** The research file's entry, e.g. "B3". */
  id: string;
  name: string;
  /** Wins over `name` for the card and the slug. */
  card_name?: string;
  platform: ListingPlatform;
  /** The original project page. */
  url: string;
  creator: { name: string; profile_url?: string };
  /** The license in the page's own words, unchanged. */
  license_as_stated: string;
  /**
   * Words the table does not know ("Public Domain"), listed on a person's
   * decision: a LicenseRef- id, commercial use unknown (the owner,
   * 2026-10-24, for WALL-E).
   */
  license_ref?: { id: string; decided_by: string };
  category: RobotYaml["category"];
  difficulty: RobotYaml["difficulty"];
  summary: string;
  /** The research file's judgement: a whole robot, not a board or a part. */
  whole_robot: boolean;
  offers: Offer[];
  /** Only as the page states it; never converted. */
  estimated_cost?: { amount: number; currency: string };
  status?: RobotYaml["status"];
  /** The day the facts were read (YYYY-MM-DD). */
  read_at: string;
  /** Where they were read: the research file and its entry. */
  read_from: string;
  /**
   * When the page says something the license does not (OSHWHub: "for
   * learning, not commercial sale" beside a GPL license): commercial use
   * as Robotheca shows it, with the note that says why. Never "YES".
   */
  commercial_use?: "NO" | "UNKNOWN";
  commercial_use_note?: string;
  /** Hold it with this reason (it waits for review). */
  review?: string;
  notes?: string;
}

/** Robot.listing, as stored. */
export interface StoredListing {
  creator: { name: string; profileUrl: string | null };
  licenseAsStated: string;
  offers: Offer[];
  readAt: string;
  readFrom: string;
  /** The owner's check by eye of the original page; null until then. */
  checked: { by: string; at: string } | null;
}

const PAGE_PATTERNS: Record<ListingPlatform, RegExp> = {
  // https://oshwhub.com/<user>/<project>, or the same project on OSHWLab,
  // OSHWHub's international site (https://oshwlab.com/<user>/<project>; the
  // owner, 2026-11-09: EDA-Robot Dog's page, given by the OSHWHub team).
  oshwhub: /^https:\/\/(?:oshwhub|oshwlab)\.com\/[\w.-]+\/[\w.-]+$/,
  // https://makerworld.com/en/models/123456 (or makerworld.com.cn)
  makerworld:
    /^https:\/\/makerworld\.com(?:\.cn)?\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?models\/\d+$/,
};

/** Why an address is not an original project page of its platform. */
export function pageUrlProblem(
  platform: ListingPlatform,
  url: string,
): string | null {
  if (!LISTING_PLATFORMS.includes(platform)) {
    return `unknown platform "${platform}"`;
  }
  if (url !== url.trim() || /[?#]/.test(url)) {
    return "the address has spaces, a query or a fragment";
  }
  return PAGE_PATTERNS[platform].test(url)
    ? null
    : `not a project page of ${PLATFORM_NAMES[PLATFORM_COLUMN[platform]]}`;
}

/** "GPL 3.0", "GPLv3", "GNU GPL 3", "GPL-3.0+": one GNU license version. */
function gnuForms(
  name: "GPL" | "LGPL" | "AGPL",
  version: string,
): Array<[string, string]> {
  const major = version.split(".")[0];
  const numbers = version.endsWith(".0")
    ? [version, major, `V${version}`, `V${major}`]
    : [version, `V${version}`];
  return [name, `GNU${name}`].flatMap((prefix) =>
    numbers.flatMap((n): Array<[string, string]> => [
      [`${prefix}${n}`, `${name}-${version}`],
      [`${prefix}${n}ONLY`, `${name}-${version}-only`],
      [`${prefix}${n}ORLATER`, `${name}-${version}-or-later`],
      [`${prefix}${n}+`, `${name}-${version}-or-later`],
    ]),
  );
}

/**
 * The platform of an original project page (OSHWHub, MakerWorld), for a
 * robot's "Also on" links; null for any other address.
 */
export function pagePlatform(url: string): ListingPlatform | null {
  return LISTING_PLATFORMS.find((p) => PAGE_PATTERNS[p].test(url)) ?? null;
}

/**
 * The site a listing's page is on, as the site writes its name: "OSHWLab"
 * for an oshwlab.com page (OSHWHub's international site), otherwise the
 * platform's name.
 */
export function listingSiteName(
  sourcePlatform: keyof typeof PLATFORM_NAMES,
  url: string,
): string {
  return /^https:\/\/oshwlab\.com\//.test(url)
    ? "OSHWLab"
    : PLATFORM_NAMES[sourcePlatform];
}

const CC_PARTS = ["BY", "BY-SA", "BY-NC", "BY-NC-SA", "BY-ND", "BY-NC-ND"];

/**
 * The SPDX id of each way a page writes a license, compared without case,
 * spaces, punctuation or the words "license", "version", "international"
 * and "unported". Only words that name exactly one license: "GPL 3.0" is
 * the SPDX id GPL-3.0 (it says neither "only" nor "or later"); "BSD",
 * "Public Domain" or a national CC port name none, and wait for a person.
 */
const LICENSE_WORDS = new Map<string, string>([
  ...CC_PARTS.flatMap((part) =>
    ["2.0", "2.5", "3.0", "4.0"].map((v): [string, string] => [
      `CC${part.replaceAll("-", "")}${v}`,
      `CC-${part}-${v}`,
    ]),
  ),
  ["CC01.0", "CC0-1.0"],
  ["CC0", "CC0-1.0"],
  ...gnuForms("GPL", "2.0"),
  ...gnuForms("GPL", "3.0"),
  ...gnuForms("LGPL", "2.1"),
  ...gnuForms("LGPL", "3.0"),
  ...gnuForms("AGPL", "3.0"),
  ["MIT", "MIT"],
  ["APACHE2.0", "Apache-2.0"],
  ["APACHE2", "Apache-2.0"],
  ["APACHEV2", "Apache-2.0"],
  ["APACHEV2.0", "Apache-2.0"],
  ["BSD2CLAUSE", "BSD-2-Clause"],
  ["BSD3CLAUSE", "BSD-3-Clause"],
  ["MPL2.0", "MPL-2.0"],
  ["CERNOHL1.2", "CERN-OHL-1.2"],
  ["CERNOHLV1.2", "CERN-OHL-1.2"],
  ["CERNOHLP2.0", "CERN-OHL-P-2.0"],
  ["CERNOHLW2.0", "CERN-OHL-W-2.0"],
  ["CERNOHLS2.0", "CERN-OHL-S-2.0"],
  ["TAPROHL1.0", "TAPR-OHL-1.0"],
]);

/** The SPDX id the page's words name, or null when they name none exactly. */
export function licenseFromStatement(words: string): string | null {
  const key = words
    .toUpperCase()
    .replace(/\b(LICEN[CS]E|VERSION|INTERNATIONAL|UNPORTED)\b/g, "")
    .replace(/[^A-Z0-9.+]/g, "");
  return LICENSE_WORDS.get(key) ?? null;
}

export interface ListingLicense {
  spdx: string | null;
  commercialUse: CommercialUse;
  /** Why it cannot be listed; null when it can. */
  problem: string | null;
}

const LICENSE_REF = /^LicenseRef-[A-Za-z0-9.-]{1,60}$/;

/**
 * The page's license: listed only when anyone may share and modify the
 * files. Words the table does not know are listed only with a person's
 * decision (`license_ref`): shown as written, commercial use unknown.
 */
export function listingLicense(
  words: string,
  ref?: ListingEntry["license_ref"],
): ListingLicense {
  const spdx = licenseFromStatement(words);
  if (!spdx && ref) {
    return LICENSE_REF.test(ref.id) && ref.decided_by?.trim()
      ? { spdx: ref.id, commercialUse: "UNKNOWN", problem: null }
      : {
          spdx: null,
          commercialUse: "UNKNOWN",
          problem: "license_ref needs a LicenseRef- id and who decided it",
        };
  }
  if (!spdx) {
    return {
      spdx: null,
      commercialUse: "UNKNOWN",
      problem: `the license "${words}" is not in the table: a person reads it`,
    };
  }
  const c = classifyLicense(spdx);
  const problem =
    c.reason === "no_derivatives"
      ? `${spdx} does not allow sharing modified files`
      : c.reason === "allowed" || c.reason === "non_commercial"
        ? null
        : `${spdx} could not be classified (${c.reason})`;
  return { spdx, commercialUse: c.commercialUse, problem };
}

/** What a listing is compared with: the robots already on Robotheca. */
export interface KnownRobots {
  /** sourceRepo of every robot, lower case. */
  urls: Set<string>;
  /** Slug of every robot. */
  slugs: Set<string>;
}

export interface ListingCheck {
  entry: ListingEntry;
  /** Why it waits for review; empty when every check passes. */
  problems: string[];
  /** The URL is already a robot on Robotheca: nothing to add. */
  duplicate: boolean;
  license: ListingLicense;
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** The checks of docs/HOSTED_ELSEWHERE.md, on what a person typed. */
export function checkListing(
  entry: ListingEntry,
  known: KnownRobots,
): ListingCheck {
  const problems: string[] = [];
  const urlProblem = pageUrlProblem(entry.platform, entry.url);
  if (urlProblem) problems.push(urlProblem);
  if (!entry.name?.trim() || !entry.summary?.trim()) {
    problems.push("a name and a summary are needed");
  }
  if (!entry.creator?.name?.trim()) problems.push("the creator is not named");
  if (!CATEGORIES.includes(entry.category)) {
    problems.push(`unknown category "${entry.category}"`);
  }
  if (!DIFFICULTIES.includes(entry.difficulty)) {
    problems.push(`unknown level "${entry.difficulty}"`);
  }
  if (!DAY.test(entry.read_at ?? "")) {
    problems.push("the day the facts were read is missing");
  }
  if (!entry.read_from?.trim())
    problems.push("where the facts were read is missing");
  if (!entry.whole_robot) problems.push("not a whole robot");
  const offers = entry.offers ?? [];
  const unknownOffer = offers.find((o) => !(o in OFFERS));
  if (unknownOffer) problems.push(`unknown kind of file "${unknownOffer}"`);
  if (!offers.some((o) => MECHANICAL.includes(o))) {
    problems.push("no mechanical files (CAD, STEP or STL)");
  } else if (!offers.some((o) => BUILD_INFO.includes(o))) {
    problems.push("mechanical files only: no electronics, parts list or guide");
  }
  const license = listingLicense(
    entry.license_as_stated ?? "",
    entry.license_ref,
  );
  if (license.problem) problems.push(license.problem);
  if (entry.commercial_use && !entry.commercial_use_note?.trim()) {
    problems.push("commercial use is set without the note that says why");
  }
  if (entry.review) problems.push(`held: ${entry.review}`);
  const duplicate = known.urls.has(entry.url.toLowerCase());
  if (duplicate) problems.push("already on Robotheca (same page)");
  return { entry, problems, duplicate, license };
}

/**
 * Commercial use as Robotheca shows it: the license's, unless the page says
 * less (the entry's commercial_use); never more than the license allows.
 */
export function listingUse(
  entry: Pick<ListingEntry, "commercial_use">,
  licenseUse: CommercialUse,
): CommercialUse {
  if (licenseUse === "NO") return "NO";
  return entry.commercial_use ?? licenseUse;
}

/** A slug no other robot has: the name's, then -2, -3… */
export function listingSlug(entry: ListingEntry, taken: Set<string>): string {
  const base = slugify(entry.card_name ?? entry.name);
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/**
 * The Robot row of a listing that passed its checks: robot.yaml written by
 * Robotheca (source.repository is the original page, no ref), the license
 * for the whole page, no commit. A draft until the owner's check.
 */
export function listingRecord(entry: ListingEntry, spdx: string, slug: string) {
  const name = entry.card_name ?? entry.name;
  const robot: RobotYaml = {
    format_version: "0.1",
    name,
    summary: entry.summary,
    category: entry.category,
    difficulty: entry.difficulty,
    ...(entry.status ? { status: entry.status } : {}),
    license: { hardware: spdx, software: spdx },
    source: { repository: entry.url },
    ...(entry.estimated_cost ? { estimated_cost: entry.estimated_cost } : {}),
    maintainers: [{ name: entry.creator.name }],
  };
  const robotYaml = generateRobotYaml(robot);
  const c = classifyLicense(spdx);
  const listing: StoredListing = {
    creator: {
      name: entry.creator.name,
      profileUrl: entry.creator.profile_url ?? null,
    },
    licenseAsStated: entry.license_as_stated,
    offers: entry.offers,
    readAt: entry.read_at,
    readFrom: entry.read_from,
    checked: null,
  };
  const origin = originFromPlatform(entry.url);
  return {
    slug,
    status: "DRAFT" as const,
    robotYaml,
    name,
    summary: entry.summary,
    category: entry.category,
    difficulty: entry.difficulty,
    estimatedCost: entry.estimated_cost?.amount ?? null,
    estimatedCostCurrency: entry.estimated_cost?.currency ?? null,
    hardwareLicense: c.expression ?? spdx,
    softwareLicense: c.expression ?? spdx,
    projectStatus: entry.status
      ? (entry.status.toUpperCase() as
          "IDEA" | "IN_PROGRESS" | "BUILT" | "TESTED")
      : null,
    commercialUse: listingUse(entry, c.commercialUse),
    // The page says less than the license: shown with its note.
    commercialUseOverride:
      entry.commercial_use && c.commercialUse !== "NO"
        ? entry.commercial_use
        : null,
    commercialUseNote:
      entry.commercial_use && c.commercialUse !== "NO"
        ? (entry.commercial_use_note ?? null)
        : null,
    sourceRepo: entry.url,
    sourceOwner: null,
    sourceRef: "",
    sourcePlatform: PLATFORM_COLUMN[entry.platform],
    listing,
    labels: entry.status === "in_progress" ? ["work_in_progress"] : [],
    origin,
    originSource: origin
      ? `Platform: ${PLATFORM_NAMES[PLATFORM_COLUMN[entry.platform]]}`
      : null,
    addedVia: "SEED" as const,
  };
}

/** The 20% review stop (import-batch skill): above it, the owner decides. */
export function reviewShare(checks: ListingCheck[]): {
  held: number;
  total: number;
  stop: boolean;
} {
  const held = checks.filter((c) => c.problems.length > 0).length;
  return { held, total: checks.length, stop: held > checks.length * 0.2 };
}

const cell = (text: string) =>
  text.replaceAll("|", "\\|").replaceAll("\n", " ");

/**
 * The listing file's report: every entry with its checks, the 20% stop,
 * and the owner's check list (one line per original page to open).
 */
export function listingReport(
  file: string,
  checks: ListingCheck[],
  today: string,
  leftOut: Array<{ name: string; url: string; reason: string }> = [],
): string {
  const { held, total, stop } = reviewShare(checks);
  const ready = checks.filter((c) => c.problems.length === 0);
  const lines = [
    `# Listings: ${file} (${today})`,
    "",
    "Robots hosted outside GitHub, typed by hand from the research file",
    "(docs/HOSTED_ELSEWHERE.md). No script read OSHWHub or MakerWorld.",
    "",
    `- Entries: ${total}`,
    `- Pass every check: ${ready.length}`,
    `- Wait for review: ${held} (${total ? Math.round((held / total) * 100) : 0}%)`,
    stop
      ? "- **Above the 20% review stop: nothing is saved until the owner decides.**"
      : "- Within the 20% review stop.",
    "",
    "| Entry | Robot | License as typed | SPDX | Commercial use | Creator | Files | Result |",
    "|---|---|---|---|---|---|---|---|",
    ...checks.map(({ entry, problems, license }) =>
      [
        "",
        cell(entry.id),
        `[${cell(entry.card_name ?? entry.name)}](${entry.url})`,
        cell(entry.license_as_stated ?? ""),
        license.spdx ?? "–",
        { YES: "allowed", NO: "not allowed", UNKNOWN: "unknown" }[
          listingUse(entry, license.commercialUse)
        ],
        cell(entry.creator?.name ?? ""),
        (entry.offers ?? []).join(", "),
        problems.length === 0 ? "ready" : cell(problems.join("; ")),
        "",
      ]
        .join(" | ")
        .trim(),
    ),
    "",
    "## The owner's check, page by page",
    "",
    'Open each page in a browser and compare it with the line. Say "ok" or',
    "give the correction; only checked entries are published.",
    "",
    ...ready.map(
      ({ entry }) =>
        `- [ ] **${entry.id} ${entry.card_name ?? entry.name}**: ${entry.url}. ` +
        `License "${entry.license_as_stated}"; creator "${entry.creator.name}"; ` +
        `files: ${entry.offers.map((o) => OFFERS[o]).join(", ")}` +
        (entry.estimated_cost
          ? `; cost ${entry.estimated_cost.amount} ${entry.estimated_cost.currency}`
          : "") +
        "." +
        (entry.notes ? ` ${entry.notes}` : ""),
    ),
    "",
    ...(leftOut.length > 0
      ? [
          "## Left out before the checks",
          "",
          ...leftOut.map((l) => `- [${cell(l.name)}](${l.url}): ${l.reason}.`),
          "",
        ]
      : []),
  ];
  return lines.join("\n");
}

/** Robot.listing read back; null for a GitHub robot or a broken value. */
export function readListing(value: unknown): StoredListing | null {
  const v = value as Partial<StoredListing> | null;
  if (!v || typeof v !== "object" || !v.creator?.name || !v.licenseAsStated) {
    return null;
  }
  return {
    creator: {
      name: v.creator.name,
      profileUrl: v.creator.profileUrl ?? null,
    },
    licenseAsStated: v.licenseAsStated,
    offers: (v.offers ?? []).filter((o): o is Offer => o in OFFERS),
    readAt: v.readAt ?? "",
    readFrom: v.readFrom ?? "",
    checked: v.checked ?? null,
  };
}
