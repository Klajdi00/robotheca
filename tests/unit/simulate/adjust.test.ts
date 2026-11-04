import loadMujoco from "@mujoco/mujoco";
import { describe, expect, it } from "vitest";
import {
  type repoFetcher,
  ViewerError,
} from "@/components/robots/model-viewer/download";
import { adjustmentFor, possibleInertia } from "@/lib/simulate/adjust";
import { compileModel } from "@/lib/simulate/compile";
import { heldSimulation } from "@/lib/simulate/held";
import { simulatorFiles } from "@/lib/simulate/job";
import { planWithFiles } from "@/lib/simulate/plan";
import { cubeStl } from "../../fixtures/stl";

// Physics adjusted to run in the browser (the owner's yes of 2026-11-04):
// MuJoCo refused CamBot and NormaCore (a moving part without mass), Spot
// Micro Leika and WheelLeg (an inertia that is not physically possible)
// and K2 (a mesh too thin to hold a volume). The browser loads such a
// robot again with the smallest change, and its pages list the change.

describe("which change a refusal calls for", () => {
  it("reads MuJoCo's own words", () => {
    expect(
      adjustmentFor(
        "Error: mass and inertia of moving bodies must be larger than mjMINVAL\nElement name 'link1', id 1",
      ),
    ).toBe("minimum_mass");
    expect(
      adjustmentFor(
        "Error: error 'inertia must have positive eigenvalues' in fullinertia",
      ),
    ).toBe("inertia");
    expect(
      adjustmentFor(
        "Error: mesh volume is too small: m15_adapter . Try setting inertia to shell",
      ),
    ).toBe("mesh_shell");
    // Errors in the creator's files that no physics change mends.
    expect(adjustmentFor("XML Error: repeated element: 'material'")).toBe(null);
    expect(adjustmentFor("Error: size 0 must be positive in geom")).toBe(null);
  });

  it("tells a possible inertia from an impossible one", () => {
    expect(possibleInertia([1e-3, 1e-3, 1e-3, 0, 0, 0])).toBe(true);
    expect(possibleInertia([1e-3, 1e-3, 1e-3, 2e-3, 0, 0])).toBe(false);
    expect(possibleInertia([-1e-3, 1e-3, 1e-3, 0, 0, 0])).toBe(false);
  });

  it("holds back, by repository, a robot that came apart when checked by eye", () => {
    expect(heldSimulation("https://github.com/open-thought/cambot")).toMatch(
      /come apart/,
    );
    expect(heldSimulation("https://github.com/someone/other")).toBe(null);
  });
});

const urdf = (head: string) => `<?xml version="1.0"?>
<robot name="arm">
  <link name="base">
    <inertial><mass value="0.5"/><inertia ixx="0.001" iyy="0.001" izz="0.001" ixy="0" ixz="0" iyz="0"/></inertial>
    <visual><geometry><mesh filename="meshes/base.stl"/></geometry></visual>
  </link>
  <link name="head">
    ${head}
    <visual><geometry><mesh filename="meshes/head.stl"/></geometry></visual>
  </link>
  <joint name="neck" type="revolute">
    <parent link="base"/><child link="head"/>
    <origin xyz="0 0 0.1"/><axis xyz="0 0 1"/>
    <limit lower="-1" upper="1" effort="1" velocity="1"/>
  </joint>
</robot>`;

async function load(text: string) {
  const URDF_PATH = "urdf/arm.urdf";
  const tree = new Map<string, number>([
    [URDF_PATH, text.length],
    ["urdf/meshes/base.stl", 684],
    ["urdf/meshes/head.stl", 684],
  ]);
  const robot = {
    slug: "arm",
    name: "Arm",
    sourceRepo: "https://github.com/someone/arm",
    sourceRef: "a".repeat(40),
    repoTree: [...tree],
    model: {
      kind: "URDF" as const,
      urdfPath: URDF_PATH,
      files: [],
      originalBytes: 0,
    },
  };
  const bytes = new Map<string, Uint8Array<ArrayBuffer>>([
    [URDF_PATH, new TextEncoder().encode(text)],
    ["urdf/meshes/base.stl", cubeStl(0.05) as Uint8Array<ArrayBuffer>],
    ["urdf/meshes/head.stl", cubeStl(0.05) as Uint8Array<ArrayBuffer>],
  ]);
  const fetcher: typeof repoFetcher = () => async (path, options) => {
    const found = bytes.get(path);
    if (!found) throw new ViewerError("download", `${path} is not there`);
    options.onBytes(found.byteLength);
    return found;
  };
  const mujoco = await loadMujoco();
  const plan = planWithFiles(
    robot,
    simulatorFiles(URDF_PATH, text, tree).files,
  )!;
  const { model, source } = await compileModel(
    mujoco,
    plan,
    { onProgress() {}, onStage() {} },
    new AbortController().signal,
    fetcher,
  );
  const nbody = model.nbody;
  model.delete();
  return { nbody, adjustments: source.adjustments };
}

describe("compileModel with adjusted physics", () => {
  it("loads a creator's model as it is when MuJoCo accepts it", async () => {
    const { adjustments } = await load(
      urdf(
        `<inertial><mass value="0.1"/><inertia ixx="0.001" iyy="0.001" izz="0.001" ixy="0" ixz="0" iyz="0"/></inertial>`,
      ),
    );
    expect(adjustments).toBeUndefined();
  }, 60_000);

  it("gives a moving part without mass MuJoCo's smallest mass", async () => {
    const { nbody, adjustments } = await load(
      urdf(
        `<inertial><mass value="0"/><inertia ixx="0" iyy="0" izz="0" ixy="0" ixz="0" iyz="0"/></inertial>`,
      ),
    );
    expect(adjustments).toEqual(["minimum_mass"]);
    expect(nbody).toBe(2);
  }, 60_000);

  it("keeps the main values of an inertia that is not physically possible", async () => {
    const { adjustments } = await load(
      urdf(
        `<inertial><mass value="0.1"/><inertia ixx="0.001" iyy="0.001" izz="0.001" ixy="0.002" ixz="0" iyz="0"/></inertial>`,
      ),
    );
    expect(adjustments).toEqual(["inertia"]);
  }, 60_000);
});
