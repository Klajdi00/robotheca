// The checker on /robotheca-yaml/check: what the page says about a file a
// creator pasted or chose. It runs in the visitor's browser (nothing is
// sent or stored), on the same parser the import uses.

import { formatCostAmount } from "@/lib/money/format";
import { makeError } from "./errors";
import { MAX_BYTES } from "./limits";
import { FILE_NAMES } from "./moves";
import { parseRobotYaml } from "./parse";
import type { RobotYaml, RobotYamlError, RobotYamlResult } from "./types";

/**
 * Top-level keys of Robocorp's (Sema4.ai's) robot.yaml, a configuration
 * file for software robots that has the same name as ours.
 */
const ROBOCORP_KEYS = new Set([
  "tasks",
  "condaConfigFile",
  "environmentConfigs",
  "artifactsDir",
  "PATH",
  "PYTHONPATH",
  "ignoreFiles",
  "preRunScripts",
  "devTasks",
]);

export type FileNameNote =
  /** robotheca.yaml: nothing to say. */
  | "ok"
  /** robot.yaml: read too, but the name is now robotheca.yaml. */
  | "old_name"
  /** Any other name: Robotheca would not find the file. */
  | "other_name";

export interface CheckResult {
  result: RobotYamlResult;
  /** null when the text was pasted (no file name). */
  fileName: string | null;
  nameNote: FileNameNote | null;
  /** The file looks like Robocorp's robot.yaml, not a robot description. */
  robocorp: boolean;
}

export function fileNameNote(name: string): FileNameNote {
  // A browser gives the name only, without its folder.
  const base = name.split(/[/\\]/).pop() ?? name;
  if (base === FILE_NAMES[0]) return "ok";
  if (base === FILE_NAMES[1]) return "old_name";
  return "other_name";
}

function looksLikeRobocorp(errors: RobotYamlError[]) {
  return errors.some(
    (e) =>
      e.code === "unknown_field" &&
      !e.path.includes(".") &&
      !e.path.includes("[") &&
      ROBOCORP_KEYS.has(e.path),
  );
}

/** A file too large to read: the parser's own error, without reading it. */
export function tooLargeResult(): RobotYamlResult {
  return {
    ok: false,
    errors: [
      makeError("too_large", [], {
        limit: MAX_BYTES,
        limitKb: MAX_BYTES / 1024,
      }),
    ],
  };
}

export function checkRobothecaYaml(
  text: string,
  fileName: string | null = null,
): CheckResult {
  const result = parseRobotYaml(text);
  return {
    result,
    fileName,
    nameNote: fileName === null ? null : fileNameNote(fileName),
    robocorp: !result.ok && looksLikeRobocorp(result.errors),
  };
}

/**
 * The cost a valid file states, written as robot pages write it ("€150",
 * "€150–€190"), with the file's note; null when it states none. Never
 * converted. The parts list's own total needs the repository: the import
 * adds it up.
 */
export function statedCostOf(
  robot: Pick<RobotYaml, "estimated_cost">,
): { amount: string; note: string | null } | null {
  const cost = robot.estimated_cost;
  if (!cost) return null;
  const high = cost.amount_max ?? cost.amount;
  return {
    amount: formatCostAmount(high, cost.currency, cost.amount),
    note: cost.note ?? null,
  };
}
