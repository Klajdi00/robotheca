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

/** Validate already-parsed data, with the raw paths of each error. */
export function validateLocated(data: unknown): LocatedError[] {
  const validate = validator();
  if (validate(data)) return [];

  const errors = (validate.errors ?? [])
    .map((e) => fromAjv(e, data))
    .filter((e) => e !== null);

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
 * robot.yaml v0.1, including its safety rules.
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
