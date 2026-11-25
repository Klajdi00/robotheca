import { type Analysis, fileSummary } from "@/lib/import/analyse";
import { classifyLicense } from "@/lib/licenses/classify";
import { NO_LICENCE } from "./hardware";

// What the scout found in a candidate's repository (docs/SCOUT_PLAN.md):
// the import's own reader (analyseRepo, no AI) at the default branch's
// commit, summed up for the survey queue. Licences come from the licence
// files only, never GitHub's badge; a non-commercial one is labelled. Pure:
// the run and the tests use it.

export interface ScoutFound {
  /** The commit the files were read at. */
  commit: string;
  /** One line per kind of file (the import's "Files we found"). */
  files: string[];
  hardware: string | null;
  software: string | null;
  /** Why the licences are unclear, in plain words; empty when clear. */
  licenseProblems: string[];
  /** A licence forbids commercial use (CC BY-NC…, PolyForm Noncommercial). */
  nonCommercial: boolean;
  /** The first photo candidate, a path at that commit (not looked at yet). */
  photo: string | null;
  partsList: string | null;
  robothecaYaml: "valid" | "invalid" | null;
}

const PROBLEM: Record<
  Analysis["licenses"]["problems"][number]["code"],
  string
> = {
  no_license_file: "no licence file",
  no_root_license: "licence files only in sub-folders",
  unrecognised: "a licence text not recognised",
  several: "several licences for one part",
};

export function scoutFound(analysis: Analysis): ScoutFound {
  const { licenses } = analysis;
  const hardware = licenses.hardware?.expression ?? null;
  const software = licenses.software?.expression ?? null;
  const nonCommercial = [hardware, software].some(
    (e) => e !== null && classifyLicense(e).commercialUse === "NO",
  );
  return {
    commit: analysis.commitSha,
    files: fileSummary(analysis),
    hardware,
    software,
    licenseProblems: [
      ...new Set(licenses.problems.map((p) => PROBLEM[p.code])),
    ],
    nonCommercial,
    photo: analysis.found.images[0] ?? null,
    partsList: analysis.bom?.path ?? null,
    robothecaYaml: analysis.robotYaml
      ? analysis.robotYaml.ok
        ? "valid"
        : "invalid"
      : null,
  };
}

/**
 * The candidate's licence line on /admin/survey: "hardware / software",
 * "Non-commercial" when it applies, "?" for a part without a licence.
 */
export function licenseLine(found: ScoutFound): string {
  // No licence file at all: the scout's own words (hardware.ts NO_LICENCE),
  // so the find stays in "ask the creator" after its files are read.
  if (!found.hardware && !found.software) return NO_LICENCE;
  const hw = found.hardware ?? "?";
  const sw = found.software ?? "?";
  const both = hw === sw ? hw : `${hw} / ${sw}`;
  return [both, found.nonCommercial && "Non-commercial"]
    .filter(Boolean)
    .join(" · ")
    .slice(0, 200);
}

/** What was found, as the candidate's notes read it. */
export function foundText(found: ScoutFound): string {
  const parts = [
    `Read at ${found.commit.slice(0, 7)}.`,
    found.files.length
      ? `Found: ${found.files.join("; ")}.`
      : "No robot files found.",
    found.licenseProblems.length
      ? `Licence unclear: ${found.licenseProblems.join(", ")}.`
      : "",
    found.nonCommercial ? "Non-commercial licence." : "",
    found.robothecaYaml === "valid"
      ? "Has a valid robotheca.yaml."
      : found.robothecaYaml === "invalid"
        ? "Has a robotheca.yaml with errors."
        : "",
    found.photo
      ? `Photo candidate (not looked at): ${found.photo}.`
      : "No photo found.",
  ];
  return parts.filter(Boolean).join(" ");
}
