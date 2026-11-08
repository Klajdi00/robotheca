// The buildability score v1 (Phase 9, docs/ARCHITECTURE.md §5): from 0 to
// 100, how complete a robot's files are for someone who wants to rebuild
// it. Deterministic: the same facts always give the same score. Each part
// says why it has its points and, when some are missing, what would add
// them. It measures what is published, not how good the robot is.
//
// v2 (the owner, 2026-10-21): a robot without a robot description (URDF)
// or without simulation files is no longer scored down for it. Those parts
// are left out, and the score is counted out of the parts that apply, then
// scaled to 100. Explained in public at /score.

import { frameworkName } from "@/lib/robots/frameworks";

export const SCORE_VERSION = 2;
/** When parts that don't apply stopped counting (shown on /score). */
export const NOT_COUNTED_SINCE = "2026-10-21";
/**
 * When "Ready to build" started to need a known cost, and MuJoCo models
 * were found under more names (shown on /score; the day it went live).
 */
export const COST_NEEDED_SINCE = "2026-10-21";
/**
 * When "Ready to build" started to need a real photo or video of the built
 * robot (the owner, 2026-10-30: "it's the proof that someone built it").
 */
export const BUILD_PHOTO_NEEDED_SINCE = "2026-10-30";

export interface ScoreFacts {
  /** STL and 3MF files that are not the URDF's meshes. */
  printableParts: number;
  /** CAD source files in the repository. */
  cadFiles: number;
  /** CAD kept outside the repository (an Onshape document, a CAD link). */
  cadLink: boolean;
  /** The URDF read at publish, with the mesh files it names that are missing. */
  urdf: { missing: number } | null;
  bom: { lines: number; priced: number; linked: number } | null;
  /** A parts list linked outside the repository (a spreadsheet: external_links bom). */
  linkedPartsList: boolean;
  /**
   * A parts list in the repository as a spreadsheet or PDF, which the
   * reader can't open (facts.ts partsListDocument): counted like a linked
   * one (the owner, 2026-10-30). Absent: not looked for.
   */
  partsListDocument?: string | null;
  code: boolean;
  /** Code in another repository, linked in external_links (e.g. LeRobot). */
  linkedCode: boolean;
  /** Whether the documents say how to install or run the software; null: not read yet. */
  howToRun: boolean | null;
  framework: string | null;
  readme: { chars: number; pictures: number } | null;
  buildSteps: number;
  simulationFiles: number;
  /** SPDX expressions; "NONE" when the repository has no license. */
  hardwareLicense: string;
  softwareLicense: string;
  /** Parts whose design is not open (robot.yaml closed_parts). */
  closedParts: string[];
}

export type ComponentKey =
  | "cad"
  | "description"
  | "parts"
  | "software"
  | "docs"
  | "simulation"
  | "licenses";

export interface ScoreComponent {
  key: ComponentKey;
  label: string;
  points: number;
  max: number;
  /** What was found: "12 of 20 lines have a quantity and a price". */
  reason: string;
  /** What would add the missing points; null when none are missing. */
  hint: string | null;
  /**
   * false: the part does not apply to this robot (no URDF, no simulation)
   * and is left out of the total (v2). Absent in scores stored before v2.
   */
  counted?: boolean;
}

export interface Buildability {
  version: 1 | typeof SCORE_VERSION;
  total: number;
  /** The points the counted parts are worth (100 when all count); v2. */
  outOf?: number;
  components: ScoreComponent[];
  closedParts: { names: string[]; points: number; hint: string | null };
}

/** Thresholds of v1. */
export const README_CHARS = 1500;
export const BUILD_STEPS = 3;
/**
 * Partial credit for what lives outside the repository: Robotheca can't
 * check it (a spreadsheet's prices, another repository's code).
 */
export const LINKED_PARTS_LIST_POINTS = 10;
export const LINKED_CODE_POINTS = 3;

/** What decides the label besides the score. */
export interface LabelFacts {
  /** No license: all rights reserved (decided 2026-10-07). */
  noLicense: boolean;
  /** An idea or a project in progress (robot.yaml status, 2026-10-10). */
  unfinished: boolean;
  /**
   * No cost anywhere: no priced parts list and no figure from the creator
   * (the missions, 2026-10-21: "Ready to build" with 0 of 32 lines priced).
   * Absent where the cost is not known to the caller (an import's review).
   */
  noCost?: boolean;
  /**
   * No real photo or video of the built robot in its repository: none, or
   * only a 3D render (BUILD_PHOTO_NEEDED_SINCE). Absent where the photo is
   * not known to the caller.
   */
  noBuildPhoto?: boolean;
}

/**
 * Whether the repository holds parts to print (STL or 3MF), as the score
 * counted them at the pinned commit (the "cad" part's reason); without a
 * score, whether the card's tools name a 3D printer. The "3D printable" tag
 * and filter follow it (the missions, 2026-10-21: EzRover had printable
 * files but no tag, LibreRover the tag but STEP files only).
 */
export function hasPrintableParts(
  score: Pick<Buildability, "components"> | null,
  tools: string[],
): boolean {
  const cad = score?.components.find((c) => c.key === "cad");
  if (cad) return /printable parts? \(STL, 3MF\)/.test(cad.reason);
  return tools.some((t) => /3d printer/i.test(t));
}

/** How many CAD source files (STEP, Fusion…) the score counted; 0 when none. */
export function cadSourceCount(
  score: Pick<Buildability, "components"> | null,
): number {
  const cad = score?.components.find((c) => c.key === "cad");
  const count = cad?.reason.match(/(\d[\d,]*) CAD source files?/);
  return count ? Number(count[1].replace(/,/g, "")) : 0;
}

/** How many printable parts (STL, 3MF) the score counted; 0 when none. */
export function printablePartsCount(
  score: Pick<Buildability, "components"> | null,
): number {
  const cad = score?.components.find((c) => c.key === "cad");
  const count = cad?.reason.match(/(\d[\d,]*) printable parts? \(STL, 3MF\)/);
  return count ? Number(count[1].replace(/,/g, "")) : 0;
}

export function labelFacts(robot: {
  hardwareLicense: string;
  softwareLicense: string;
  projectStatus?: string | null;
  labels?: string[];
}): LabelFacts {
  return {
    noLicense: [robot.hardwareLicense, robot.softwareLicense].some(
      (l) => !l || l.trim().toUpperCase() === "NONE",
    ),
    unfinished:
      robot.projectStatus === "IDEA" ||
      robot.projectStatus === "IN_PROGRESS" ||
      (robot.labels ?? []).includes("work_in_progress"),
  };
}

/**
 * What a score means, shown next to it (decided 2026-10-07). "Ready to
 * build" never goes to a robot without a license, one not finished,
 * (2026-10-21) one whose cost nobody can tell, or (2026-10-30) one without
 * a real photo or video of it built.
 */
export function scoreLabel(total: number, facts?: LabelFacts): string {
  if (total >= 80 && facts?.noLicense) return "Well documented, no license";
  if (total >= 80 && facts?.unfinished)
    return "Well documented, not finished yet";
  if (total >= 80 && facts?.noCost) return "Well documented, cost unknown";
  if (total >= 80 && facts?.noBuildPhoto)
    return "Well documented, no build photo yet";
  if (total >= 80) return "Ready to build";
  if (total >= 50) return "Buildable with some effort";
  return "Incomplete documentation";
}
const CLOSED_PART_POINTS = 10;
const CLOSED_PARTS_MAX = 20;

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;
const hints = (list: Array<string | false>) =>
  list.filter(Boolean).join(" ") || null;
const licensed = (spdx: string) => spdx.trim().toUpperCase() !== "NONE";

function cad(f: ScoreFacts): ScoreComponent {
  const printable = f.printableParts > 0 ? 10 : 0;
  const source = f.cadFiles > 0 || f.cadLink ? 10 : 0;
  const found = [
    f.printableParts > 0 &&
      plural(
        f.printableParts,
        "printable part (STL, 3MF)",
        "printable parts (STL, 3MF)",
      ),
    f.cadFiles > 0 && plural(f.cadFiles, "CAD source file", "CAD source files"),
    f.cadLink && "a CAD document linked",
  ].filter(Boolean);
  return {
    key: "cad",
    label: "3D and CAD files",
    points: printable + source,
    max: 20,
    reason: found.length
      ? `${found.join(", ")}.`
      : "No printable parts or CAD files.",
    hint: hints([
      !printable && "Add the parts to print (STL or 3MF files).",
      !source &&
        "Add the CAD source (STEP, or the CAD program's own files) so people can change the design.",
    ]),
  };
}

const NOT_COUNTED = "Not counted: the score is made of the parts that apply.";

function description(f: ScoreFacts): ScoreComponent {
  const base = { key: "description" as const, label: "Robot description" };
  if (!f.urdf) {
    return {
      ...base,
      points: 0,
      max: 15,
      counted: false,
      reason: `No URDF. ${NOT_COUNTED}`,
      hint: "Optional: add a URDF, and the robot can be seen in 3D and tried in the browser.",
    };
  }
  return {
    ...base,
    points: f.urdf.missing > 0 ? 10 : 15,
    max: 15,
    reason:
      f.urdf.missing > 0
        ? `A URDF, but ${plural(f.urdf.missing, "mesh file it names is", "mesh files it names are")} not in the repository.`
        : "A URDF with all its mesh files.",
    hint:
      f.urdf.missing > 0
        ? "Add the missing mesh files of the URDF to the repository."
        : null,
  };
}

const LINKED_LIST_REASON =
  "A parts list linked outside the repository: Robotheca can't check its quantities, prices or shop links.";
const LINKED_LIST_HINT =
  "Put the parts list in the repository too (a CSV or a Markdown table) so its prices and shop links can be checked.";

/**
 * A parts list Robotheca can't read: a spreadsheet or PDF in the
 * repository (the owner, 2026-10-30), else one linked outside it.
 */
function unreadList(
  f: ScoreFacts,
): { reason: string; hint: string; readLabel: string } | null {
  const doc = f.partsListDocument;
  if (doc) {
    const kind = /\.pdf$/i.test(doc) ? "a PDF" : "a spreadsheet";
    return {
      reason: `A parts list in the repository as ${kind} (${doc.slice(doc.lastIndexOf("/") + 1)}): Robotheca can't read its quantities, prices or shop links.`,
      hint: "Add the parts list as a CSV or a Markdown table too, so its prices and shop links can be checked.",
      readLabel: "The list Robotheca reads:",
    };
  }
  return f.linkedPartsList
    ? {
        reason: LINKED_LIST_REASON,
        hint: LINKED_LIST_HINT,
        readLabel: "In the repository:",
      }
    : null;
}

function parts(f: ScoreFacts): ScoreComponent {
  const base = { key: "parts" as const, label: "Parts list", max: 20 };
  const unread = unreadList(f);
  if (!f.bom || f.bom.lines === 0) {
    return unread
      ? {
          ...base,
          points: LINKED_PARTS_LIST_POINTS,
          reason: unread.reason,
          hint: unread.hint,
        }
      : {
          ...base,
          points: 0,
          reason: "No parts list in the repository or linked.",
          hint: "Link to your parts list, or add it to the repository (a CSV or a Markdown table) with quantities, prices and where to buy each part.",
        };
  }
  const { lines, priced, linked } = f.bom;
  const points =
    5 + Math.round((10 * priced) / lines) + Math.round((5 * linked) / lines);
  // A price without a count is one priced lot (decision 5, 2026-10-30).
  const read = `${plural(lines, "line", "lines")}: ${priced} with a price, ${linked} with a shop link.`;
  // A fuller list it can't read counts when the one it reads is thin.
  if (unread && points < LINKED_PARTS_LIST_POINTS) {
    return {
      ...base,
      points: LINKED_PARTS_LIST_POINTS,
      reason: `${unread.reason} ${unread.readLabel} ${read}`,
      hint: unread.hint,
    };
  }
  return {
    ...base,
    points,
    reason: read,
    hint: hints([
      priced < lines &&
        `Add prices to ${plural(lines - priced, "line", "lines")}.`,
      linked < lines &&
        `Add shop links to ${plural(lines - linked, "line", "lines")}.`,
    ]),
  };
}

function software(f: ScoreFacts): ScoreComponent {
  // Code in another repository counts in part: it can't be checked here.
  const code = f.code ? 5 : f.linkedCode ? LINKED_CODE_POINTS : 0;
  const run = f.howToRun ? 5 : 0;
  const framework = f.framework ? 5 : 0;
  const found = [
    f.code
      ? "code in this repository"
      : f.linkedCode &&
        "code linked in another repository (not checked by Robotheca)",
    f.howToRun && "instructions to install or run it",
    // The framework's own name ("Arduino", "ROS 2"), not robot.yaml's key.
    f.framework && `built on ${frameworkName(f.framework)}`,
  ].filter(Boolean);
  return {
    key: "software",
    label: "Software",
    points: code + run + framework,
    max: 15,
    reason:
      (found.length
        ? `${found.join(", ")}.`
        : "No code in this repository or linked."
      ).replace(/^./, (c) => c.toUpperCase()) +
      (f.howToRun === null ? " The documents have not been read yet." : ""),
    hint: hints([
      // Say exactly what is missing: a framework counts as the framework,
      // not as the robot's own code (the owner, 2026-11-04: LeKiwi's tip
      // read as if its LeRobot link were missing).
      // Only LeRobot keeps robots' code in its own repository; a ROS or
      // Arduino robot's code lives elsewhere (the dry run, 2026-11-04).
      !code &&
        (f.framework
          ? `Link to this robot's own code${f.framework === "lerobot" ? " (its folder in the LeRobot repository, for example)" : ""}, or add it to this repository: ${frameworkName(f.framework)} counts as its framework, not as its code.`
          : "Link to your code, or add it to this repository."),
      f.howToRun === false &&
        "Explain in the README how to install and run the software.",
      !framework &&
        "Say which software framework it uses (ROS 2, LeRobot, Arduino…).",
    ]),
  };
}

function docs(f: ScoreFacts): ScoreComponent {
  const long = f.readme && f.readme.chars >= README_CHARS ? 5 : 0;
  const steps = f.buildSteps >= BUILD_STEPS ? 5 : 0;
  const pictures = f.readme && f.readme.pictures > 0 ? 5 : 0;
  return {
    key: "docs",
    label: "Documentation",
    points: long + steps + pictures,
    max: 15,
    reason: f.readme
      ? `README of ${f.readme.chars.toLocaleString("en")} characters with ${plural(f.readme.pictures, "picture", "pictures")}; ${plural(f.buildSteps, "build step", "build steps")}.`
      : `No README; ${plural(f.buildSteps, "build step", "build steps")}.`,
    hint: hints([
      !long &&
        `Write a README of at least ${README_CHARS.toLocaleString("en")} characters: what the robot does and how to build it.`,
      !steps && `Split the build into at least ${BUILD_STEPS} steps.`,
      !pictures && "Show the robot and its assembly in pictures in the README.",
    ]),
  };
}

function simulation(f: ScoreFacts): ScoreComponent {
  const base = { key: "simulation" as const, label: "Simulation", max: 5 };
  if (f.simulationFiles === 0) {
    return {
      ...base,
      points: 0,
      counted: false,
      reason: `No simulation files. ${NOT_COUNTED}`,
      hint: "Optional: add a simulation model (MuJoCo, Gazebo, Webots or Isaac).",
    };
  }
  return {
    ...base,
    points: 5,
    reason: `${plural(f.simulationFiles, "simulation file", "simulation files")} (MuJoCo, Gazebo, Webots or Isaac).`,
    hint: null,
  };
}

function licenses(f: ScoreFacts): ScoreComponent {
  const hardware = licensed(f.hardwareLicense) ? 5 : 0;
  const software = licensed(f.softwareLicense) ? 5 : 0;
  return {
    key: "licenses",
    label: "Licenses",
    points: hardware + software,
    max: 10,
    reason: `Hardware: ${hardware ? f.hardwareLicense : "no license"}; software: ${software ? f.softwareLicense : "no license"}.`,
    hint: hints([
      !hardware &&
        "Add a license for the hardware (e.g. CERN-OHL-S-2.0 or CC-BY-SA-4.0).",
      !software && "Add a license for the software (e.g. MIT or Apache-2.0).",
    ]),
  };
}

export function buildabilityScore(f: ScoreFacts): Buildability {
  const components = [
    cad(f),
    description(f),
    parts(f),
    software(f),
    docs(f),
    simulation(f),
    licenses(f),
  ];
  const closed = Math.min(
    CLOSED_PARTS_MAX,
    CLOSED_PART_POINTS * f.closedParts.length,
  );
  const counted = components.filter((c) => c.counted !== false);
  const sum = counted.reduce((n, c) => n + c.points, 0);
  const outOf = counted.reduce((n, c) => n + c.max, 0);
  const scaled = outOf === 100 ? sum : Math.round((100 * sum) / outOf);
  return {
    version: SCORE_VERSION,
    total: Math.max(0, scaled - closed),
    outOf,
    components,
    closedParts: {
      names: f.closedParts,
      points: -closed,
      hint: f.closedParts.length
        ? `Publish the design of ${f.closedParts.join(", ")}.`
        : null,
    },
  };
}

/** The part with the most points missing (highlighted on the page). */
export function weakest(score: Buildability): ScoreComponent | null {
  let worst: ScoreComponent | null = null;
  for (const c of score.components) {
    if (
      c.counted !== false &&
      c.points < c.max &&
      (!worst || c.max - c.points > worst.max - worst.points)
    ) {
      worst = c;
    }
  }
  return worst;
}
