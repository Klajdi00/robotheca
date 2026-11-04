import loadMujoco from "@mujoco/mujoco";
import { describe, expect, it } from "vitest";
import {
  type repoFetcher,
  ViewerError,
} from "@/components/robots/model-viewer/download";
import { compileModel } from "@/lib/simulate/compile";
import { simulatorFiles } from "@/lib/simulate/job";
import { planWithFiles } from "@/lib/simulate/plan";
import {
  rewriteMeshRefs,
  simulatorName,
  urdfMeshRefs,
} from "@/lib/simulate/urdf-meshes";
import { cubeStl } from "../../fixtures/stl";

// "Try it in the browser" failed on Poppy Humanoid (the owner, 2026-11-04):
// "Error opening file 'package:/meshes/pelvis_respondable.STL'". Its URDF
// names meshes with package:// paths, its collision meshes were never
// downloaded, and ten names differ from the files in letter case only.

const inertial = `<inertial><mass value="0.5"/><inertia ixx="0.001" iyy="0.001" izz="0.001" ixy="0" ixz="0" iyz="0"/></inertial>`;
const URDF = `<?xml version="1.0"?>
<robot name="poppy_like">
  <link name="pelvis">
    ${inertial}
    <visual><geometry><mesh filename="package://meshes/pelvis_visual.STL"/></geometry></visual>
    <collision><geometry><mesh filename="package://meshes/pelvis_respondable.STL"/></geometry></collision>
  </link>
  <link name="head">
    ${inertial}
    <visual><geometry><mesh filename='../meshes/head_visual.STL' scale="1 1 1"/></geometry></visual>
    <collision><geometry><mesh filename="package://meshes/head_respondable.STL"/></geometry></collision>
  </link>
  <joint name="neck" type="revolute">
    <parent link="pelvis"/><child link="head"/>
    <origin xyz="0 0 0.1"/><axis xyz="0 0 1"/>
    <limit lower="-1" upper="1" effort="1" velocity="1"/>
  </joint>
</robot>`;

const URDF_PATH = "hardware/URDF/robots/poppy.URDF";
const TREE = new Map<string, number>([
  [URDF_PATH, URDF.length],
  ["hardware/URDF/meshes/pelvis_visual.STL", 684],
  ["hardware/URDF/meshes/pelvis_respondable.STL", 684],
  ["hardware/URDF/meshes/head_visual.STL", 684],
  // The case difference: the file is .stl, the URDF says .STL.
  ["hardware/URDF/meshes/head_respondable.stl", 684],
]);

describe("urdfMeshRefs", () => {
  it("lists visual and collision meshes once each, in the file's order", () => {
    expect(urdfMeshRefs(URDF)).toEqual([
      "package://meshes/pelvis_visual.STL",
      "package://meshes/pelvis_respondable.STL",
      "../meshes/head_visual.STL",
      "package://meshes/head_respondable.STL",
    ]);
    expect(
      urdfMeshRefs(
        `${URDF}<mesh filename="package://meshes/pelvis_visual.STL"/>`,
      ),
    ).toHaveLength(4);
  });
});

describe("rewriteMeshRefs", () => {
  it("rewrites known references only, other attributes kept", () => {
    const out = rewriteMeshRefs(
      URDF,
      new Map([["../meshes/head_visual.STL", "m2_head_visual.stl"]]),
    );
    expect(out).toContain(
      `<mesh filename="m2_head_visual.stl" scale="1 1 1"/>`,
    );
    expect(out).toContain(`filename="package://meshes/pelvis_visual.STL"`);
  });
});

describe("simulatorName", () => {
  it("has no folder, a number of its own and a lower-case extension", () => {
    expect(simulatorName(0, "a/b/pelvis_visual.STL")).toBe(
      "m0_pelvis_visual.stl",
    );
    expect(simulatorName(7, "a/b/odd name (1).obj")).toBe("m7_odd_name_1_.obj");
  });
});

describe("simulatorFiles", () => {
  it("finds every mesh at the commit, letter case aside, and lists the rest", () => {
    const { files, missing } = simulatorFiles(
      URDF_PATH,
      `${URDF}<mesh filename="package://meshes/gone.stl"/>`,
      TREE,
    );
    expect(files.map((f) => f.path)).toEqual([
      URDF_PATH,
      "hardware/URDF/meshes/pelvis_visual.STL",
      "hardware/URDF/meshes/pelvis_respondable.STL",
      "hardware/URDF/meshes/head_visual.STL",
      "hardware/URDF/meshes/head_respondable.stl",
    ]);
    expect(missing).toEqual(["package://meshes/gone.stl"]);
  });
});

describe("compileModel with MuJoCo", () => {
  const robot = {
    slug: "poppy-like",
    name: "Poppy-like",
    sourceRepo: "https://github.com/someone/poppy-like",
    sourceRef: "a".repeat(40),
    repoTree: [...TREE],
    model: {
      kind: "URDF" as const,
      urdfPath: URDF_PATH,
      files: [],
      originalBytes: 0,
    },
  };
  const bytes = new Map<string, Uint8Array<ArrayBuffer>>([
    [URDF_PATH, new TextEncoder().encode(URDF)],
    ...[...TREE.keys()]
      .filter((p) => p !== URDF_PATH)
      .map((p) => [p, cubeStl(0.05) as Uint8Array<ArrayBuffer>] as const),
  ]);
  const fetcher: typeof repoFetcher = () => async (path, options) => {
    const found = bytes.get(path);
    if (!found) throw new ViewerError("download", `${path} is not there`);
    options.onBytes(found.byteLength);
    return found;
  };
  const noop = { onProgress() {}, onStage() {} };

  it("loads a URDF whose meshes have package:// paths and other letter case", async () => {
    const mujoco = await loadMujoco();
    const { files } = simulatorFiles(URDF_PATH, URDF, TREE);
    const plan = planWithFiles(robot, files)!;
    const { model, source } = await compileModel(
      mujoco,
      plan,
      noop,
      new AbortController().signal,
      fetcher,
    );
    expect(source.kind).toBe("urdf");
    expect(model.nmesh).toBe(4);
    // The world (the pelvis has no joint: MuJoCo merges it in) and the head.
    expect(model.nbody).toBe(2);
    model.delete();
  }, 60_000);

  it("still refuses a URDF whose mesh is not in the repository", async () => {
    const mujoco = await loadMujoco();
    const { files } = simulatorFiles(URDF_PATH, URDF, TREE);
    // The collision mesh left out, as the viewer's list leaves it out.
    const plan = planWithFiles(
      robot,
      files.filter((f) => !f.path.endsWith("pelvis_respondable.STL")),
    )!;
    await expect(
      compileModel(mujoco, plan, noop, new AbortController().signal, fetcher),
    ).rejects.toThrow(/MuJoCo couldn't read the URDF: .*pelvis_respondable/);
  }, 60_000);
});
