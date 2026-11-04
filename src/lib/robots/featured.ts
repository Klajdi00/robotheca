import { classifyLicense } from "@/lib/licenses";
import { previewAllowed } from "@/lib/model/plan";
import { isFile, type TreeEntry } from "./repo-files";
import { isPhotoPath } from "./photos";

// The featured robot at the top of the home page (the owner, 2026-10-25):
// an admin picks up to 3 robots on /admin/featured, never automatically,
// and the home page shows one each week in turn. A robot is featured only
// when its licenses are known, its photo may be shown, it has a parts list
// or build steps, and it is not a weapon or a fighting robot. The rules are
// checked when it is picked and again each time the home page shows it.

export const MAX_FEATURED = 3;
const WEEK = 7 * 24 * 60 * 60 * 1000;
/** A Monday, 00:00 UTC: a new week starts then (the owner, 2026-10-25). */
const A_MONDAY = Date.UTC(1970, 0, 5);
export const ALT_MIN = 20;
export const ALT_MAX = 250;

/** The weeks since a Monday of 1970: the same number all week long. */
export function weekIndex(now: Date): number {
  return Math.floor((now.getTime() - A_MONDAY) / WEEK);
}

/** The Monday, 00:00 UTC, that starts a week. */
export function weekStart(index: number): Date {
  return new Date(A_MONDAY + index * WEEK);
}

/** This week's pick: the picks take turns, in their order. */
export function featuredThisWeek<T>(picks: T[], now: Date): T | null {
  if (picks.length === 0) return null;
  return picks[weekIndex(now) % picks.length];
}

/** This week and the next ones, for the admin page. */
export function featuredSchedule<T>(
  picks: T[],
  now: Date,
  weeks = 4,
): Array<{ start: Date; pick: T }> {
  if (picks.length === 0) return [];
  const first = weekIndex(now);
  return Array.from({ length: weeks }, (_, i) => ({
    start: weekStart(first + i),
    pick: picks[(first + i) % picks.length],
  }));
}

// Weapons and fighting robots are never featured (the owner, 2026-10-25:
// fighting-sport robots too). A word scan of the 475 published robots
// found 2 fighting robots (holy-guacamole's spinning "weapon", combat-robot)
// and false alarms (a bomb-disposal rescue robot, mini-sumo, a RoboMaster
// board): strong words block, others ask the admin for a note, and the
// admin always confirms.
const WEAPON =
  /\b(?:weapons?|combat|battle ?bots?|antweight|beetleweight|meltybrain|firearms?|rifles?|turrets?|missiles?|flamethrowers?|blasters?)\b|(?<!(?:glue|heat|hot-glue|nail|spray) )\bguns?\b|武器|战斗机器人|格斗机器人|对战机器人/i;
const LOOK =
  /\b(?:bombs?|sumo|robomaster|military|armou?r|explosives?|tanks?|launchers?|shoots?|shooting|projectiles?|defen[cs]e|security|patrol)\b|对抗|射击/i;

/** The words that block or ask for a look, as they are written. */
export function weaponWords(text: string): { block: string[]; look: string[] } {
  const found = (re: RegExp) => [
    ...new Set(
      [...text.matchAll(new RegExp(re.source, "gi"))].map((m) =>
        m[0].toLowerCase(),
      ),
    ),
  ];
  return { block: found(WEAPON), look: found(LOOK) };
}

/** What the rules read about a robot. */
export interface FeaturedRobotFacts {
  name: string;
  summary: string;
  labels: string[];
  status: string;
  localOnly: boolean;
  sourcePlatform: string;
  sourceRef: string;
  hardwareLicense: string;
  softwareLicense: string;
  commercialUse: "YES" | "NO" | "UNKNOWN";
  previewOptOut: boolean;
  repoTree: unknown;
  /** Counts of its parts list's lines and of its build steps. */
  bomItems: number;
  buildSteps: number;
}

/** The photo chosen for the card, and what the admin wrote about it. */
export interface FeaturedPhotoFacts {
  path: string;
  /** The commit it was chosen at. */
  ref: string;
  width: number;
  height: number;
  alt: string;
  /** The photo's own license (SPDX). */
  license: string;
}

export interface Eligibility {
  ok: boolean;
  /** Why it cannot be featured, each in plain words. */
  reasons: string[];
  /** What the admin should look at before saving (a note is needed). */
  warnings: string[];
}

/** A license Robotheca read and recognises: not NONE, not unknown. */
export function licenseKnown(license: string): boolean {
  const c = classifyLicense(license);
  return (
    c.expression !== null &&
    c.reason !== "missing" &&
    c.reason !== "unknown_license" &&
    c.reason !== "invalid_expression" &&
    c.reason !== "unknown_exception"
  );
}

/** The rules about the robot itself, before any photo is chosen. */
export function robotEligibility(robot: FeaturedRobotFacts): Eligibility {
  const reasons: string[] = [];
  const warnings: string[] = [];
  if (robot.status !== "PUBLISHED" || robot.localOnly) {
    reasons.push("It is not published.");
  }
  if (robot.sourcePlatform !== "GITHUB") {
    reasons.push(
      "Its files are not on GitHub, so Robotheca has no photo file to show.",
    );
  }
  if (!licenseKnown(robot.hardwareLicense)) {
    reasons.push(`Its hardware license is unknown (${robot.hardwareLicense}).`);
  }
  if (!licenseKnown(robot.softwareLicense)) {
    reasons.push(`Its software license is unknown (${robot.softwareLicense}).`);
  }
  if (!previewAllowed(robot)) {
    reasons.push(
      robot.previewOptOut
        ? "Its creator asked Robotheca not to show previews."
        : "Its licenses do not allow commercial use, so Robotheca shows no photo of it.",
    );
  }
  if (robot.bomItems === 0 && robot.buildSteps === 0) {
    reasons.push("It has no parts list and no build steps.");
  }
  const words = weaponWords(
    [robot.name, robot.summary, ...robot.labels].join(" "),
  );
  for (const word of words.block) {
    reasons.push(
      `Its name or description says “${word}”: weapons and fighting robots are never featured.`,
    );
  }
  for (const word of words.look) {
    warnings.push(
      `Its name or description says “${word}”: check it is not a weapon or a fighting robot, and write why in the note.`,
    );
  }
  return { ok: reasons.length === 0, reasons, warnings };
}

/** The rules about the chosen photo. */
export function photoReasons(
  robot: FeaturedRobotFacts,
  photo: FeaturedPhotoFacts,
): string[] {
  const reasons: string[] = [];
  const tree = Array.isArray(robot.repoTree)
    ? (robot.repoTree as TreeEntry[])
    : [];
  if (photo.ref !== robot.sourceRef) {
    reasons.push(
      "The robot was pinned to a newer commit since the photo was chosen: choose the photo again.",
    );
  } else if (!isFile(tree, photo.path)) {
    reasons.push("The photo is not in the repository at the pinned commit.");
  }
  if (!isPhotoPath(photo.path) || /\.gif$/i.test(photo.path)) {
    reasons.push(
      "The photo must be a JPEG, PNG or WebP file (no GIF: too heavy for the home page).",
    );
  }
  const license = classifyLicense(photo.license);
  if (!licenseKnown(photo.license)) {
    reasons.push(
      `The photo's license is unknown (${photo.license || "none"}).`,
    );
  } else if (license.commercialUse !== "YES") {
    reasons.push(
      `The photo's license (${license.expression}) does not allow commercial use, so Robotheca may not show it.`,
    );
  }
  if (!(photo.width > 0 && photo.height > 0)) {
    reasons.push("The photo's size could not be read.");
  }
  const alt = photo.alt.trim();
  if (alt.length < ALT_MIN || alt.length > ALT_MAX) {
    reasons.push(
      `Describe what the photo shows in ${ALT_MIN} to ${ALT_MAX} characters.`,
    );
  }
  return reasons;
}

/** Every rule: the robot's and its photo's. */
export function featuredEligibility(
  robot: FeaturedRobotFacts,
  photo: FeaturedPhotoFacts,
): Eligibility {
  const own = robotEligibility(robot);
  const reasons = [...own.reasons, ...photoReasons(robot, photo)];
  return { ok: reasons.length === 0, reasons, warnings: own.warnings };
}

/**
 * The robot an admin typed on /admin/featured: its slug in any
 * capitalisation and with stray spaces, or its full robotheca.org address
 * (the owner, 2026-11-04: "LeKiwi" was refused).
 */
export function typedSlug(input: string): string {
  let text = input.trim();
  try {
    text = decodeURIComponent(text);
  } catch {
    // Kept as typed.
  }
  return text
    .replace(/^[a-z]+:\/\//i, "")
    .replace(/^(www\.)?robotheca\.org/i, "")
    .replace(/[?#].*$/, "")
    .replace(/^.*\/robots\//i, "")
    .replace(/^\/+/, "")
    .replace(/\/.*$/, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
}
