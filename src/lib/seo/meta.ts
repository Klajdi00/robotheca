import { formatCostAmount } from "@/lib/money/format";
import type { DisplayedCost } from "@/lib/robots/cost";
import type { SearchMeta } from "./line";

// The title and description of robot, software and AI-model pages (the
// owner, 2026-10-22): what our page offers that the repository does not,
// truthfully. A title of at most 60 characters ("· Robotheca" only when it
// fits), a description of at most 155, the most useful facts first. Each
// fact is said only when the page shows it: "license checked" only when
// Robotheca read the license files or checked it by hand, a robot count
// only when robots are linked, a cost only with where it comes from.

export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 155;
const SUFFIX = " · Robotheca";

export interface PageMeta {
  title: string;
  description: string;
}

/**
 * The first candidate that fits, with "· Robotheca" when there is room:
 * the facts of a title matter more than the site's name.
 */
function fitTitle(candidates: string[]): string {
  for (const t of candidates) {
    if (t.length + SUFFIX.length <= MAX_TITLE) return t + SUFFIX;
    if (t.length <= MAX_TITLE) return t;
  }
  const last = candidates[candidates.length - 1];
  return `${last.slice(0, MAX_TITLE - 1)}…`;
}

/**
 * Facts in order of importance, each with shorter wordings to try; a fact
 * none of whose wordings fits is left out.
 */
function fitDescription(first: string, facts: string[][]): string {
  let text = first;
  for (const wordings of facts) {
    const fits = wordings.find((w) => `${text} ${w}`.length <= MAX_DESCRIPTION);
    if (fits) text = `${text} ${fits}`;
  }
  return text;
}

/** The plain sentence, or the summary cut to leave room for the main facts. */
function firstSentence(
  search: SearchMeta | null,
  summary: string,
  main: string[][],
): string {
  if (search) return search.line;
  const room = main.reduce((n, f) => n + 1 + f[f.length - 1].length, 0);
  return shortened(summary, Math.max(60, MAX_DESCRIPTION - room));
}

/** A summary cut to fit, at a word, when no short sentence is written yet. */
export function shortened(summary: string, max: number): string {
  const clean = summary.trim().replace(/\s+/g, " ");
  if (clean.length <= max) return clean;
  const firstSentence = clean.match(/^.*?[.!?](?=\s|$)/)?.[0];
  if (firstSentence && firstSentence.length <= max) return firstSentence;
  const cut = clean.slice(0, max - 1);
  const atWord = cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:]$/, "");
  return `${atWord || cut}…`;
}

export interface SoftwareMetaInput {
  name: string;
  kind: "SOFTWARE" | "AI_MODEL";
  summary: string | null;
  search: SearchMeta | null;
  /** The title's words when no kind is written yet ("library"). */
  fallbackKind: string;
  codeLicense: string | null;
  weightsLicense: string | null;
  /** How Robotheca checked the license, or null when it did not. */
  licenseChecked: "files" | "hand" | null;
  commercialUse: "YES" | "NO" | "UNKNOWN" | null;
  /** Published robots linked to it, and the first one's name. */
  robots: number;
  firstRobot: string | null;
  difficulty: string | null;
  lastCommitAt: Date | null;
}

const MONTH = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** A license to name, or null for none; custom terms are not spelled out. */
const known = (license: string | null) =>
  !license || license.toUpperCase() === "NONE"
    ? null
    : license.startsWith("LicenseRef-")
      ? "custom terms"
      : license;

function softwareLicenseSentence(e: SoftwareMetaInput): string[] {
  const code = known(e.codeLicense);
  const weights = e.kind === "AI_MODEL" ? known(e.weightsLicense) : null;
  let what: string;
  if (weights && code) {
    what =
      code === weights
        ? `Code and weights ${code}`
        : `Code ${code}, weights ${weights}`;
  } else if (weights) {
    what = `Weights ${weights}`;
  } else if (code) {
    what = code === "custom terms" ? "Custom terms" : `${code} license`;
  } else {
    return ["No license found in its files."];
  }
  const checked =
    e.licenseChecked === "files"
      ? " checked in its files"
      : e.licenseChecked === "hand"
        ? " checked by hand"
        : "";
  return [`${what}${checked}.`];
}

function commercialSentence(use: string | null): string[] {
  if (use === "YES") return ["Commercial use allowed."];
  if (use === "NO") return ["No commercial use."];
  return [];
}

export function softwareMeta(e: SoftwareMetaInput): PageMeta {
  const kind = e.search?.kind ?? e.fallbackKind;
  const checked =
    e.licenseChecked !== null && known(e.codeLicense ?? e.weightsLicense);
  const title = fitTitle([
    ...(checked ? [`${e.name}: ${kind}, license checked`] : []),
    `${e.name}: ${kind}`,
    e.name,
  ]);
  const main: string[][] = [softwareLicenseSentence(e)];
  if (e.robots === 1) {
    main.push([
      ...(e.firstRobot
        ? [`1 robot on Robotheca can run it: ${e.firstRobot}.`]
        : []),
      "1 robot on Robotheca can run it.",
    ]);
  } else if (e.robots > 0) {
    main.push([`${e.robots} robots on Robotheca can run it.`]);
  }
  const more: string[][] = [commercialSentence(e.commercialUse)];
  if (e.difficulty) {
    more.push([`Level: ${e.difficulty.toLowerCase().replaceAll("_", " ")}.`]);
  }
  if (e.lastCommitAt)
    more.push([`Last change ${MONTH.format(e.lastCommitAt)}.`]);
  const first = firstSentence(e.search, e.summary ?? `${e.name}.`, main);
  return {
    title,
    description: fitDescription(
      first,
      [...main, ...more].filter((f) => f.length > 0),
    ),
  };
}

export interface RobotMetaInput {
  name: string;
  summary: string;
  search: SearchMeta | null;
  /** The title's words when no kind is written yet ("robot arm"). */
  fallbackKind: string;
  cost: DisplayedCost | null;
  /** Needed parts in the parts list, and how many have a price. */
  neededParts: number;
  pricedParts: number;
  printableFiles: number;
  buildSteps: number;
  hardwareLicense: string;
  softwareLicense: string;
  commercialUse: "YES" | "NO" | "UNKNOWN";
}

function costWords(cost: DisplayedCost): string {
  return `${cost.partial ? "from " : ""}${formatCostAmount(cost.amount, cost.currency, cost.min, cost.under)}`;
}

function costSentence(cost: DisplayedCost): string {
  const amount = costWords(cost);
  if (cost.source === "parts") {
    return cost.partial ? `Priced parts ${amount}.` : `Parts total ${amount}.`;
  }
  return `${amount[0].toUpperCase()}${amount.slice(1)} as stated by its creator.`;
}

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

export function robotMeta(r: RobotMetaInput): PageMeta {
  const kind = r.search?.kind ?? r.fallbackKind;
  const extras: string[] = [];
  if (r.cost) extras.push(costWords(r.cost));
  if (r.neededParts > 0) extras.push("parts list");
  if (r.buildSteps >= 3) extras.push("build guide");
  else if (r.printableFiles > 0) extras.push("3D files");
  const join = (items: string[]) =>
    items.length <= 1
      ? items.join("")
      : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
  const titles: string[] = [];
  for (let n = Math.min(extras.length, 2); n > 0; n--) {
    const shown = extras.slice(0, n);
    // A cost reads best on its own: "four-legged robot, $50–$60, parts list".
    titles.push(
      r.cost && n > 1
        ? `${r.name}: ${kind}, ${shown.join(", ")}`
        : `${r.name}: ${kind}, ${join(shown)}`,
    );
  }
  titles.push(`${r.name}: ${kind}`, r.name);
  const title = fitTitle(titles);

  // The cost, the license, then the parts and files (shorter wordings
  // after the full one).
  const main: string[][] = [];
  if (r.cost) main.push([costSentence(r.cost)]);
  const hw = known(r.hardwareLicense);
  const sw = known(r.softwareLicense);
  if (!hw && !sw) {
    main.push(["No license found in its files."]);
  } else {
    const both = hw === sw || !sw ? `${hw}` : !hw ? `${sw}` : `${hw} and ${sw}`;
    const licenses = both === "custom terms" ? "Custom terms" : both;
    main.push(
      r.commercialUse === "NO"
        ? [
            `${licenses}, checked in its files: non-commercial.`,
            `${licenses}: non-commercial.`,
          ]
        : [`${licenses}, checked in its files.`],
    );
  }
  const parts =
    r.neededParts > 0
      ? plural(r.neededParts, "part", "parts") + " listed"
      : null;
  const noPrices = r.pricedParts === 0 ? " (no prices yet)" : "";
  const printable =
    r.printableFiles > 0
      ? plural(r.printableFiles, "printable file", "printable files")
      : null;
  const steps =
    r.buildSteps > 0 ? plural(r.buildSteps, "build step", "build steps") : null;
  const wordings = [
    [parts && parts + noPrices, printable, steps],
    [parts && parts + noPrices, printable ?? steps],
    [parts ?? printable ?? steps],
  ]
    .map((l) => l.filter((x): x is string => !!x))
    .filter((l) => l.length > 0)
    .map((l) => `${l.join(", ")}.`);
  if (wordings.length > 0) main.push([...new Set(wordings)]);
  const first = firstSentence(r.search, r.summary, main);
  return { title, description: fitDescription(first, main) };
}

// Until a page's own words are written (src/lib/seo/line.ts): its type.
const CATEGORY_WORDS: Record<string, string> = {
  MIDDLEWARE: "robot middleware",
  NAVIGATION_MAPPING: "navigation and mapping",
  PERCEPTION: "robot perception",
  SIMULATORS: "robot simulation",
  CARS: "self-driving",
  ARMS_INDUSTRY: "robot arm and machine",
  HUMANOIDS_LEARNING: "robot learning",
  DRONES_BOATS: "drone and boat",
  MICROCONTROLLERS: "microcontroller",
};
const TYPE_WORDS: Record<string, string> = {
  FRAMEWORK: "framework",
  LIBRARY: "library",
  FIRMWARE: "firmware",
  SIMULATOR: "simulator",
  DRIVER_SDK: "driver",
  AI_MODEL: "AI model",
  TOOL: "tool",
};
const ROBOT_WORDS: Record<string, string> = {
  arm: "robot arm",
  rover: "rover",
  humanoid: "humanoid robot",
  quadruped: "four-legged robot",
  drone: "drone",
  self_driving_scale: "small self-driving car",
  home: "home robot",
  other: "robot",
};

export function softwareFallbackKind(category: string, type: string): string {
  if (type === "SIMULATOR") return "robot simulator";
  if (category === "SIMULATORS")
    return `robot simulation ${TYPE_WORDS[type] ?? "software"}`;
  return `${CATEGORY_WORDS[category] ?? "robotics"} ${TYPE_WORDS[type] ?? "software"}`;
}

export function robotFallbackKind(category: string): string {
  return ROBOT_WORDS[category] ?? "robot";
}
