import type { ErrorParams, RobotYamlError, RobotYamlErrorCode } from "./types";

export type PathSegment = string | number;

const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** ["build_steps", 2, "title"] → "build_steps[2].title" */
export function formatPath(segments: readonly PathSegment[]): string {
  let out = "";
  for (const segment of segments) {
    if (typeof segment === "number") out += `[${segment}]`;
    else if (IDENTIFIER.test(segment)) out += out ? `.${segment}` : segment;
    else out += `[${JSON.stringify(segment)}]`;
  }
  return out;
}

/** JSON pointer from Ajv ("/build_steps/2/title") → path segments. */
export function pointerToSegments(pointer: string): PathSegment[] {
  if (!pointer) return [];
  return pointer
    .slice(1)
    .split("/")
    .map((raw) => raw.replace(/~1/g, "/").replace(/~0/g, "~"))
    .map((part) => (/^(0|[1-9]\d*)$/.test(part) ? Number(part) : part));
}

const list = (values: unknown) =>
  Array.isArray(values) ? values.map(String).join(", ") : String(values);

/** English fallback messages. `field` is the formatted path. */
const messages: Record<RobotYamlErrorCode, (p: ErrorParams) => string> = {
  too_large: (p) =>
    `The file is too large. robot.yaml files must be at most ${p.limitKb} KB.`,
  empty: () => "The file is empty.",
  yaml_syntax: (p) => `This is not valid YAML: ${p.detail}`,
  duplicate_key: (p) => `The field "${p.key}" appears more than once.`,
  too_many_aliases: (p) =>
    `The file uses too many YAML aliases (more than ${p.limit}).`,
  too_deep: (p) =>
    `The file is nested too deeply (more than ${p.limit} levels of lists and mappings).`,
  multiple_documents: () =>
    "The file contains more than one YAML document. Remove the extra `---` sections.",
  unsupported_tag: (p) =>
    `The YAML tag ${p.tag} is not supported. Use plain text, numbers, lists and mappings.`,
  not_a_mapping: () =>
    "The file must be a mapping of fields (like `name: My robot`), not a list or a single value.",
  missing_field: (p) => `${p.field} is required.`,
  unknown_field: (p) => `${p.field} is not a field of robot.yaml 0.1.`,
  wrong_type: (p) => `${p.field} must be ${p.expected}.`,
  invalid_value: (p) => `${p.field} must be one of: ${list(p.allowed)}.`,
  unsupported_version: (p) =>
    `format_version must be "${p.expected}" (in quotes). This file says ${p.actual}.`,
  empty_value: (p) => `${p.field} must not be empty.`,
  too_long: (p) =>
    `${p.field} must be at most ${p.limit} characters (it has ${p.actual}).`,
  below_minimum: (p) => `${p.field} must be ${p.limit} or more.`,
  invalid_url: (p) =>
    `${p.field} must be a full web address, like https://github.com/owner/repo.`,
  invalid_date: (p) =>
    `${p.field} must be a real date written YYYY-MM-DD, like 2026-09-01.`,
  invalid_currency: (p) =>
    `${p.field} must be a three-letter ISO 4217 currency code in capitals, like EUR or USD.`,
  conflicting_fields: (p) =>
    `${p.field} must have ${list(p.fields).replace(", ", " or ")}, not both.`,
  unsafe_url: (p) => `${p.field} must start with https:// or http://.`,
  unsafe_path: (p) =>
    `${p.field} must be a path inside the repository, like docs/build.md (no "..", no leading "/").`,
  unsafe_key: (p) => `${p.field} uses the reserved name "${p.key}".`,
  invalid: (p) => `${p.field || "The file"} is not valid: ${p.detail}.`,
};

export function makeError(
  code: RobotYamlErrorCode,
  segments: readonly PathSegment[],
  params: ErrorParams = {},
): RobotYamlError {
  const path = formatPath(segments);
  const all = { field: path, ...params };
  return { code, path, message: messages[code](all), params: all };
}
