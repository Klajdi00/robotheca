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

/**
 * The YAML library's messages are written for programmers ("Implicit keys
 * need to be on a single line"): the usual mistakes, in plain words, by the
 * library's error code. Anything else keeps the library's message.
 */
function yamlHint(code: unknown, detail: string): string | undefined {
  const unclosed = /\]/.test(detail)
    ? "a list in [ ] is not closed with ]."
    : /\}/.test(detail)
      ? "a mapping in { } is not closed with }."
      : undefined;
  const noColon =
    'a line has no ":" after its field name. Write each field as name: value.';
  switch (code) {
    case "TAB_AS_INDENT":
      return "a line is indented with a tab. Indent with spaces only.";
    case "BAD_INDENT":
      return (
        unclosed ??
        "the lines are not lined up. Fields of the same level must start in the same column, indented with spaces."
      );
    case "MISSING_CHAR":
      if (/quote/i.test(detail))
        return "a text in quotes has no closing quote.";
      if (/map values/i.test(detail)) return noColon;
      return unclosed;
    case "MULTILINE_IMPLICIT_KEY":
      return noColon;
    case "BLOCK_AS_IMPLICIT_KEY":
      // The library gives this code for both mistakes.
      return 'a value holds ": " (a colon and a space), or a line is indented too far. Put such a value in quotes, and start fields of the same level in the same column.';
    case "BAD_SCALAR_START":
      return "a value starts with a sign YAML keeps for itself (such as @ or `). Put the value in quotes.";
    case "BAD_DQ_ESCAPE":
      return "a text in double quotes holds a backslash YAML cannot read. Put the text in single quotes instead.";
    default:
      return undefined;
  }
}

const list = (values: unknown) =>
  Array.isArray(values) ? values.map(String).join(", ") : String(values);

/** English fallback messages. `field` is the formatted path. */
const messages: Record<RobotYamlErrorCode, (p: ErrorParams) => string> = {
  too_large: (p) =>
    `The file is too large. robotheca.yaml files must be at most ${p.limitKb} KB.`,
  empty: () => "The file is empty.",
  yaml_syntax: (p) =>
    `This is not valid YAML: ${yamlHint(p.yamlCode, String(p.detail)) ?? p.detail}`,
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
  unknown_field: (p) =>
    p.since
      ? `${p.field} came in version ${p.since}. To use it, write format_version: "${p.since}" at the top of the file.`
      : `${p.field} is not a field of robotheca.yaml ${p.version ?? "0.1"}.`,
  wrong_type: (p) => `${p.field} must be ${p.expected}.`,
  invalid_value: (p) =>
    `${p.field} must be one of: ${list(p.allowed)}.` +
    (p.since
      ? ` The value you wrote came in version ${p.since}: to use it, write format_version: "${p.since}" at the top of the file.`
      : ""),
  unsupported_version: (p) =>
    `format_version must be ${(Array.isArray(p.expected) ? p.expected : [String(p.expected)]).map((v) => `"${v}"`).join(" or ")} (in quotes). This file says ${p.actual}.`,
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
  range_order: (p) =>
    `${p.field} must be at least estimated_cost.${p.low}, the low end of the range.`,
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
