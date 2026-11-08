import { type Node, NodeIO } from "@gltf-transform/core";
import {
  EXTMeshoptCompression,
  KHRMeshQuantization,
} from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import { describe, expect, it } from "vitest";
import {
  buildPreviewGlb,
  CONVERTER_VERSION,
  parseStl,
  parseUrdf,
} from "@/lib/model";
import { convertUrdfPreview } from "@/lib/model/urdf-convert";
import { cubeStl } from "../../fixtures/stl";

// The 3D viewer's moving joints (docs/VIEWER_PLAN.md step 2): each joint's
// axis and limits read from the URDF as written, carried in the preview
// (converter 2), nothing made up.

const URDF = `<?xml version="1.0"?>
<robot name="joints">
  <link name="base"><visual><geometry><mesh filename="base.stl"/></geometry></visual></link>
  <link name="arm"><visual><geometry><mesh filename="arm.stl"/></geometry></visual></link>
  <link name="wheel"><visual><geometry><mesh filename="wheel.stl"/></geometry></visual></link>
  <link name="slide"><visual><geometry><mesh filename="slide.stl"/></geometry></visual></link>
  <link name="tip"><visual><geometry><mesh filename="tip.stl"/></geometry></visual></link>
  <joint name="shoulder" type="revolute">
    <parent link="base"/><child link="arm"/>
    <axis xyz="0 0 2"/>
    <limit lower="-1.5" upper="1.5" effort="1" velocity="1"/>
  </joint>
  <joint name="spin" type="continuous">
    <parent link="base"/><child link="wheel"/>
    <axis xyz="0 1 0"/>
    <limit effort="1" velocity="1"/>
  </joint>
  <joint name="rail" type="prismatic">
    <parent link="arm"/><child link="slide"/>
    <limit lower="0" upper="0.05" effort="1" velocity="1"/>
  </joint>
  <joint name="broken" type="revolute">
    <parent link="slide"/><child link="tip"/>
    <axis xyz="0 0 0"/>
    <limit lower="1" upper="-1" effort="1" velocity="1"/>
  </joint>
</robot>`;

const MESHES = ["base", "arm", "wheel", "slide", "tip"];

async function read(glb: Uint8Array) {
  await MeshoptDecoder.ready;
  const io = new NodeIO()
    .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
    .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
  return io.readBinary(glb);
}

describe("URDF joints", () => {
  it("reads each joint's axis, normalised, and its limits as written", () => {
    const joints = new Map(parseUrdf(URDF).joints.map((j) => [j.name, j]));
    expect(joints.get("shoulder")?.axis).toEqual([0, 0, 1]);
    expect(joints.get("shoulder")?.limit).toEqual({ lower: -1.5, upper: 1.5 });
    // No range on a continuous joint: the viewer turns it a full circle.
    expect(joints.get("spin")?.limit).toEqual({ lower: 0, upper: 0 });
    // A missing axis is (1, 0, 0), as the URDF spec says.
    expect(joints.get("rail")?.axis).toEqual([1, 0, 0]);
    expect(joints.get("rail")?.limit).toEqual({ lower: 0, upper: 0.05 });
    // A zero axis falls back to (1, 0, 0); an upside-down range is dropped.
    expect(joints.get("broken")?.axis).toEqual([1, 0, 0]);
    expect(joints.get("broken")?.limit).toBeUndefined();
  });

  it("carries them in the preview, on each joint's child link", async () => {
    const urdf = parseUrdf(URDF);
    const meshes = new Map(
      MESHES.map((m) => [
        `${m}.stl`,
        { path: `${m}.stl`, positions: parseStl(cubeStl(0.01)) },
      ]),
    );
    const { glb } = await buildPreviewGlb(
      { kind: "urdf", urdf, meshes },
      {
        repository: "https://github.com/t/j",
        commit: "a".repeat(40),
        license: "MIT",
      },
    );
    const doc = await read(glb);
    expect(doc.getRoot().getExtras().converter).toBe(CONVERTER_VERSION);
    expect(CONVERTER_VERSION).toBe("2");
    const extras = (link: string) =>
      doc
        .getRoot()
        .listNodes()
        .find((n: Node) => n.getExtras().link === link)!
        .getExtras();
    expect(extras("arm")).toMatchObject({
      joint: "shoulder",
      jointType: "revolute",
      axis: [0, 0, 1],
      lower: -1.5,
      upper: 1.5,
    });
    expect(extras("slide")).toMatchObject({
      jointType: "prismatic",
      lower: 0,
      upper: 0.05,
    });
    // No valid range: nothing for the viewer to offer.
    expect(extras("tip").lower).toBeUndefined();
  });

  it("converts again from a stored plan, reading every file at the commit", async () => {
    const paths: string[] = [];
    const source = {
      file: async (_repo: unknown, sha: string, path: string) => {
        expect(sha).toBe("b".repeat(40));
        paths.push(path);
        return path.endsWith(".urdf")
          ? new TextEncoder().encode(URDF)
          : cubeStl(0.01);
      },
    };
    const { glb, triangles } = await convertUrdfPreview(source, {
      repo: { owner: "t", repo: "j", url: "https://github.com/t/j" },
      sha: "b".repeat(40),
      urdfPath: "robot/joints.urdf",
      files: [
        { path: "robot/joints.urdf", size: URDF.length },
        ...MESHES.map((m) => ({
          path: `robot/${m}.stl`,
          size: 684,
          ref: `${m}.stl`,
        })),
      ],
      source: {
        repository: "https://github.com/t/j",
        commit: "b".repeat(40),
        license: "MIT",
      },
    });
    expect(paths).toEqual([
      "robot/joints.urdf",
      ...MESHES.map((m) => `robot/${m}.stl`),
    ]);
    expect(triangles).toBe(60);
    const doc = await read(glb);
    expect(
      doc
        .getRoot()
        .listNodes()
        .some((n: Node) => n.getExtras().joint === "shoulder"),
    ).toBe(true);
  });
});
