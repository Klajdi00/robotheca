import Ajv2020, {
  type ErrorObject,
  type ValidateFunction,
} from "ajv/dist/2020";
import addFormats from "ajv-formats";
import schema from "../../../spec/robot.schema.json";
import schema1 from "../../../spec/robotheca.schema.json";
import { makeError, pointerToSegments, type PathSegment } from "./errors";
import { MAX_ERRORS } from "./limits";
import {
  FORMAT_VERSIONS,
  type FormatVersion,
  type RobotYaml,
  type RobotYamlError,
  type RobotYamlResult,
} from "./types";

/** robot.yaml 0.1 (spec/robot.schema.json). */
export { schema as robotSchema };
/** robotheca.yaml 1.0 (spec/robotheca.schema.json). */
export { schema1 as robotSchema1 };

/** An error plus the raw path, so parse.ts can find its line. */
export interface LocatedError {
  error: RobotYamlError;
  segments: PathSegment[];
  /** Point at the key itself (unknown field) or at its parent (missing field). */
  at: "value" | "key" | "parent";
}

const compiled = new Map<FormatVersion, ValidateFunction>();

function validator(version: FormatVersion) {
  let validate = compiled.get(version);
  if (!validate) {
    const ajv = new Ajv2020({
      allErrors: true,
      strict: true,
      allowUnionTypes: true,
    });
    addFormats(ajv, ["uri", "date"]);
    validate = ajv.compile(version === "1.0" ? schema1 : schema);
    compiled.set(version, validate);
  }
  return validate;
}

/**
 * The schema a file is checked against: the version it says. A file that
 * says another version (or none) is checked against the newest, so its
 * fields are known and only format_version is wrong.
 */
export function versionOf(data: unknown): FormatVersion {
  const value =
    data !== null && typeof data === "object"
      ? (data as Record<string, unknown>).format_version
      : undefined;
  return value === "0.1" ? "0.1" : "1.0";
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

function fromAjv(e: ErrorObject, data: unknown): LocatedError | null {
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
          makeError("unsupported_version", at, {
            expected: [...FORMAT_VERSIONS],
            actual,
          }),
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
    // Safety rules from spec/robot.schema.json ($defs webUrl, repoPath, freeKey)
    case "pattern":
      if (e.schemaPath.includes("/webUrl/"))
        return located(makeError("unsafe_url", at));
      if (e.schemaPath.includes("/repoPath/"))
        return located(makeError("unsafe_path", at));
      if (e.schemaPath.includes("/currencyCode/"))
        return located(makeError("invalid_currency", at));
      break;
    case "propertyNames": {
      const key = String(params.propertyName);
      const segments = [...at, key];
      return located(
        makeError("unsafe_key", segments, { key }),
        segments,
        "key",
      );
    }
    case "not":
      // The propertyNames error above already explains a reserved key.
      if (e.schemaPath.includes("/freeKey/")) return null;
      if (e.schemaPath.includes("/build_steps/")) {
        return located(
          makeError("conflicting_fields", at, { fields: ["doc", "url"] }),
        );
      }
      break;
  }
  return located(makeError("invalid", at, { detail: e.message ?? e.keyword }));
}

const repoPathPattern = new RegExp(schema.$defs.repoPath.pattern, "u");

/** A relative path that stays inside the repository (spec rule repoPath). */
export function isSafeRepoPath(value: string) {
  return repoPathPattern.test(value);
}

/** Errors of `data` against one version's schema. */
function schemaErrors(data: unknown, version: FormatVersion): LocatedError[] {
  const validate = validator(version);
  if (validate(data)) return [];
  return (validate.errors ?? [])
    .map((e) => fromAjv(e, data))
    .filter((e) => e !== null)
    .map((e) =>
      // "… is not a field of robotheca.yaml 1.0": the file's own version.
      e.error.code === "unknown_field"
        ? {
            ...e,
            error: makeError("unknown_field", e.segments, {
              ...e.error.params,
              version,
            }),
          }
        : e,
    );
}

/** A rule a schema cannot say: a range's high end is not below its low end. */
function rangeErrors(data: unknown): LocatedError[] {
  const cost = valueAt(data, ["estimated_cost"]) as
    { amount?: unknown; amount_max?: unknown } | undefined;
  if (
    typeof cost?.amount !== "number" ||
    typeof cost.amount_max !== "number" ||
    cost.amount_max >= cost.amount
  ) {
    return [];
  }
  const segments = ["estimated_cost", "amount_max"];
  return [
    {
      error: makeError("range_order", segments, { low: "amount" }),
      segments,
      at: "value",
    },
  ];
}

/**
 * A 0.1 file using something that came in 1.0 (files.mujoco, status
 * end_of_life…): its error says so, so the creator knows the fix.
 */
function markNewer(errors: LocatedError[], data: unknown): LocatedError[] {
  const newer = errors.filter(
    (e) => e.error.code === "unknown_field" || e.error.code === "invalid_value",
  );
  if (newer.length === 0) return errors;
  const asNew = { ...(data as Record<string, unknown>), format_version: "1.0" };
  const stillWrong = new Set(
    schemaErrors(asNew, "1.0").map((e) => e.error.path),
  );
  return errors.map((e) =>
    newer.includes(e) && !stillWrong.has(e.error.path)
      ? {
          ...e,
          error: makeError(e.error.code, e.segments, {
            ...e.error.params,
            since: "1.0",
          }),
        }
      : e,
  );
}

/** Validate already-parsed data, with the raw paths of each error. */
export function validateLocated(data: unknown): LocatedError[] {
  const version = versionOf(data);
  let errors = schemaErrors(data, version);
  if (version === "0.1") errors = markNewer(errors, data);
  else errors = [...errors, ...rangeErrors(data)];
  if (errors.length === 0) return [];

  // One error per value. "github.com/x" fails both the "uri" format and the
  // http(s) rule: "must be a full web address" is the useful message, so the
  // safety code is only kept when the value is otherwise well formed.
  const formatFailed = new Set(
    errors
      .filter((e) => e.at === "value" && !e.error.code.startsWith("unsafe_"))
      .map((e) => e.error.path),
  );
  return errors.filter(
    (e) =>
      !(e.error.code.startsWith("unsafe_") && formatFailed.has(e.error.path)),
  );
}

/**
 * Validate data that is already parsed (from YAML, JSON or a form) against
 * the version it says (0.1 or 1.0), including the safety rules.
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

/**
 * The oldest version a robot's fields fit: Robotheca writes "0.1" unless
 * the robot uses something that came in 1.0 (a creator's 1.0 file read by
 * the import keeps its new fields). Data valid in no version gets the
 * newest, so its errors name the fields as they are now.
 */
export function oldestVersionFor(
  data: Omit<RobotYaml, "format_version">,
): FormatVersion {
  for (const version of FORMAT_VERSIONS) {
    if (validateLocated({ ...data, format_version: version }).length === 0) {
      return version;
    }
  }
  return FORMAT_VERSIONS[FORMAT_VERSIONS.length - 1];
}
