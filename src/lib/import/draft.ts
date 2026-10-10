import { formatSpdx, parseSpdx } from "@/lib/licenses";
import type { LlmProvider, LlmUsage } from "@/lib/llm";
import type { CustomLicenses } from "@/lib/licenses/custom";
import type { RobotYaml } from "@/lib/robot-yaml";
import { type Analysis, fileSummary } from "./analyse";
import { prefillWithLlm } from "./prefill";
import type { ImportKind } from "./rights";

// Step 3 of the import: the robot card. From robot.yaml when the repository
// has one (the creator's own words, no AI); otherwise from the files found
// plus, when an LLM is set up, a pre-fill flagged "Please check".

/** robot.yaml fields being edited (source and format_version come at publish). */
/**
 * The robot card being prepared; customLicenses (licenses an admin read by
 * hand, never in robot.yaml) goes to the robot on publishing.
 */
export type Draft = Omit<Partial<RobotYaml>, "format_version" | "source"> & {
  customLicenses?: CustomLicenses;
};

export interface DraftResult {
  draft: Draft;
  aiFields: string[];
  /** Values the model gave that the README does not state. */
  dropped: string[];
  from: "robot.yaml" | "llm" | "files";
  usage: LlmUsage | null;
  /** Why the automatic fill-in did not run or failed. */
  llmNote: string | null;
}

const folder = (path: string | undefined) => (path ? `${path}/` : undefined);

/** Files and licenses, read from the repository itself (never guessed). */
export function filesDraft(analysis: Analysis): Draft {
  const { found } = analysis;
  const urdf = analysis.urdfs.find((u) => !u.error)?.path;
  const files: NonNullable<Draft["files"]> = {
    ...(urdf && { urdf }),
    ...(found.partsFolders[0]?.path && {
      parts_3d: folder(found.partsFolders[0].path),
    }),
    ...(found.cad.count > 0 &&
      found.cad.path && { cad: folder(found.cad.path) }),
    ...(found.electronics.count > 0 &&
      found.electronics.path && {
        electronics: folder(found.electronics.path),
      }),
    ...(analysis.bom && { bom: analysis.bom.path }),
    ...(found.docs && { docs: folder(found.docs) }),
    ...(found.images.length > 0 && { images: [found.images[0]] }),
  };
  return {
    files,
    license: {
      hardware: analysis.licenses.hardware?.expression ?? "",
      software: analysis.licenses.software?.expression ?? "",
    },
  };
}

export async function buildDraft(options: {
  analysis: Analysis;
  readmeText: string;
  kind: ImportKind;
  llm: LlmProvider | null;
  /** False when a limit on AI fill-ins is reached. */
  llmAllowed: boolean;
}): Promise<DraftResult> {
  const { analysis, kind } = options;
  const base = filesDraft(analysis);

  if (analysis.robotYaml?.ok) {
    const {
      format_version: _v,
      source: _s,
      ...robot
    } = analysis.robotYaml.robot;
    return {
      // A suggestion takes its licenses from the license files only.
      draft:
        kind === "SUGGESTION" ? { ...robot, license: base.license } : robot,
      aiFields: [],
      dropped: [],
      from: "robot.yaml",
      usage: null,
      llmNote: null,
    };
  }

  const empty = (llmNote: string | null): DraftResult => ({
    draft: base,
    aiFields: [],
    dropped: [],
    from: "files",
    usage: null,
    llmNote,
  });
  if (!options.llm) return empty("Automatic fill-in is not set up.");
  if (!options.llmAllowed) {
    return empty(
      "The daily limit for automatic fill-ins is reached. Please fill in the card yourself.",
    );
  }
  if (!options.readmeText.trim())
    return empty("The repository has no README to read.");

  try {
    const result = await prefillWithLlm(options.llm, {
      repository: `github.com/${analysis.repo.owner}/${analysis.repo.name}`,
      description: analysis.repo.description,
      readme: options.readmeText,
      files: fileSummary(analysis),
    });
    return {
      // Files and licenses always come from the repository, never the model.
      draft: { ...result.draft, ...base },
      aiFields: result.aiFields,
      dropped: result.dropped,
      from: "llm",
      usage: result.usage,
      llmNote: null,
    };
  } catch {
    return empty(
      "Automatic fill-in did not work this time. Please fill in the card yourself.",
    );
  }
}

const canonical = (expression: string | undefined) => {
  const node = expression ? parseSpdx(expression) : null;
  return node ? formatSpdx(node) : null;
};

export type LicenseSource =
  { from: "file"; path: string } | { from: "robot.yaml" } | { from: "creator" };

/** Where a published license comes from, shown on the robot page. */
export function licenseSource(
  role: "hardware" | "software",
  expression: string,
  analysis: Analysis,
): LicenseSource {
  const value = canonical(expression);
  const found = analysis.licenses[role];
  if (found && canonical(found.expression) === value) {
    return { from: "file", path: found.files[0] };
  }
  if (
    analysis.robotYaml?.ok &&
    canonical(analysis.robotYaml.robot.license[role]) === value
  ) {
    return { from: "robot.yaml" };
  }
  return { from: "creator" };
}

export type SuggestionBlocker =
  | { code: "license_unclear" }
  | {
      code: "robot_yaml_license_differs";
      role: "hardware" | "software";
      yaml: string;
      files: string;
    };

/** The repository has no license file at all (nothing else unclear). */
export function hasNoLicense(analysis: Analysis): boolean {
  const { problems } = analysis.licenses;
  return (
    problems.length === 1 &&
    (problems[0].code === "no_license_file" ||
      problems[0].code === "no_root_license")
  );
}

/**
 * Why a suggestion cannot be submitted (its licenses must be clear from the
 * files). Robotheca's own suggestions (Phase 7) may have no license at all:
 * they are published as "No license: all rights reserved" (NONE).
 */
export function suggestionBlockers(
  analysis: Analysis,
  options: { allowNoLicense?: boolean } = {},
): SuggestionBlocker[] {
  const { licenses } = analysis;
  const blockers: SuggestionBlocker[] = [];
  const noLicenseAllowed = options.allowNoLicense && hasNoLicense(analysis);
  if (
    !noLicenseAllowed &&
    (!licenses.hardware || !licenses.software || licenses.problems.length > 0)
  ) {
    blockers.push({ code: "license_unclear" });
  }
  if (analysis.robotYaml?.ok) {
    for (const role of ["hardware", "software"] as const) {
      const yaml = analysis.robotYaml.robot.license[role];
      const files = licenses[role]?.expression;
      if (files && canonical(yaml) !== canonical(files)) {
        blockers.push({
          code: "robot_yaml_license_differs",
          role,
          yaml,
          files,
        });
      }
    }
  }
  return blockers;
}
