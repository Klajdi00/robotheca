// Step-by-step guides (docs/GUIDES_PLAN.md): what is written, checked and
// stored in RobotGuide. Pure types and shapes, no database.

/** A table of the original, kept as a table, cells copied exactly. */
export interface GuideTable {
  caption: string;
  header: string[];
  rows: string[][];
}

export interface GuideStep {
  title: string;
  /** Only when the original states one, else "". */
  time: string;
  needs: string[];
  actions: string[];
  /** What the builder types or runs; the label names the option or system. */
  commands: Array<{ label: string; code: string }>;
  /** Sample output the original shows, never something to run. */
  expected: Array<{ label: string; text: string }>;
  tables: GuideTable[];
  warnings: string[];
  /** Addresses of pictures and videos, as the original gives them. */
  media: string[];
  /**
   * Each picture's caption in the original ("Figure 3.18: 5V regulator
   * headers installed"), by its place in `media`; "" when it has none.
   * Put back by hand (the owner, 2026-11-04: the JPL rover's figures).
   */
  captions?: string[];
}

export const DIFFERENCE_KINDS = [
  "missing",
  "changed",
  "added",
  "strength",
  "order",
  "media",
  "meaning",
] as const;
export type DifferenceKind = (typeof DIFFERENCE_KINDS)[number];

/** One difference the second check found between a section and its steps. */
export interface GuideDifference {
  /** 1-based within the section's steps; 0 when it is in none. */
  step: number;
  kind: DifferenceKind;
  original: string;
  adapted: string;
  changesFact: boolean;
  note: string;
  /**
   * A person read the source and found the point wrong (the owner,
   * 2026-11-06): who, when, why, and the source line that shows it. It
   * then no longer blocks publishing, and /admin/guides shows the check.
   */
  checked?: { by: string; at: string; why: string; source: string };
}

/** The code check of one section: what the steps lost, added or changed. */
export interface CodeCheck {
  /** Tokens holding a digit (12V, M3x6mm, so101_follower) in the steps only. */
  added: string[];
  /** The same, in the original only. */
  missing: string[];
  /** Commands, output or table cells not copied exactly. */
  notExact: string[];
  /** Picture and video addresses not in the original. */
  badMedia: string[];
  /** Picture and video addresses of the original left out. */
  lostMedia: string[];
  /** Words that make an instruction stronger or weaker, in the steps only. */
  strength: string[];
}

/** A file the guide is written from, pinned to a commit. */
export interface GuideSource {
  repo: string;
  sha: string;
  path: string;
  /** Its licence, read from the repository's own licence files. */
  licence: string;
  shareAlike: boolean;
}

/** One original section and what was written from it. */
export interface GuideSection {
  source: number;
  heading: string;
  firstLine: number;
  lastLine: number;
  /** The original at the pinned commit, on GitHub, those lines. */
  link: string;
  /** The text the steps were written from (relative links resolved). */
  original: string;
  /** The parts table was left out: the robot page shows it as "What to buy". */
  partsTable: boolean;
  steps: GuideStep[];
  code: CodeCheck;
  differences: GuideDifference[];
  /** Fix rounds run (0 when the first version had no problem). */
  rounds: number;
  /** Links of the original that could not be found in the repository. */
  unresolvedLinks: string[];
}

/** docs/guides/<robot>.json: which files and sections a guide comes from. */
export interface GuideSpec {
  robot: string;
  sources: Array<{
    repo: string;
    /** A full commit SHA; for the robot's own repository, its pinned commit. */
    ref: string;
    path: string;
    sections: Array<{
      /** The heading line the section starts at, as written ("## Calibrate"). */
      from: string;
      /** The heading line of the next section, not included; null: to the end. */
      to: string | null;
      /** The parts table is the page's "What to buy": not rewritten. */
      partsTable?: boolean;
    }>;
  }>;
}
