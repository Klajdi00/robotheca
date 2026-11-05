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
  /**
   * The photo's real authors, when it is not the repository owner's own
   * (a remix that reuses its original's photo): credited by name, with the
   * original file.
   */
  author?: { name: string; url: string; original: string };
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
    // The Thingiverse pilot (local only, 2026-11-05): the remix's cover is
    // the original Solo-8 photo, resized.
    repo: "https://github.com/ToolKnox/hawkridge-odri-solo8-open-quadruped-robot",
    folder: "images/cover.jpg",
    license: "BSD-3-Clause",
    source:
      "the original Solo-8 photo, open_robot_actuator_hardware mechanics/quadruped_robot_8dof_v2/images/solo8_v2_3.jpg at 66af152, resized in the remix; the remix's LICENSE is the original's (read 2026-11-05)",
    author: {
      name: "Felix Grimminger and the Open Dynamic Robot Initiative",
      url: "https://github.com/open-dynamic-robot-initiative/open_robot_actuator_hardware",
      original:
        "https://github.com/open-dynamic-robot-initiative/open_robot_actuator_hardware/blob/66af1522b4fba0ec4a1d7790e66f5e4652208d30/mechanics/quadruped_robot_8dof_v2/images/solo8_v2_3.jpg",
    },
  },
  {
    repo: "https://github.com/robotmabel/open_mabel",
    folder: ".github/media/",
    license: "CC-BY-4.0",
    source:
      "NOTICE at 448a2af: “Documentation, photographs and illustrations are licensed under CC BY 4.0 (see LICENSE-DOCS.txt)” (read 2026-11-04)",
  },
];

/** The photo's license, and where it was read. */
export function photoLicense(
  robot: { sourceRepo: string; hardwareLicense: string },
  path: string,
): { license: string; source: string; author?: PhotoLicenseNote["author"] } {
  const note = PHOTO_LICENSE_NOTES.find(
    (n) =>
      n.repo.toLowerCase() === robot.sourceRepo.toLowerCase() &&
      (n.folder.endsWith("/") ? path.startsWith(n.folder) : path === n.folder),
  );
  return note
    ? { license: note.license, source: note.source, author: note.author }
    : {
        license: robot.hardwareLicense,
        source: "The robot's hardware license (no notice of its own)",
      };
}
