import { generateRobotYaml, type RobotYaml } from "@/lib/robot-yaml";
import type { Draft } from "./draft";

// The robot card as a robot.yaml (the review pages show it; publish.ts
// checks it in the worker).

export function robotYamlOf(
  draft: Draft,
  repository: string,
  ref?: string,
): RobotYaml {
  // Licenses read by hand stay in the database, not in robot.yaml.
  const { customLicenses: _custom, ...card } = draft;
  return {
    format_version: "0.1",
    ...card,
    source: { repository, ...(ref && { ref }) },
  } as RobotYaml;
}

/**
 * The robot.yaml for the creator's own repository: no pinned commit (adding
 * the file makes a new one).
 */
export function robotYamlForRepository(draft: Draft, repository: string) {
  return generateRobotYaml(robotYamlOf(draft, repository));
}
