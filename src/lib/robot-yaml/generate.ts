import { Document } from "yaml";
import type { RobotYaml, RobotYamlError } from "./types";
import { robotSchema1, validateRobot } from "./validate";

export class RobotYamlInvalidError extends Error {
  constructor(public readonly errors: RobotYamlError[]) {
    super(
      `Cannot write an invalid robot.yaml: ${errors.map((e) => e.message).join(" ")}`,
    );
    this.name = "RobotYamlInvalidError";
  }
}

interface SchemaNode {
  properties?: Record<string, SchemaNode>;
  additionalProperties?: SchemaNode | boolean;
  items?: SchemaNode;
}

/**
 * Copy `value` with its keys in the order of the schema (the order of the
 * spec), dropping undefined values. Free-form maps (specs, part_links) keep
 * their own order.
 */
function ordered(value: unknown, node: SchemaNode | undefined): unknown {
  if (Array.isArray(value))
    return value.map((item) => ordered(item, node?.items));
  if (value === null || typeof value !== "object") return value;

  const source = value as Record<string, unknown>;
  const known = node?.properties ? Object.keys(node.properties) : [];
  const keys = [
    ...known.filter((k) => k in source),
    ...Object.keys(source).filter((k) => !known.includes(k)),
  ];
  const extra =
    typeof node?.additionalProperties === "object"
      ? node.additionalProperties
      : undefined;

  const out: Record<string, unknown> = {};
  for (const key of keys) {
    if (source[key] === undefined) continue;
    // defineProperty: never treat a key as the prototype setter.
    Object.defineProperty(out, key, {
      value: ordered(source[key], node?.properties?.[key] ?? extra),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return out;
}

/**
 * Write a robot as robot.yaml text. Throws RobotYamlInvalidError when the
 * robot does not pass validation, so we never hand out a broken file.
 * Values that older YAML 1.1 readers would misread ("yes", "0.1", dates)
 * are quoted.
 */
export function generateRobotYaml(robot: RobotYaml): string {
  const result = validateRobot(robot);
  if (!result.ok) throw new RobotYamlInvalidError(result.errors);

  // 1.0's schema orders both versions: it holds every 0.1 field, in the
  // same order.
  const doc = new Document(ordered(robot, robotSchema1 as SchemaNode), {
    version: "1.2",
    compat: "yaml-1.1",
  });
  doc.commentBefore = ` Robot description in the robotheca.yaml format, version ${robot.format_version}.`;
  return doc.toString({ lineWidth: 0 });
}
