import Ajv2020, {
  type ErrorObject,
  type ValidateFunction,
} from "ajv/dist/2020";
import addFormats from "ajv-formats";
import schema from "../../../spec/robot.schema.json";
import { makeError, pointerToSegments, type PathSegment } from "./errors";
import { MAX_ERRORS } from "./limits";
import type { RobotYaml, RobotYamlError, RobotYamlResult } from "./types";

export { schema as robotSchema };

/** An error plus the raw path, so parse.ts can find its line. */
export interface LocatedError {
  error: RobotYamlError;
  segments: PathSegment[];
  /** Point at the key itself (unknown field) or at its parent (missing field). */
  at: "value" | "key" | "parent";
}

let compiled: ValidateFunction | undefined;

function validator() {
  if (!compiled) {
    const ajv = new Ajv2020({
      allErrors: true,
      strict: true,
      allowUnionTypes: true,
    });
    addFormats(ajv, ["uri", "date"]);
    compiled = ajv.compile(schema);
  }
  return compiled;
}

const TYPE_NAMES: Record<string, string> = {
  string: "text",
  number: "a number",
  integer: "a whole number",
  boolean: "true or false",
  array: "a list",
  object: "a mapping of fields",
};

function valueAt(data: unknown, segments: PathSegment[]): unknown {
  let value = data;
  for (const segment of segments) {
    if (value === null || typeof value !== "object") return undefined;
    value = (value as Record<PathSegment, unknown>)[segment];
  }
  return value;
}

function fromAjv(e: ErrorObject, data: unknown): LocatedError {
  const at = pointerToSegments(e.instancePath);
  const params = e.params as Record<string, unknown>;
  const located = (
    error: RobotYamlError,
    segments = at,
    where: LocatedError["at"] = "value",
  ): LocatedError => ({ error, segments, at: where });

  switch (e.keyword) {
    case "required": {
      const segments = [...at, String(params.missingProperty)];
      return located(makeError("missing_field", segments), segments, "parent");
    }
    case "additionalProperties": {
      const segments = [...at, String(params.additionalProperty)];
      return located(makeError("unknown_field", segments), segments, "key");
    }
    case "type": {
      if (at.length === 0) return located(makeError("not_a_mapping", at));
      const types = String(params.type).split(",");
      const expected = types.map((t) => TYPE_NAMES[t] ?? t);
      return located(
        makeError("wrong_type", at, {
          type: types,
          expected:
            expected.length > 1
              ? `${expected.slice(0, -1).join(", ")} or ${expected.at(-1)}`
              : expected[0],
        }),
      );
    }
    case "enum":
      return located(
        makeError("invalid_value", at, {
          allowed: (params.allowedValues as unknown[]).map(String),
        }),
      );
    case "const": {
      const expected = String(params.allowedValue);
      if (at[0] === "format_version") {
        const value = valueAt(data, at);
        const actual =
          typeof value === "number"
            ? `the number ${value}`
            : (JSON.stringify(value) ?? "nothing");
        return located(
          makeError("unsupported_version", at, { expected, actual }),
        );
      }
      return located(makeError("invalid_value", at, { allowed: [expected] }));
    }
    case "minLength":
      return located(makeError("empty_value", at));
    case "maxLength": {
      const value = valueAt(data, at);
      const actual = typeof value === "string" ? [...value].length : 0;
      return located(
        makeError("too_long", at, { limit: Number(params.limit), actual }),
      );
    }
    case "minimum":
      return located(
        makeError("below_minimum", at, { limit: Number(params.limit) }),
      );
    case "format":
      if (params.format === "uri") return located(makeError("invalid_url", at));
      if (params.format === "date")
        return located(makeError("invalid_date", at));
      break;
  }
  return located(makeError("invalid", at, { detail: e.message ?? e.keyword }));
}

// ---------------------------------------------------------------------------
// Safety rules: robot.yaml comes from repositories we do not control.

const URL_FIELDS = (
  robot: Record<string, unknown>,
): Array<[PathSegment[], unknown]> => [
  [["source", "repository"], valueAt(robot, ["source", "repository"])],
  ...asArray(robot.ai_models).map((_, i): [PathSegment[], unknown] => [
    ["ai_models", i, "url"],
    valueAt(robot, ["ai_models", i, "url"]),
  ]),
];

const FILE_KEYS = [
  "urdf",
  "parts_3d",
  "cad",
  "electronics",
  "bom",
  "docs",
  "simulation",
];

const PATH_FIELDS = (
  robot: Record<string, unknown>,
): Array<[PathSegment[], unknown]> => [
  ...FILE_KEYS.map((key): [PathSegment[], unknown] => [
    ["files", key],
    valueAt(robot, ["files", key]),
  ]),
  ...asArray(valueAt(robot, ["files", "images"])).map(
    (value, i): [PathSegment[], unknown] => [["files", "images", i], value],
  ),
  ...asArray(robot.build_steps).map((_, i): [PathSegment[], unknown] => [
    ["build_steps", i, "doc"],
    valueAt(robot, ["build_steps", i, "doc"]),
  ]),
];

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** http(s) only: no javascript:, data:, file: links on our pages. */
function isSafeUrl(value: string) {
  try {
    const { protocol } = new URL(value);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return true; // not a URL at all: the schema's "uri" format reports it
  }
}

/** A relative path that stays inside the repository. */
export function isSafeRepoPath(value: string) {
  if (value === "") return true;
  if (/[\u0000-\u001f\\]/.test(value)) return false; // control characters, backslashes
  if (value.startsWith("/") || value.startsWith("~")) return false;
  if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(value)) return false; // https:, C:, data:
  return !value.split("/").includes("..");
}

function safetyErrors(data: unknown): LocatedError[] {
  const errors: LocatedError[] = [];

  // `__proto__` would survive as data and could change an object's prototype
  // later (Object.assign, spread). Walk without recursion: depth is untrusted.
  const stack: Array<[unknown, PathSegment[]]> = [[data, []]];
  while (stack.length > 0) {
    const [value, segments] = stack.pop()!;
    if (value === null || typeof value !== "object") continue;
    for (const key of Object.keys(value)) {
      const child = [...segments, Array.isArray(value) ? Number(key) : key];
      if (key === "__proto__") {
        errors.push({
          error: makeError("unsafe_key", child, { key }),
          segments: child,
          at: "key",
        });
      } else {
        stack.push([(value as Record<string, unknown>)[key], child]);
      }
    }
  }

  if (data === null || typeof data !== "object" || Array.isArray(data))
    return errors;
  const robot = data as Record<string, unknown>;

  for (const [segments, value] of URL_FIELDS(robot)) {
    if (typeof value === "string" && !isSafeUrl(value)) {
      errors.push({
        error: makeError("unsafe_url", segments),
        segments,
        at: "value",
      });
    }
  }
  for (const [segments, value] of PATH_FIELDS(robot)) {
    if (typeof value === "string" && !isSafeRepoPath(value)) {
      errors.push({
        error: makeError("unsafe_path", segments),
        segments,
        at: "value",
      });
    }
  }
  return errors;
}

/** Validate already-parsed data, with the raw paths of each error. */
export function validateLocated(data: unknown): LocatedError[] {
  const validate = validator();
  const schemaErrors = validate(data)
    ? []
    : (validate.errors ?? []).map((e) => fromAjv(e, data));
  // One error per field: a malformed URL is not also reported as unsafe.
  const flagged = new Set(schemaErrors.map((e) => e.error.path));
  const safety = safetyErrors(data).filter((e) => !flagged.has(e.error.path));
  return [...schemaErrors, ...safety];
}

/**
 * Validate data that is already parsed (from YAML, JSON or a form) against
 * robot.yaml v0.1 and the safety rules.
 */
export function validateRobot(data: unknown): RobotYamlResult {
  const errors = validateLocated(data);
  if (errors.length > 0) {
    return {
      ok: false,
      errors: errors.slice(0, MAX_ERRORS).map((e) => e.error),
    };
  }
  return { ok: true, robot: data as RobotYaml };
}
