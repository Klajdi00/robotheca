import { Document } from "yaml";
import type { RobotYaml, RobotYamlError } from "./types";
import { robotSchema, validateRobot } from "./validate";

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

const HEADER = " Robot description in the robot.yaml format, version 0.1.";

/**
 * Write a robot as robot.yaml text. Throws RobotYamlInvalidError when the
 * robot does not pass validation, so we never hand out a broken file.
 * Values that older YAML 1.1 readers would misread ("yes", "0.1", dates)
 * are quoted.
 */
export function generateRobotYaml(robot: RobotYaml): string {
  const result = validateRobot(robot);
  if (!result.ok) throw new RobotYamlInvalidError(result.errors);

  const doc = new Document(ordered(robot, robotSchema as SchemaNode), {
    version: "1.2",
    compat: "yaml-1.1",
  });
  doc.commentBefore = HEADER;
  return doc.toString({ lineWidth: 0 });
}
