import {
  Document,
  type Material,
  type Mesh,
  type Node,
  NodeIO,
} from "@gltf-transform/core";
import {
  EXTMeshoptCompression,
  KHRMeshQuantization,
} from "@gltf-transform/extensions";
import { meshopt, quantize, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import type { Urdf, UrdfOrigin, Vec3 } from "./urdf";

// Build the stored 3D preview: one glTF binary, meshopt-compressed.
// URDF robots: one node per link (extras.link), placed by its joint origin;
// visual meshes as children (extras.mesh = repository path).
// Robots without URDF: one node per printable part (extras.part).

/** Bump when the output changes, so cached previews are rebuilt. */
export const CONVERTER_VERSION = "2";

export interface PreviewSource {
  repository: string;
  commit: string;
  license: string;
}

export type PreviewInput =
  | {
      kind: "urdf";
      urdf: Urdf;
      /** Resolved meshes by their URDF reference. */
      meshes: Map<
        string,
        { path: string; positions: Float32Array<ArrayBuffer> }
      >;
    }
  | {
      kind: "parts";
      parts: Array<{ path: string; positions: Float32Array<ArrayBuffer> }>;
    };

type Quat = [number, number, number, number];

const multiply = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];

/** URDF rpy (fixed axes X, then Y, then Z) → quaternion [x, y, z, w]. */
export function rpyToQuaternion([roll, pitch, yaw]: Vec3): Quat {
  const qx: Quat = [Math.sin(roll / 2), 0, 0, Math.cos(roll / 2)];
  const qy: Quat = [0, Math.sin(pitch / 2), 0, Math.cos(pitch / 2)];
  const qz: Quat = [0, 0, Math.sin(yaw / 2), Math.cos(yaw / 2)];
  return multiply(qz, multiply(qy, qx));
}

function place(node: Node, origin: UrdfOrigin) {
  node.setTranslation(origin.xyz).setRotation(rpyToQuaternion(origin.rpy));
}

/** URDF and CAD files are Z-up; glTF is Y-up. */
const Z_UP_TO_Y_UP: Quat = [-Math.SQRT1_2, 0, 0, Math.SQRT1_2];

export async function buildPreviewGlb(
  input: PreviewInput,
  source: PreviewSource,
): Promise<{ glb: Uint8Array; triangles: number }> {
  const doc = new Document();
  doc
    .getRoot()
    .getAsset().generator = `Robotheca preview converter ${CONVERTER_VERSION}`;
  doc
    .getRoot()
    .getAsset().copyright = `${source.license}. Preview converted from ${source.repository} at ${source.commit}; original files on GitHub.`;
  doc.getRoot().setExtras({ ...source, converter: CONVERTER_VERSION });

  const buffer = doc.createBuffer();
  const scene = doc.createScene("robot");
  const top = doc.createNode("robot").setRotation(Z_UP_TO_Y_UP);
  scene.addChild(top);

  const materials = new Map<string, Material>();
  const materialFor = (color?: [number, number, number, number]) => {
    const rgba = color ?? [0.79, 0.83, 0.88, 1];
    const key = rgba.join(",");
    if (!materials.has(key)) {
      materials.set(
        key,
        doc
          .createMaterial(`color ${key}`)
          .setBaseColorFactor(rgba)
          .setRoughnessFactor(0.7)
          .setMetallicFactor(0),
      );
    }
    return materials.get(key)!;
  };

  // One position accessor per file, shared by every mesh using it.
  const accessors = new Map<string, ReturnType<Document["createAccessor"]>>();
  let triangles = 0;
  const meshFor = (
    path: string,
    positions: Float32Array<ArrayBuffer>,
    color?: [number, number, number, number],
  ): Mesh => {
    if (!accessors.has(path)) {
      accessors.set(
        path,
        doc
          .createAccessor(path)
          .setType("VEC3")
          .setArray(positions)
          .setBuffer(buffer),
      );
      triangles += positions.length / 9;
    }
    const primitive = doc
      .createPrimitive()
      .setAttribute("POSITION", accessors.get(path)!)
      .setMaterial(materialFor(color));
    return doc.createMesh(path).addPrimitive(primitive);
  };

  if (input.kind === "urdf") {
    const { urdf, meshes } = input;
    const nodes = new Map<string, Node>();
    for (const link of urdf.links) {
      const node = doc.createNode(link.name).setExtras({ link: link.name });
      for (const visual of link.visuals) {
        const mesh = meshes.get(visual.meshRef);
        if (!mesh) continue; // missing meshes are reported elsewhere
        const child = doc
          .createNode(mesh.path.split("/").pop())
          .setExtras({ mesh: mesh.path })
          .setScale(visual.scale)
          .setMesh(meshFor(mesh.path, mesh.positions, visual.color));
        place(child, visual.origin);
        node.addChild(child);
      }
      nodes.set(link.name, node);
    }
    for (const joint of urdf.joints) {
      const child = nodes.get(joint.child)!;
      place(child, joint.origin);
      child.setExtras({
        ...child.getExtras(),
        joint: joint.name,
        jointType: joint.type,
        // Since converter 2: the viewer moves joints within these.
        axis: joint.axis,
        ...(joint.limit && {
          lower: joint.limit.lower,
          upper: joint.limit.upper,
        }),
      });
      nodes.get(joint.parent)!.addChild(child);
    }
    top.addChild(nodes.get(urdf.root)!);
  } else {
    for (const part of input.parts) {
      const name = part.path.split("/").pop()!;
      top.addChild(
        doc
          .createNode(name)
          .setExtras({ part: part.path })
          .setMesh(meshFor(part.path, part.positions)),
      );
    }
  }

  await MeshoptEncoder.ready;
  await doc.transform(
    weld(),
    quantize(),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  const io = new NodeIO()
    .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
    .registerDependencies({ "meshopt.encoder": MeshoptEncoder });
  return { glb: await io.writeBinary(doc), triangles };
}
