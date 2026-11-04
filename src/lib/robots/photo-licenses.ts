// The license of a robot's photo (the owner, 2026-10-25: "each photo
// credited with its own license"). Images in a repository are design
// documentation, so the hardware license covers them, unless the creator
// gives a folder its own license: those notices are read by hand and
// listed here, with where they were read.

export interface PhotoLicenseNote {
  /** The repository, as Robot.sourceRepo writes it. */
  repo: string;
  /** A folder ("assets/") or one file, from the repository's root. */
  folder: string;
  /** SPDX expression. */
  license: string;
  /** Where the creator says so. */
  source: string;
}

export const PHOTO_LICENSE_NOTES: PhotoLicenseNote[] = [
  {
    repo: "https://github.com/Roboparty/roboto_origin",
    folder: "assets/",
    license: "GPL-3.0-only",
    source:
      "LICENSES.md at c71fd92: RoboParty-authored material in assets/ is GPL-3.0-only (read 2026-10-25)",
  },
  {
    repo: "https://github.com/robotmabel/open_mabel",
    folder: ".github/media/",
    license: "CC-BY-4.0",
    source:
      "NOTICE at 448a2af: “Documentation, photographs and illustrations are licensed under CC BY 4.0 (see LICENSE-DOCS.txt)” (read 2026-11-05)",
  },
];

/** The photo's license, and where it was read. */
export function photoLicense(
  robot: { sourceRepo: string; hardwareLicense: string },
  path: string,
): { license: string; source: string } {
  const note = PHOTO_LICENSE_NOTES.find(
    (n) =>
      n.repo.toLowerCase() === robot.sourceRepo.toLowerCase() &&
      (n.folder.endsWith("/") ? path.startsWith(n.folder) : path === n.folder),
  );
  return note
    ? { license: note.license, source: note.source }
    : {
        license: robot.hardwareLicense,
        source: "The robot's hardware license (no notice of its own)",
      };
}
