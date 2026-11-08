// robotheca.yaml (0.1 and 1.0; robot.yaml is its old name): read, validate
// and write. No Node.js APIs here, so the
// same module runs on the server, in the browser and in the CLI
// (scripts/robot-validate.ts).

export {
  type CheckResult,
  checkRobothecaYaml,
  type FileNameNote,
  fileNameNote,
  statedCostOf,
  tooLargeResult,
} from "./check";
export { formatPath } from "./errors";
export { generateRobotYaml, RobotYamlInvalidError } from "./generate";
export { END_OF_LIFE_LABEL, labelsFromFile } from "./labels";
export { MAX_ALIAS_COUNT, MAX_BYTES, MAX_DEPTH, MAX_ERRORS } from "./limits";
export {
  CHECK_PATH,
  FILE_NAMES,
  GUIDE_PATH,
  robothecaYamlRedirects,
  SCHEMA_PATHS,
  SPEC_PATH,
} from "./moves";
export { parseRobotYaml } from "./parse";
export {
  CATEGORIES,
  CLOSED_PART_KINDS,
  type ClosedPartKind,
  DIFFICULTIES,
  EXTERNAL_LINK_TYPES,
  EXTERNAL_LINK_TYPES_1_0,
  type ExternalLinkType,
  FORMAT_VERSIONS,
  type FormatVersion,
  PROJECT_STATUSES,
  PROJECT_STATUSES_1_0,
  type ProjectStatusValue,
  type RobotCategory,
  type RobotDifficulty,
  type RobotYaml,
  type RobotYamlError,
  type RobotYamlErrorCode,
  type RobotYamlResult,
} from "./types";
export {
  isSafeRepoPath,
  oldestVersionFor,
  robotSchema,
  robotSchema1,
  validateRobot,
  versionOf,
} from "./validate";
