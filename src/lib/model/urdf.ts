import { XMLParser } from "fast-xml-parser";
import { assertNoDtd } from "@/lib/xml/no-dtd";

// Read a URDF as data: links, joints, visual meshes, colours. The file comes
// from a repository we do not control: entities are not expanded and sizes
// are capped. Nothing in it is executed or fetched here.

export const MAX_URDF_BYTES = 2 * 1024 * 1024;
export const MAX_LINKS = 500;
export const MAX_VISUALS = 2000;

export type Vec3 = [number, number, number];

export interface UrdfOrigin {
  xyz: Vec3;
  /** Roll, pitch, yaw in radians. */
  rpy: Vec3;
}

export interface UrdfVisual {
  /** As written in the URDF (relative path or package://…). */
  meshRef: string;
  scale: Vec3;
  origin: UrdfOrigin;
  /** RGBA 0–1, when the URDF gives a colour. */
  color?: [number, number, number, number];
}

export interface UrdfLink {
  name: string;
  visuals: UrdfVisual[];
}

export interface UrdfJoint {
  name: string;
  type: string;
  parent: string;
  child: string;
  origin: UrdfOrigin;
  /** In the joint's frame; the URDF default is (1, 0, 0). */
  axis: Vec3;
  /** Radians (metres for prismatic joints), as the URDF gives them. */
  limit?: { lower: number; upper: number };
}

export interface Urdf {
  name: string;
  links: UrdfLink[];
  joints: UrdfJoint[];
  /** Root link (not the child of any joint). */
  root: string;
}

export class UrdfError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UrdfError";
  }
}

type Xml = Record<string, unknown>;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  processEntities: false,
  htmlEntities: false,
  parseTagValue: false,
  isArray: (name) => ["link", "joint", "visual", "material"].includes(name),
});

function numbers(text: unknown, count: number, fallback: number): number[] {
  const values = String(text ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(Number);
  return Array.from({ length: count }, (_, i) =>
    Number.isFinite(values[i]) ? values[i] : fallback,
  );
}

function origin(node: unknown): UrdfOrigin {
  const o = (node ?? {}) as Xml;
  return {
    xyz: numbers(o.xyz, 3, 0) as Vec3,
    rpy: numbers(o.rpy, 3, 0) as Vec3,
  };
}

/** A joint's axis, normalised; (1, 0, 0) when absent or zero (URDF spec). */
function axisOf(node: unknown): Vec3 {
  const [x, y, z] = numbers((node as Xml | undefined)?.xyz, 3, 0);
  const length = Math.hypot(x, y, z);
  return length > 0 ? [x / length, y / length, z / length] : [1, 0, 0];
}

/** A joint's range (an end left out is 0, URDF spec), when it is valid. */
function limitOf(node: unknown): UrdfJoint["limit"] {
  const l = (Array.isArray(node) ? node[0] : node) as Xml | undefined;
  if (!l) return undefined;
  const lower = Number(l.lower ?? 0);
  const upper = Number(l.upper ?? 0);
  return Number.isFinite(lower) && Number.isFinite(upper) && lower <= upper
    ? { lower, upper }
    : undefined;
}

function colorOf(material: unknown, named: Map<string, UrdfVisual["color"]>) {
  const m = (Array.isArray(material) ? material[0] : material) as
    Xml | undefined;
  if (!m) return undefined;
  const rgba = (m.color as Xml | undefined)?.rgba;
  if (rgba !== undefined) return numbers(rgba, 4, 1) as UrdfVisual["color"];
  return typeof m.name === "string" ? named.get(m.name) : undefined;
}

export function parseUrdf(xml: string): Urdf {
  if (xml.length > MAX_URDF_BYTES) throw new UrdfError("URDF file too large");
  try {
    assertNoDtd(xml);
  } catch (e) {
    throw new UrdfError((e as Error).message);
  }
  let doc: Xml;
  try {
    doc = parser.parse(xml) as Xml;
  } catch (e) {
    throw new UrdfError(
      `not valid XML: ${(e as Error).message.split("\n")[0]}`,
    );
  }
  const robot = doc.robot as Xml | undefined;
  if (!robot) throw new UrdfError("no <robot> element");

  // Top-level <material name="…"><color rgba="…"/></material> definitions.
  const named = new Map<string, UrdfVisual["color"]>();
  for (const m of (robot.material as Xml[] | undefined) ?? []) {
    const rgba = (m.color as Xml | undefined)?.rgba;
    if (typeof m.name === "string" && rgba !== undefined) {
      named.set(m.name, numbers(rgba, 4, 1) as UrdfVisual["color"]);
    }
  }

  const linkNodes = (robot.link as Xml[] | undefined) ?? [];
  if (linkNodes.length === 0) throw new UrdfError("no links");
  if (linkNodes.length > MAX_LINKS) throw new UrdfError("too many links");

  let visualCount = 0;
  const links: UrdfLink[] = linkNodes.map((l) => {
    const visuals: UrdfVisual[] = [];
    for (const v of (l.visual as Xml[] | undefined) ?? []) {
      const mesh = (v.geometry as Xml | undefined)?.mesh as Xml | undefined;
      if (!mesh || typeof mesh.filename !== "string") continue; // boxes, cylinders: skipped
      if (++visualCount > MAX_VISUALS) throw new UrdfError("too many visuals");
      visuals.push({
        meshRef: mesh.filename,
        scale: numbers(mesh.scale, 3, 1) as Vec3,
        origin: origin(v.origin),
        color: colorOf(v.material, named),
      });
    }
    return { name: String(l.name ?? ""), visuals };
  });

  const joints: UrdfJoint[] = ((robot.joint as Xml[] | undefined) ?? []).map(
    (j) => ({
      name: String(j.name ?? ""),
      type: String(j.type ?? "fixed"),
      parent: String((j.parent as Xml | undefined)?.link ?? ""),
      child: String((j.child as Xml | undefined)?.link ?? ""),
      origin: origin(j.origin),
      axis: axisOf(j.axis),
      limit: limitOf(j.limit),
    }),
  );

  const linkNames = new Set(links.map((l) => l.name));
  const children = new Set(joints.map((j) => j.child));
  const roots = links.filter((l) => !children.has(l.name));
  if (roots.length !== 1) {
    throw new UrdfError(`expected one root link, found ${roots.length}`);
  }
  for (const j of joints) {
    if (!linkNames.has(j.parent) || !linkNames.has(j.child)) {
      throw new UrdfError(`joint ${j.name} refers to a missing link`);
    }
  }
  return { name: String(robot.name ?? ""), links, joints, root: roots[0].name };
}
