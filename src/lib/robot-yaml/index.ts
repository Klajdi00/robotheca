// robot.yaml v0.1: read, validate and write. No Node.js APIs here, so the
// same module runs on the server, in the browser and in the CLI
// (scripts/robot-validate.ts).

export {
  type CheckResult,
  checkRobothecaYaml,
  type FileNameNote,
  fileNameNote,
  tooLargeResult,
} from "./check";
export { formatPath } from "./errors";
export { generateRobotYaml, RobotYamlInvalidError } from "./generate";
export { MAX_ALIAS_COUNT, MAX_BYTES, MAX_DEPTH, MAX_ERRORS } from "./limits";
export {
  CHECK_PATH,
  FILE_NAMES,
  GUIDE_PATH,
  robothecaYamlRedirects,
} from "./moves";
export { parseRobotYaml } from "./parse";
export {
  CATEGORIES,
  DIFFICULTIES,
  EXTERNAL_LINK_TYPES,
  type ExternalLinkType,
  PROJECT_STATUSES,
  type ProjectStatusValue,
  type RobotCategory,
  type RobotDifficulty,
  type RobotYaml,
  type RobotYamlError,
  type RobotYamlErrorCode,
  type RobotYamlResult,
} from "./types";
export { isSafeRepoPath, robotSchema, validateRobot } from "./validate";
