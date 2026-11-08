import {
  classifyLicense,
  classifyRobotLicenses,
  type CommercialUse,
} from "@/lib/licenses";
import type { RobotYaml } from "@/lib/robot-yaml";

// robot.yaml is the source of truth: every Robot column is derived from it
// here, so the database never says something the file does not.

/** "SO-101 Arm (v2)" → "so-101-arm-v2" */
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export interface GitHubRepo {
  owner: string;
  repo: string;
  /** https://github.com/owner/repo, without .git or trailing slash */
  url: string;
}

/** Owner and name of a github.com repository URL; null for other hosts. */
export function parseGitHubRepo(url: string): GitHubRepo | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (
    parsed.hostname !== "github.com" &&
    parsed.hostname !== "www.github.com"
  ) {
    return null;
  }
  const [owner, rawRepo] = parsed.pathname.split("/").filter(Boolean);
  const repo = rawRepo?.replace(/\.git$/, "");
  const valid = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
  if (!owner || !repo || !valid.test(owner) || !/^[\w.-]{1,100}$/.test(repo)) {
    return null;
  }
  return { owner, repo, url: `https://github.com/${owner}/${repo}` };
}

export const COMMIT_SHA = /^[0-9a-f]{40}$/;

export interface RobotRecord {
  slug: string;
  name: string;
  summary: string;
  category: RobotYaml["category"];
  difficulty: RobotYaml["difficulty"];
  estimatedCost: number | null;
  estimatedCostCurrency: string | null;
  handsOnHours: number | null;
  printHours: number | null;
  tools: string[];
  hardwareLicense: string;
  softwareLicense: string;
  documentationLicense: string | null;
  projectStatus: "IDEA" | "IN_PROGRESS" | "BUILT" | "TESTED" | null;
  commercialUse: CommercialUse;
  sourceRepo: string;
  sourceOwner: string | null;
  sourceRef: string;
  files: RobotYaml["files"] | null;
  software: RobotYaml["software"] | null;
  aiModels: RobotYaml["ai_models"] | null;
  specs: RobotYaml["specs"] | null;
  partLinks: RobotYaml["part_links"] | null;
  closedParts: RobotYaml["closed_parts"] | null;
  externalLinks: RobotYaml["external_links"] | null;
  testedOnHardware: boolean;
  lastTestedAt: Date | null;
  robotYaml: string;
}

export interface BuildStepRecord {
  position: number;
  title: string;
  hours: number | null;
  docPath: string | null;
  /** Instructions outside the repository (docs site, video). */
  url: string | null;
}

/**
 * Database values for a validated robot.yaml. `sourceRef` must be the
 * commit SHA the page is pinned to (robot.yaml may hold a tag).
 */
export function recordFromRobotYaml(
  robot: RobotYaml,
  robotYaml: string,
  sourceRef: string,
): { robot: RobotRecord; buildSteps: BuildStepRecord[] } {
  if (!COMMIT_SHA.test(sourceRef)) {
    throw new Error(`sourceRef must be a full commit SHA, got "${sourceRef}"`);
  }
  const licenses = classifyRobotLicenses(robot.license);
  const github = parseGitHubRepo(robot.source.repository);

  return {
    robot: {
      slug: slugify(robot.name),
      name: robot.name,
      summary: robot.summary,
      category: robot.category,
      difficulty: robot.difficulty,
      estimatedCost: robot.estimated_cost?.amount ?? null,
      estimatedCostCurrency: robot.estimated_cost?.currency ?? null,
      handsOnHours: robot.build_time_hours ?? null,
      printHours: robot.print_time_hours ?? null,
      tools: robot.tools ?? [],
      hardwareLicense: licenses.hardware.expression ?? robot.license.hardware,
      softwareLicense: licenses.software.expression ?? robot.license.software,
      documentationLicense: robot.license.documentation
        ? (classifyLicense(robot.license.documentation).expression ??
          robot.license.documentation)
        : null,
      // end_of_life (1.0) is not a stage of building: it becomes the robot's
      // "End of life" label, not a project status.
      projectStatus:
        robot.status && robot.status !== "end_of_life"
          ? (robot.status.toUpperCase() as RobotRecord["projectStatus"])
          : null,
      commercialUse: licenses.commercialUse,
      sourceRepo: github?.url ?? robot.source.repository,
      sourceOwner: github?.owner ?? null,
      sourceRef,
      files: robot.files ?? null,
      software: robot.software ?? null,
      aiModels: robot.ai_models ?? null,
      specs: robot.specs ?? null,
      partLinks: robot.part_links ?? null,
      closedParts: robot.closed_parts ?? null,
      externalLinks: robot.external_links ?? null,
      testedOnHardware: robot.tested?.on_hardware ?? false,
      lastTestedAt: robot.tested?.date
        ? new Date(`${robot.tested.date}T00:00:00Z`)
        : null,
      robotYaml,
    },
    buildSteps: (robot.build_steps ?? []).map((step, i) => ({
      position: i + 1,
      title: step.title,
      hours: step.hours ?? null,
      docPath: step.doc ?? null,
      url: step.url ?? null,
    })),
  };
}
