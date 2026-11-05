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
  /** License files only in sub-folders: they cover their folders, not the robot. */
  | { code: "no_root_license" }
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
/** Licenses for designs, documents and media rather than code. */
const CONTENT_LICENSE = /^(CC-|CC0|CERN-OHL|TAPR-OHL|SHL-)/;
/** REUSE's license folder at the top: one file per license (Desktop Robot). */
const REUSE_FOLDER = /^LICENSES\/[^/]+$/i;
/** Words for the design files in a README's license line. */
const DESIGN_WORDS =
  /\b(cad|hardware|3d|mechanical|stl|step|pcb|design files?|models?|drawings?)\b/i;

/**
 * Whether the README ties a content license to the design files: a line
 * naming the license (or its file) and the CAD or hardware ("Documentation,
 * original CAD, photos and diagrams: [CC BY 4.0](LICENSE-docs.md)", OnesArm,
 * 2026-10-23). Read only next to the license files, never alone.
 */
function readmeGivesDesign(
  readme: string,
  file: { path: string; id: string },
): boolean {
  const id = new RegExp(
    file.id.replace(/[.+]/g, (c) => `\\${c}`).replace(/-/g, "[ -]?"),
    "i",
  );
  const name = file.path.split("/").pop()!.toLowerCase();
  return readme
    .split(/\r?\n/)
    .some(
      (line) =>
        DESIGN_WORDS.test(line) &&
        (id.test(line) || line.toLowerCase().includes(name)),
    );
}

/**
 * Bundled libraries (lib/, Drivers/, Middlewares/, third_party/…): their
 * license is theirs, never the robot's; shown as a note for their folder.
 */
const THIRD_PARTY_PATH =
  /(^|\/)(lib|libs|libraries|third[-_ ]?party|3rd[-_ ]?party|vendor|vendors|external|externals|deps|drivers|middlewares?|components|node_modules)\//i;

/**
 * Assign license files to the hardware and the software (the owner's rule,
 * 2026-10-06, applied fully on 2026-10-10): the license at the root of the
 * repository is the robot's; a sub-folder's own license only covers that
 * folder (a note), except a hardware or software license in its own folder
 * (hardware/LICENSE, firmware/LICENSE). Without any license at the root,
 * only such a folder at the top counts, and a repository whose licenses all
 * sit deeper has no license. A license that only fits hardware (CERN-OHL,
 * TAPR, Solderpad) goes to the hardware; one general license covers both.
 * REUSE's LICENSES/ folder counts as the root. A code license and a content
 * license kept in two root files (MIT + CC-BY-4.0, 2026-10-23) are split
 * when the README ties the content license to the design files: the code
 * gets the first, the hardware the second.
 */
export function assignLicenses(
  files: LicenseFile[],
  /** GitHub's own detection of the root license, used when the text is not recognised. */
  githubSpdx: string | null = null,
  /** The README, to read which root license covers the design files. */
  readme = "",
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
  // REUSE's LICENSES/ folder is the root's.
  const depth = (path: string) =>
    REUSE_FOLDER.test(path) ? 1 : path.split("/").length;
  const known = files.map((f) => {
    const id = f.id ?? (depth(f.path) === 1 && githubSpdx ? githubSpdx : null);
    return { ...f, id };
  });
  const hasRoot = known.some(
    (f) => depth(f.path) === 1 && !DOCS_PATH.test(f.path),
  );

  const hardware: typeof known = [];
  const software: typeof known = [];
  const general: typeof known = [];
  /** Sub-folder licenses: notes for their folder, never the robot's. */
  const notes: typeof known = [];
  /** Root documentation licenses that may also cover the design files. */
  const docsContent: Array<{ path: string; id: string }> = [];
  for (const f of known) {
    if (DOCS_PATH.test(f.path)) {
      if (depth(f.path) === 1 && f.id && CONTENT_LICENSE.test(f.id)) {
        docsContent.push({ path: f.path, id: f.id });
      }
      continue;
    }
    const atRoot = depth(f.path) === 1;
    if (!atRoot && THIRD_PARTY_PATH.test(f.path)) {
      notes.push(f);
      continue;
    }
    // The software role comes from the license's own folder or name, never
    // from a folder further up: a library's LICENSE deep inside firmware/
    // is that library's (MABEL's firmware/swerve_drive/sparkcan_py/LICENSE,
    // MIT, was read as the robot's software license over the root's
    // Apache-2.0, 2026-11-04). The hardware role still comes from any
    // folder of the path: a design license in hardware/robot/DIY EDITION/
    // is the hardware's (ProtoBot, checked on the live data that day).
    const parts = f.path.split("/");
    const name = parts.pop()!;
    const own = `${parts.at(-1) ?? ""}/${name}`;
    const role =
      (f.id && HARDWARE_LICENSE.test(f.id)) || HARDWARE_PATH.test(f.path)
        ? "hardware"
        : SOFTWARE_PATH.test(own)
          ? "software"
          : null;
    if (!atRoot && (!role || (!hasRoot && depth(f.path) > 2))) {
      notes.push(f);
      continue;
    }
    if (!f.id) {
      problems.push({ code: "unrecognised", path: f.path });
      continue;
    }
    (role === "hardware"
      ? hardware
      : role === "software"
        ? software
        : general
    ).push(f);
  }

  // A code license and a content license in two root files: split them when
  // the README ties the content license to the design files.
  if (hardware.length === 0 && readme) {
    const code = [...software, ...general].filter(
      (f) => f.id && !CONTENT_LICENSE.test(f.id),
    );
    const content = [
      ...general.filter((f) => f.id && CONTENT_LICENSE.test(f.id)),
      ...(general.some((f) => f.id && CONTENT_LICENSE.test(f.id))
        ? []
        : docsContent),
    ] as Array<{ path: string; id: string }>;
    const contentIds = new Set(content.map((f) => f.id));
    const codeIds = new Set(code.map((f) => f.id));
    if (
      contentIds.size === 1 &&
      codeIds.size === 1 &&
      content.some((f) => readmeGivesDesign(readme, f))
    ) {
      hardware.push(...content.map((f) => ({ ...f, id: f.id })));
      const kept = general.filter((f) => !contentIds.has(f.id!));
      general.length = 0;
      general.push(...kept);
    }
  }

  const rootIds = new Set(general.map((f) => f.id));
  const folders: FolderLicense[] = notes
    .filter((f) => f.id && !rootIds.has(f.id))
    .map((f) => ({
      folder: f.path.split("/").slice(0, -1).join("/"),
      path: f.path,
      id: f.id!,
    }));

  // Nothing applies to the robot: its licenses all cover sub-folders.
  if (
    hardware.length + software.length + general.length === 0 &&
    problems.length === 0
  ) {
    return {
      hardware: null,
      software: null,
      problems: [{ code: "no_root_license" }],
      files: known,
      ...(folders.length > 0 && { folders }),
    };
  }

  const finding = (
    role: "hardware" | "software",
    own: typeof known,
    other: typeof known,
  ): LicenseFinding | null => {
    // A role without its own file takes the general license; failing that,
    // the root license of the other role covers the whole repository.
    const chosen =
      own.length > 0
        ? own
        : general.length > 0
          ? general
          : other.filter((f) => depth(f.path) === 1);
    const ids = [...new Set(chosen.map((f) => f.id!))];
    if (ids.length === 0) return null;
    if (ids.length > 1) {
      problems.push({ code: "several", role, ids });
      return null;
    }
    return { expression: ids[0], files: chosen.map((f) => f.path) };
  };

  return {
    hardware: finding("hardware", hardware, software),
    software: finding("software", software, hardware),
    problems,
    files: known,
    ...(folders.length > 0 && { folders }),
  };
}
