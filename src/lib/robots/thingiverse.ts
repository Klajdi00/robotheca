// Designs published on Thingiverse (the pilot with Thingiverse /
// MyMiniFactory, the owner, 2026-11-05; docs/THINGIVERSE_PILOT.md): the
// page keeps Robotheca's full build information (guide, photos, parts
// list), but every file link and download goes straight to the design's
// page on Thingiverse. Matched by the creator's own GitHub repository, the
// page's source. Typed by hand from the owner's copy of the Thingiverse
// page: Robotheca never sends a request to thingiverse.com before it has
// their API key.

export interface ThingiverseDesign {
  /** The page's source, as Robot.sourceRepo writes it. */
  repo: string;
  thing: number;
  /** Its creator's name on Thingiverse, exactly as shown there. */
  creator: string;
  /** When Thingiverse says it was published. */
  published: string;
  /** The license as Thingiverse lists it, word for word. */
  license: string;
  /** The same in SPDX, as Thingiverse shows it. */
  licenseId: string;
  /** Whether the GitHub and Thingiverse names were shown to be one person. */
  sameCreator: boolean;
  /**
   * The original design the copy comes from, credited first on the page
   * (the owner, 2026-11-11), linked to its own folder at a pinned commit.
   */
  original?: {
    name: string;
    by: string;
    license: string;
    url: string;
  };
  /** Files only on Thingiverse: shown as placeholders until the API key. */
  onlyOnThingiverse: string[];
  /**
   * Its page answers at its address but stays out of Explore, search, the
   * sitemap and search engines (until the agreement with Thingiverse).
   */
  unlisted: boolean;
  readFrom: string;
}

export const THINGIVERSE_DESIGNS: ThingiverseDesign[] = [
  {
    repo: "https://github.com/ToolKnox/hawkridge-odri-solo8-open-quadruped-robot",
    thing: 7424257,
    creator: "TomKnox",
    published: "2026-10-19",
    license: "licensed under the BSD License",
    licenseId: "BSD-2-Clause",
    // GitHub: login ToolKnox, name "Tom", no link to Thingiverse in the
    // profile or the README (2026-11-05): not confirmed.
    sameCreator: false,
    // The owner, 2026-11-11: ODRI's original first, linked to its folder;
    // then TomKnox's copy on Thingiverse, then ToolKnox on GitHub. The
    // file and download links stay as they are (the pilot page).
    original: {
      name: "Solo-8 (Quadruped Robot 8dof v2)",
      by: "Felix Grimminger and the Open Dynamic Robot Initiative",
      license: "BSD-3-Clause",
      url: "https://github.com/open-dynamic-robot-initiative/open_robot_actuator_hardware/tree/66af1522b4fba0ec4a1d7790e66f5e4652208d30/mechanics/quadruped_robot_8dof_v2",
    },
    onlyOnThingiverse: [
      "Build guide (PDF)",
      "Parts list, BOM (PDF)",
      "32 STL files",
      "Thingiverse photos",
    ],
    // Live for the owner's presentation to Thingiverse (2026-11-05), not
    // listed until the agreement and their brand rules.
    unlisted: true,
    readFrom: "the owner's copy of thing:7424257, 2026-11-05",
  },
];

/**
 * Live since the owner's go of 2026-11-05 ("put the link live, I want to
 * present it to them"). False turns the pilot off again; THINGIVERSE_PILOT=1
 * then shows it on a local preview.
 */
export const THINGIVERSE_LIVE = true;

export function thingiversePilot(): boolean {
  return THINGIVERSE_LIVE || process.env.THINGIVERSE_PILOT === "1";
}

/** Repositories whose pages answer but are listed nowhere (unlisted). */
export function unlistedRepos(): string[] {
  return thingiversePilot()
    ? THINGIVERSE_DESIGNS.filter((d) => d.unlisted).map((d) => d.repo)
    : [];
}

/** The Thingiverse design a page is built from, if any (pilot only). */
export function thingiverseDesign(repo: string): ThingiverseDesign | undefined {
  if (!thingiversePilot()) return undefined;
  const url = repo.toLowerCase();
  return THINGIVERSE_DESIGNS.find((d) => d.repo.toLowerCase() === url);
}

export const thingUrl = (design: { thing: number }) =>
  `https://www.thingiverse.com/thing:${design.thing}`;
