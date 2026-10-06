import { formatSpdx, parseSpdx } from "@/lib/licenses";

// Which licenses a repository's license files state, for the hardware and
// for the software. Deterministic: exact phrases of the license texts (or an
// SPDX-License-Identifier line), never a guess. Suggestions may only use
// what this finds; owners may choose a license themselves.

export interface LicenseFile {
  path: string;
  /** SPDX id, or null when the text is not recognised. */
  id: string | null;
}

export interface LicenseFinding {
  expression: string;
  /** The license file(s) it comes from. */
  files: string[];
}

/** A sub-folder with its own license, not the robot's (decided 2026-10-06). */
export interface FolderLicense {
  folder: string;
  path: string;
  id: string;
}

export interface FoundLicenses {
  hardware: LicenseFinding | null;
  software: LicenseFinding | null;
  /** Why the licenses are unclear, if they are (codes for the UI). */
  problems: LicenseProblem[];
  files: LicenseFile[];
  /**
   * License files in sub-folders that differ from the robot's: the root
   * LICENSE applies to the robot, these only to their folder (shown as notes).
   */
  folders?: FolderLicense[];
}

export type LicenseProblem =
  | { code: "no_license_file" }
  | { code: "unrecognised"; path: string }
  | { code: "several"; role: "hardware" | "software"; ids: string[] };

const PHRASES: Array<[RegExp, string]> = [
  [
    /cern open hardware licen[cs]e version 2 - strongly reciprocal/,
    "CERN-OHL-S-2.0",
  ],
  [
    /cern open hardware licen[cs]e version 2 - weakly reciprocal/,
    "CERN-OHL-W-2.0",
  ],
  [/cern open hardware licen[cs]e version 2 - permissive/, "CERN-OHL-P-2.0"],
  [/cern ohl v\.? ?1\.2|cern open hardware licen[cs]e v1\.2/, "CERN-OHL-1.2"],
  [/tapr open hardware licen[cs]e/, "TAPR-OHL-1.0"],
  [/solderpad hardware licen[cs]e,? version 2\.1/, "SHL-2.1"],
  [/solderpad hardware licen[cs]e,? version 0\.51/, "SHL-0.51"],
  [
    /attribution-noncommercial-sharealike 4\.0 international/,
    "CC-BY-NC-SA-4.0",
  ],
  [
    /attribution-noncommercial-noderivatives 4\.0 international/,
    "CC-BY-NC-ND-4.0",
  ],
  [/attribution-noncommercial 4\.0 international/, "CC-BY-NC-4.0"],
  [/attribution-noderivatives 4\.0 international/, "CC-BY-ND-4.0"],
  [/attribution-sharealike 4\.0 international/, "CC-BY-SA-4.0"],
  [/attribution 4\.0 international/, "CC-BY-4.0"],
  [/attribution-noncommercial-sharealike 3\.0 unported/, "CC-BY-NC-SA-3.0"],
  [/attribution-sharealike 3\.0 unported/, "CC-BY-SA-3.0"],
  [/attribution 3\.0 unported/, "CC-BY-3.0"],
  [/cc0 1\.0 universal/, "CC0-1.0"],
  [/gnu affero general public license\s+version 3/, "AGPL-3.0-only"],
  [/gnu lesser general public license\s+version 3/, "LGPL-3.0-only"],
  [/gnu lesser general public license\s+version 2\.1/, "LGPL-2.1-only"],
  [/gnu general public license\s+version 3/, "GPL-3.0-only"],
  [/gnu general public license\s+version 2/, "GPL-2.0-only"],
  [/apache license\s+version 2\.0/, "Apache-2.0"],
  [/mozilla public license,? version 2\.0/, "MPL-2.0"],
  [/eclipse public license - v 2\.0/, "EPL-2.0"],
  [
    /this is free and unencumbered software released into the public domain/,
    "Unlicense",
  ],
  [
    /permission to use, copy, modify, and\/or distribute this software for any purpose with or without fee is hereby granted/,
    "ISC",
  ],
];

/** The license a license file's text states, or null. */
export function identifyLicenseText(text: string): string | null {
  const spdx = text.match(
    /SPDX-License-Identifier:\s*([^\s*/#]+(?:[ \t]+(?:AND|OR|WITH)[ \t]+[^\s*/#]+)*)/,
  );
  if (spdx) {
    const parsed = parseSpdx(spdx[1]);
    if (parsed) return formatSpdx(parsed);
  }
  const t = text.toLowerCase().replace(/\s+/g, " ");
  for (const [re, id] of PHRASES) if (re.test(t)) return id;
  if (
    t.includes(
      "permission is hereby granted, free of charge, to any person obtaining a copy",
    )
  ) {
    return t.includes(
      "the above copyright notice and this permission notice shall be included",
    )
      ? "MIT"
      : "MIT-0";
  }
  if (
    t.includes(
      "redistribution and use in source and binary forms, with or without modification",
    )
  ) {
    return t.includes("neither the name of") ? "BSD-3-Clause" : "BSD-2-Clause";
  }
  return null;
}

const HARDWARE_PATH =
  /(^|\/|[-_.])(hardware|hw|cad|mechanical|mechanics|stl|3d|pcb|electronics|kicad|cern|ohl)([-_./]|$)/i;
const SOFTWARE_PATH =
  /(^|\/|[-_.])(software|sw|firmware|src|code|ros2?|lerobot)([-_./]|$)/i;
const DOCS_PATH = /(^|\/|[-_.])(docs?|documentation)([-_./]|$)/i;
const HARDWARE_LICENSE = /^(CERN-OHL|TAPR-OHL|SHL-)/;

/**
 * Assign license files to the hardware and the software. A license that only
 * fits hardware (CERN-OHL, TAPR, Solderpad) goes to the hardware; files in
 * hardware or software folders go there; one general license covers both.
 */
export function assignLicenses(
  files: LicenseFile[],
  /** GitHub's own detection of the root license, used when the text is not recognised. */
  githubSpdx: string | null = null,
): FoundLicenses {
  const problems: LicenseProblem[] = [];
  if (files.length === 0) {
    return {
      hardware: null,
      software: null,
      problems: [{ code: "no_license_file" }],
      files,
    };
  }
  const known = files.map((f) => {
    const isRoot = !f.path.includes("/");
    const id = f.id ?? (isRoot && githubSpdx ? githubSpdx : null);
    if (!id) problems.push({ code: "unrecognised", path: f.path });
    return { ...f, id };
  });

  const hardware: typeof known = [];
  const software: typeof known = [];
  const general: typeof known = [];
  for (const f of known) {
    if (!f.id || DOCS_PATH.test(f.path)) continue;
    const name = f.path.split("/").pop()!;
    if (
      HARDWARE_LICENSE.test(f.id) ||
      HARDWARE_PATH.test(f.path) ||
      HARDWARE_PATH.test(name)
    ) {
      hardware.push(f);
    } else if (SOFTWARE_PATH.test(f.path) || SOFTWARE_PATH.test(name)) {
      software.push(f);
    } else {
      general.push(f);
    }
  }

  // General license files that disagree: the one at the root applies to the
  // robot, the others to their own folder. Several at the root (dual
  // licensing) stay unclear.
  const rootOnes = general.filter((f) => !f.path.includes("/"));
  const rootIds = new Set(rootOnes.map((f) => f.id));
  const generalIds = new Set(general.map((f) => f.id));
  const rootWins = generalIds.size > 1 && rootIds.size === 1;
  const robotWide = rootWins ? rootOnes : general;
  const folders: FolderLicense[] = rootWins
    ? general
        .filter((f) => f.path.includes("/") && !rootIds.has(f.id))
        .map((f) => ({
          folder: f.path.split("/").slice(0, -1).join("/"),
          path: f.path,
          id: f.id!,
        }))
    : [];

  const finding = (
    role: "hardware" | "software",
    own: typeof known,
  ): LicenseFinding | null => {
    const chosen = own.length > 0 ? own : robotWide;
    const ids = [...new Set(chosen.map((f) => f.id!))];
    if (ids.length === 0) return null;
    if (ids.length > 1) {
      problems.push({ code: "several", role, ids });
      return null;
    }
    return { expression: ids[0], files: chosen.map((f) => f.path) };
  };

  return {
    hardware: finding("hardware", hardware),
    software: finding("software", software),
    problems,
    files: known,
    ...(folders.length > 0 && { folders }),
  };
}
