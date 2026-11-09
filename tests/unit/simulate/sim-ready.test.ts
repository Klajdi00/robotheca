import { afterEach, describe, expect, it, vi } from "vitest";
import { judgePhysics, type PhysicsMeasures } from "@/lib/simulate/physics";
import type { SimulationCheck } from "@/lib/simulate/plan";
import {
  simReady,
  simReadyShown,
  simulationFiles,
} from "@/lib/simulate/sim-ready";

// "Sim-ready" (BUILD_PLAN 2b): the model loads in MuJoCo as the creator
// wrote it, at the pinned commit, and passes the physics check.

const COMMIT = "a".repeat(40);
const measures: PhysicsMeasures = {
  seconds: 3,
  finite: true,
  unstable: false,
  extent: 0.4,
  maxDisplacement: 0.02,
  endSpeed: 0,
  endSpin: 0,
  movingBodies: 6,
  invalidMasses: 0,
  totalMass: 1,
  joints: 6,
  limited: 6,
  unlimitedHinges: 0,
  driven: 6,
  coupled: 0,
  tiltDegrees: null,
  endDrift: 0,
  fastestPart: null,
  heldJoints: 0,
  motors: 0,
};
const loaded: SimulationCheck = {
  commit: COMMIT,
  files: [{ path: "urdf/arm.urdf", size: 100 }],
  missing: [],
  ok: true,
  source: "urdf",
  error: null,
  physics: judgePhysics(measures),
  checkedAt: "2026-11-08T10:00:00.000Z",
};
const robot = (
  simulation: unknown,
  sourceRepo = "https://github.com/a/arm",
) => ({
  sourceRepo,
  sourceRef: COMMIT,
  // Stored as JSON, read back as JSON.
  simulation: JSON.parse(JSON.stringify(simulation ?? null)),
});

describe("simReady", () => {
  it("is ready when it loaded and passed the physics check at the pinned commit", () => {
    expect(simReady(robot(loaded))).toEqual({
      ready: true,
      commit: COMMIT,
      checkedAt: "2026-11-08T10:00:00.000Z",
      fallsOver: false,
    });
  });

  it("stays ready when it tips over without its controller, and says so (the owner, 2026-11-08)", () => {
    const fell = simReady(
      robot({
        ...loaded,
        physics: judgePhysics({ ...measures, tiltDegrees: 80 }),
      }),
    );
    expect(fell).toMatchObject({ ready: true, fallsOver: true });
    const leaned = simReady(
      robot({
        ...loaded,
        physics: judgePhysics({ ...measures, tiltDegrees: 20 }),
      }),
    );
    expect(leaned).toMatchObject({ ready: true, fallsOver: false });
  });

  it("is not ready without a check, or with one of another commit", () => {
    expect(simReady(robot(null))).toEqual({
      ready: false,
      reasons: ["Not checked yet."],
    });
    expect(simReady(robot({ ...loaded, commit: "b".repeat(40) }))).toEqual({
      ready: false,
      reasons: ["Checked at another commit: waiting for a new check."],
    });
  });

  it("is not ready when it did not load", () => {
    expect(
      simReady(
        robot({ ...loaded, ok: false, error: "MuJoCo refused it: bad mesh" }),
      ),
    ).toEqual({ ready: false, reasons: ["MuJoCo refused it: bad mesh"] });
  });

  it("is not ready before the physics check ran, or with an older one", () => {
    const { physics: _, ...before } = loaded;
    expect(simReady(robot(before))).toEqual({
      ready: false,
      reasons: ["Physics not checked yet."],
    });
    expect(
      simReady(
        robot({ ...loaded, physics: { ...loaded.physics, version: 0 } }),
      ),
    ).toEqual({
      ready: false,
      reasons: ["Checked with an older physics check."],
    });
  });

  it("gives the physics check's own reasons", () => {
    expect(
      simReady(
        robot({ ...loaded, physics: judgePhysics({ ...measures, driven: 5 }) }),
      ),
    ).toEqual({
      ready: false,
      reasons: ["1 joint has no motor and no effort limit."],
    });
  });

  it("judges stored measures with today's limits, without a new check (proposal B)", () => {
    // Stored by version 4 with the old verdict: popi shook in place.
    const stored = {
      ...judgePhysics({ ...measures, endSpeed: 0.52, endDrift: 0.001 }),
      passed: false,
      problems: ["It was still moving after 3 seconds (0.52 m/s)."],
    };
    expect(simReady(robot({ ...loaded, physics: stored })).ready).toBe(true);
  });

  it("is not ready when MuJoCo needed the creator's physics changed", () => {
    for (const a of ["minimum_mass", "inertia", "mesh_shell"]) {
      const result = simReady(robot({ ...loaded, adjustments: [a] }));
      expect(result.ready).toBe(false);
    }
  });

  it("stays ready when only a detailed mesh was simplified", () => {
    expect(
      simReady(robot({ ...loaded, adjustments: ["mesh_simplified"] })).ready,
    ).toBe(true);
  });

  it("is not ready when its 3D model is held: not the robot (the owner, 2026-11-09)", () => {
    for (const repo of [
      "https://github.com/loongOpen/MiniLoong",
      "https://github.com/MarcDcls/coconuts/",
      "https://github.com/choco-robot/HomeBot",
    ]) {
      const result = simReady(robot(loaded, repo));
      expect(result.ready).toBe(false);
      expect(result.ready === false && result.reasons[0]).toMatch(
        /is .*not|earlier generation/,
      );
    }
  });

  it("is not ready when held back after a check by eye, matched by repository", () => {
    const result = simReady(
      robot(loaded, "https://github.com/open-thought/cambot/"),
    );
    expect(result.ready).toBe(false);
    expect(result.ready === false && result.reasons[0]).toMatch(/come apart/);
  });
});

describe("simulationFiles", () => {
  const files = [
    { path: "urdf/arm.urdf", size: 100 },
    { path: "urdf/meshes/base.stl", size: 684, ref: "meshes/base.stl" },
  ];
  const simulated = (source: "urdf" | "mjcf", sourceRepo: string) => ({
    slug: "arm",
    name: "Arm",
    sourceRepo,
    sourceRef: COMMIT,
    repoTree: [
      ["urdf/arm.urdf", 100],
      ["urdf/meshes/base.stl", 684],
      ["urdf/scene.xml", 300],
    ],
    model: {
      kind: "URDF" as const,
      urdfPath: "urdf/arm.urdf",
      files,
      originalBytes: 784,
      simulation: { ...loaded, files, source },
    },
  });

  it("names the URDF, and the creator's scene when that is what loaded", () => {
    expect(
      simulationFiles(simulated("urdf", "https://github.com/a/arm")),
    ).toEqual({
      repo: "a/arm",
      commit: COMMIT,
      urdf: "urdf/arm.urdf",
      scene: null,
    });
    expect(
      simulationFiles(simulated("mjcf", "https://github.com/a/arm/"))?.scene,
    ).toBe("urdf/scene.xml");
  });

  it("is null for a held model: no 3D viewer, no simulation", () => {
    expect(
      simulationFiles(
        simulated("urdf", "https://github.com/choco-robot/HomeBot"),
      ),
    ).toBe(null);
  });

  it("is null off GitHub", () => {
    expect(
      simulationFiles(simulated("urdf", "https://oshwhub.com/a/arm")),
    ).toBe(null);
  });
});

describe("simReadyShown", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is off unless SIM_READY_LABEL is on (the owner, 2026-11-08)", () => {
    vi.stubEnv("SIM_READY_LABEL", "");
    expect(simReadyShown()).toBe(false);
    vi.stubEnv("SIM_READY_LABEL", "1");
    expect(simReadyShown()).toBe(false);
    vi.stubEnv("SIM_READY_LABEL", "on");
    expect(simReadyShown()).toBe(true);
  });
});
