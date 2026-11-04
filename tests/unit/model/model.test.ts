import { type Node, NodeIO } from "@gltf-transform/core";
import {
  EXTMeshoptCompression,
  KHRMeshQuantization,
} from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import { describe, expect, it, vi } from "vitest";
import {
  buildPreviewGlb,
  parseStl,
  parseUrdf,
  planPartsModel,
  planUrdfModel,
  previewAllowed,
  resolveMeshRef,
  rpyToQuaternion,
  StlError,
  UrdfError,
} from "@/lib/model";
import { planModel } from "@/lib/ingest/model";
import { cubeStl } from "../../fixtures/stl";

const URDF = `<?xml version="1.0"?>
<robot name="test_arm">
  <material name="blue"><color rgba="0 0 1 1"/></material>
  <link name="base">
    <visual>
      <origin xyz="0 0 0.1" rpy="0 0 0"/>
      <geometry><mesh filename="meshes/base.stl" scale="0.001 0.001 0.001"/></geometry>
      <material name="blue"/>
    </visual>
    <collision><geometry><mesh filename="meshes/base_collision.stl"/></geometry></collision>
  </link>
  <link name="arm">
    <visual>
      <geometry><mesh filename="package://test_arm/meshes/arm.stl"/></geometry>
    </visual>
    <visual><geometry><box size="1 1 1"/></geometry></visual>
  </link>
  <joint name="shoulder" type="revolute">
    <parent link="base"/><child link="arm"/>
    <origin xyz="0 0 0.2" rpy="0 0 1.5707963"/>
  </joint>
</robot>`;

const tree = new Map([
  ["description/test.urdf", URDF.length],
  ["description/meshes/base.stl", 684],
  ["description/meshes/arm.stl", 684],
  ["description/meshes/base_collision.stl", 684],
  ["stl/a.stl", 1000],
  ["stl/sub/b.STL", 2000],
  ["stl/readme.md", 10],
]);

describe("URDF", () => {
  it("reads links, visual meshes, colours and joints", () => {
    const urdf = parseUrdf(URDF);
    expect(urdf.name).toBe("test_arm");
    expect(urdf.root).toBe("base");
    expect(
      urdf.links.map((l) => [l.name, l.visuals.map((v) => v.meshRef)]),
    ).toEqual([
      ["base", ["meshes/base.stl"]],
      ["arm", ["package://test_arm/meshes/arm.stl"]],
    ]);
    expect(urdf.links[0].visuals[0]).toMatchObject({
      scale: [0.001, 0.001, 0.001],
      origin: { xyz: [0, 0, 0.1], rpy: [0, 0, 0] },
      color: [0, 0, 1, 1],
    });
    expect(urdf.joints[0]).toMatchObject({
      name: "shoulder",
      parent: "base",
      child: "arm",
    });
  });

  it.each([
    ["not XML", "<robot><link"],
    ["no robot", "<model/>"],
    ["no links", "<robot name='x'/>"],
    ["two roots", "<robot><link name='a'/><link name='b'/></robot>"],
    [
      "joint to a missing link",
      "<robot><link name='a'/><joint name='j'><parent link='a'/><child link='zz'/></joint></robot>",
    ],
  ])("rejects %s", (_, xml) => {
    expect(() => parseUrdf(xml)).toThrow(UrdfError);
  });

  // docs/SECURITY.md §1.2: no DTD, no entity declaration, whatever they do.
  it.each([
    [
      "an external entity",
      `<?xml version="1.0"?><!DOCTYPE robot [<!ENTITY x SYSTEM "file:///etc/passwd">]><robot name="&x;"><link name="a"/></robot>`,
    ],
    [
      "an external DTD",
      `<?xml version="1.0"?><!DOCTYPE robot SYSTEM "http://example.com/robot.dtd"><robot name="r"><link name="a"/></robot>`,
    ],
    [
      "billion laughs",
      `<?xml version="1.0"?><!DOCTYPE r [<!ENTITY a "aaaaaaaaaa"><!ENTITY b "&a;&a;&a;&a;&a;&a;&a;&a;&a;&a;"><!ENTITY c "&b;&b;&b;&b;&b;&b;&b;&b;&b;&b;">]><robot name="&c;"><link name="a"/></robot>`,
    ],
    [
      "an entity used in an attribute",
      `<!DOCTYPE robot [<!ENTITY m "../../../secret.stl">]><robot name="r"><link name="a"><visual><geometry><mesh filename="&m;"/></geometry></visual></link></robot>`,
    ],
    [
      "a lowercase and spaced declaration",
      `<?xml version="1.0"?>\n<! doctype robot>\n<robot name="r"><link name="a"/></robot>`,
    ],
  ])("refuses %s", (_, xml) => {
    expect(() => parseUrdf(xml)).toThrow(UrdfError);
    expect(() => parseUrdf(xml)).toThrow(/DTDs and entity declarations/);
  });

  it("never reaches the network while reading a URDF", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const xml = `<?xml version="1.0"?><!DOCTYPE robot SYSTEM "http://example.com/robot.dtd"><robot name="r"><link name="a"/></robot>`;
    expect(() => parseUrdf(xml)).toThrow(UrdfError);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});

describe("mesh paths", () => {
  const files = [...tree.keys()];
  it("resolves relative and package:// references inside the repository", () => {
    expect(
      resolveMeshRef("meshes/base.stl", "description/test.urdf", files),
    ).toBe("description/meshes/base.stl");
    expect(
      resolveMeshRef(
        "package://test_arm/meshes/arm.stl",
        "description/test.urdf",
        files,
      ),
    ).toBe("description/meshes/arm.stl");
  });

  it.each([
    "../../etc/passwd",
    "https://evil.example/arm.stl",
    "file:///etc/passwd",
    "/description/meshes/base.stl",
    "meshes/nope.stl",
    "package://x/../../secret.stl",
  ])("refuses %s", (ref) => {
    expect(resolveMeshRef(ref, "description/test.urdf", files)).toBeNull();
  });

  it("picks the package:// match closest to the URDF", () => {
    const two = [
      "a/robot/urdf/r.urdf",
      "a/robot/meshes/x.stl",
      "b/other/meshes/x.stl",
    ];
    expect(
      resolveMeshRef("package://p/meshes/x.stl", "a/robot/urdf/r.urdf", two),
    ).toBe("a/robot/meshes/x.stl");
  });

  // HOPEJr (onshape-to-robot): package://hope_jr_description/hope_right_leg/
  // x.stl, with the meshes next to robot.urdf.
  it("finds a package:// mesh of the same name next to the URDF when nothing else matches", () => {
    const flat = [
      "Humanoid/URDF/Right_Leg/robot.urdf",
      "Humanoid/URDF/Right_Leg/4x7x2.5_10.stl",
      "Humanoid/URDF/Left_Leg/hip.stl",
    ];
    const urdf = "Humanoid/URDF/Right_Leg/robot.urdf";
    expect(
      resolveMeshRef(
        "package://hope/hope_right_leg/4x7x2.5_10.stl",
        urdf,
        flat,
      ),
    ).toBe("Humanoid/URDF/Right_Leg/4x7x2.5_10.stl");
    // Only next to the URDF: not a file of that name elsewhere.
    expect(
      resolveMeshRef("package://hope/hope_right_leg/hip.stl", urdf, flat),
    ).toBeNull();
    expect(
      resolveMeshRef("package://hope/x/../../robot.urdf", urdf, flat),
    ).toBeNull();
  });

  // Poppy Humanoid (2026-11-04): its URDF names "head_respondable.STL", the
  // repository holds "head_respondable.stl"; GitHub tells them apart.
  it("finds a mesh whose name differs only in letter case", () => {
    const repo = [
      "hardware/URDF/robots/Poppy_Humanoid.URDF",
      "hardware/URDF/meshes/head_respondable.stl",
      "hardware/URDF/meshes/pelvis_visual.STL",
    ];
    const urdf = "hardware/URDF/robots/Poppy_Humanoid.URDF";
    expect(
      resolveMeshRef("package://meshes/head_respondable.STL", urdf, repo),
    ).toBe("hardware/URDF/meshes/head_respondable.stl");
    expect(resolveMeshRef("../meshes/PELVIS_visual.stl", urdf, repo)).toBe(
      "hardware/URDF/meshes/pelvis_visual.STL",
    );
  });

  it("takes the exact name first, and no file when two differ only in case", () => {
    const both = ["u/r.urdf", "u/x.stl", "u/x.STL"];
    expect(resolveMeshRef("x.STL", "u/r.urdf", both)).toBe("u/x.STL");
    expect(resolveMeshRef("X.stl", "u/r.urdf", both)).toBeNull();
  });
});

describe("STL", () => {
  it("reads binary and ASCII files", () => {
    expect(parseStl(cubeStl()).length).toBe(12 * 9);
    const ascii = new TextEncoder().encode(
      "solid t\nfacet normal 0 0 1\nouter loop\nvertex 0 0 0\nvertex 1 0 0\nvertex 0 1 0\nendloop\nendfacet\nendsolid t\n",
    );
    expect([...parseStl(ascii)]).toEqual([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  });

  it("rejects anything else", () => {
    expect(() => parseStl(new TextEncoder().encode("hello"))).toThrow(StlError);
    expect(() =>
      parseStl(new TextEncoder().encode("solid x\nvertex 1 2\n")),
    ).toThrow(StlError);
  });
});

describe("plans and eligibility", () => {
  it("lists the URDF and its visual meshes, not collision meshes", () => {
    const plan = planUrdfModel("description/test.urdf", parseUrdf(URDF), tree);
    expect(plan.files.map((f) => f.path)).toEqual([
      "description/test.urdf",
      "description/meshes/base.stl",
      "description/meshes/arm.stl",
    ]);
    expect(plan.originalBytes).toBe(URDF.length + 684 * 2);
    expect(plan.originalsPath).toBe("description");
    expect(plan.missing).toEqual([]);
  });

  it("reports meshes that are not in the repository", () => {
    const small = new Map([...tree].filter(([p]) => !p.endsWith("arm.stl")));
    expect(
      planUrdfModel("description/test.urdf", parseUrdf(URDF), small).missing,
    ).toEqual(["package://test_arm/meshes/arm.stl"]);
  });

  it("lists printable parts for robots without URDF", () => {
    expect(planPartsModel("stl/", tree)?.files.map((f) => f.path)).toEqual([
      "stl/a.stl",
      "stl/sub/b.STL",
    ]);
    expect(planPartsModel("cad/", tree)).toBeNull();
  });

  it("a preview needs commercial use allowed and no opt-out", () => {
    expect(previewAllowed({ commercialUse: "YES", previewOptOut: false })).toBe(
      true,
    );
    expect(previewAllowed({ commercialUse: "YES", previewOptOut: true })).toBe(
      false,
    );
    expect(
      previewAllowed({ commercialUse: "UNKNOWN", previewOptOut: false }),
    ).toBe(false);
    expect(previewAllowed({ commercialUse: "NO", previewOptOut: false })).toBe(
      false,
    );
  });
});

describe("preview", () => {
  it("rpy follows URDF conventions (yaw 90° about Z)", () => {
    const q = rpyToQuaternion([0, 0, Math.PI / 2]);
    expect(q.map((n) => +n.toFixed(4))).toEqual([0, 0, 0.7071, 0.7071]);
  });

  it("builds a compressed glTF with one node per link and the license notice", async () => {
    const urdf = parseUrdf(URDF);
    const meshes = new Map([
      [
        "meshes/base.stl",
        {
          path: "description/meshes/base.stl",
          positions: parseStl(cubeStl(100)),
        },
      ],
      [
        "package://test_arm/meshes/arm.stl",
        {
          path: "description/meshes/arm.stl",
          positions: parseStl(cubeStl(0.05)),
        },
      ],
    ]);
    const { glb, triangles } = await buildPreviewGlb(
      { kind: "urdf", urdf, meshes },
      {
        repository: "https://github.com/test/arm",
        commit: "a".repeat(40),
        license: "Apache-2.0",
      },
    );
    expect(triangles).toBe(24);
    expect(glb.byteLength).toBeLessThan(10_000);

    await MeshoptDecoder.ready;
    const io = new NodeIO()
      .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
      .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
    const doc = await io.readBinary(glb);
    expect(doc.getRoot().getAsset().copyright).toContain("Apache-2.0");
    expect(doc.getRoot().getAsset().copyright).toContain(
      "https://github.com/test/arm",
    );

    const links = doc
      .getRoot()
      .listNodes()
      .filter((n: Node) => n.getExtras().link)
      .map((n: Node) => n.getExtras().link);
    expect(links.sort()).toEqual(["arm", "base"]);
    // The arm hangs under the base link, placed by the joint origin.
    const arm = doc
      .getRoot()
      .listNodes()
      .find((n: Node) => n.getExtras().link === "arm")!;
    expect(arm.getParentNode()?.getExtras().link).toBe("base");
    expect(arm.getTranslation().map((n) => +n.toFixed(3))).toEqual([0, 0, 0.2]);
  });

  it("builds a parts preview with one node per file", async () => {
    const { glb } = await buildPreviewGlb(
      {
        kind: "parts",
        parts: [
          { path: "stl/a.stl", positions: parseStl(cubeStl()) },
          { path: "stl/b.stl", positions: parseStl(cubeStl(2)) },
        ],
      },
      {
        repository: "https://github.com/test/parts",
        commit: "b".repeat(40),
        license: "MIT",
      },
    );
    await MeshoptDecoder.ready;
    const io = new NodeIO()
      .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
      .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
    const doc = await io.readBinary(glb);
    const parts = doc
      .getRoot()
      .listNodes()
      .map((n: Node) => n.getExtras().part)
      .filter(Boolean);
    expect(parts).toEqual(["stl/a.stl", "stl/b.stl"]);
  });
});

describe("planModel (seed and import)", () => {
  const github = { owner: "o", repo: "r", url: "https://github.com/o/r" };
  const source = {
    tree: async () => new Map(),
    file: async () => new TextEncoder().encode(URDF),
  };
  const robot = (files: Record<string, string>) =>
    ({ files }) as unknown as Parameters<typeof planModel>[0];

  // HOPEJr before the sibling rule: an empty model is worse than none.
  it("never uses a URDF none of whose meshes are in the repository", async () => {
    const noMeshes = new Map([
      ["urdf/test.urdf", 2000],
      ["parts/a.stl", 100],
    ]);
    expect(
      await planModel(
        robot({ urdf: "urdf/test.urdf", parts_3d: "parts/" }),
        github,
        "sha",
        noMeshes,
        source,
      ),
    ).toMatchObject({
      plan: { kind: "PARTS", files: [{ path: "parts/a.stl" }] },
    });
    expect(
      await planModel(
        robot({ urdf: "urdf/test.urdf" }),
        github,
        "sha",
        noMeshes,
        source,
      ),
    ).toEqual({ error: "none of the URDF's meshes are in the repository" });
  });
});
