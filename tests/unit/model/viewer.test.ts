import { describe, expect, it } from "vitest";
import {
  formatBytes,
  linkBom,
  meshBom,
  ORIGINALS_VIEWER_LIMIT,
  viewerModel,
} from "@/lib/model/viewer";

const SHA = "c".repeat(40);

type RobotInput = Parameters<typeof viewerModel>[0];
type StoredModel = NonNullable<RobotInput["model"]>;

const stored = (overrides: Partial<StoredModel> = {}): StoredModel => ({
  kind: "URDF",
  urdfPath: "urdf/arm.urdf",
  files: [
    { path: "urdf/arm.urdf", size: 4_000 },
    { path: "meshes/base.stl", size: 1_200_000, ref: "../meshes/base.stl" },
    {
      path: "meshes/gripper.stl",
      size: 800_000,
      ref: "../meshes/gripper.stl",
    },
  ],
  originalBytes: 2_004_000,
  originalsPath: "",
  missing: [],
  previewBytes: 210_000,
  converterVersion: "1",
  ...overrides,
});

const robot = (overrides: Partial<RobotInput> = {}): RobotInput => ({
  slug: "arm",
  sourceRepo: "https://github.com/test/arm",
  sourceRef: SHA,
  hardwareLicense: "CERN-OHL-P-2.0",
  commercialUse: "YES",
  previewOptOut: false,
  partLinks: { shoulder: 2, "gripper.stl": 1 },
  robothecaPartLinks: null,
  bomItems: [
    {
      position: 1,
      name: "Gripper",
      quantity: 1,
      unit: null,
      unitPrice: 4,
      totalPrice: 4,
      currency: "EUR",
      supplier: null,
      supplierUrl: null,
    },
    {
      position: 2,
      name: "Servo STS3215",
      quantity: 2,
      unit: null,
      unitPrice: 14.5,
      totalPrice: 29,
      currency: "EUR",
      supplier: "Feetech",
      supplierUrl: "https://www.feetechrc.com/sts3215",
    },
  ],
  model: stored(),
  ...overrides,
});

describe("viewer model", () => {
  it("uses the stored preview, at a URL pinned to the commit and converter", () => {
    const model = viewerModel(robot())!;
    expect(model.mode).toBe("preview");
    expect(model.previewUrl).toBe(`/robots/arm/preview.glb?v=${SHA}-1`);
    expect(model.previewBytes).toBe(210_000);
    expect(model.originalBytes).toBe(2_004_000);
  });

  it("falls back to the original files without a preview or after an opt-out", () => {
    const noPreview = robot({
      model: stored({ previewBytes: null, converterVersion: null }),
    });
    expect(viewerModel(noPreview)).toMatchObject({
      mode: "originals",
      previewUrl: null,
    });
    // A stored preview is never offered once the creator has opted out.
    expect(viewerModel(robot({ previewOptOut: true }))).toMatchObject({
      mode: "originals",
      previewUrl: null,
      previewBytes: null,
    });
  });

  // The owner, 2026-11-09 (toddlerbot): a preview stored while the licence
  // read YES is never shown once commercial use reads NO or UNKNOWN.
  it("shows the original files, never a stored preview, without commercial use", () => {
    for (const commercialUse of ["NO", "UNKNOWN"] as const) {
      expect(viewerModel(robot({ commercialUse }))).toMatchObject({
        mode: "originals",
        previewUrl: null,
        previewBytes: null,
        note: null,
      });
    }
  });

  it("does not load original files above the browser limit", () => {
    const big = robot({
      previewOptOut: true,
      model: stored({ originalBytes: ORIGINALS_VIEWER_LIMIT + 1 }),
    });
    expect(viewerModel(big)?.mode).toBe("too-large");
  });

  it("has nothing to show without a model or meshes", () => {
    expect(viewerModel(robot({ model: null }))).toBeNull();
    const urdfOnly = robot({
      model: stored({ files: [{ path: "urdf/arm.urdf", size: 4_000 }] }),
    });
    expect(viewerModel(urdfOnly)).toBeNull();
  });

  // The owner, 2026-11-08: Bambot's model is a Unitree G1 (held.ts).
  it("shows no model held back after a check by eye", () => {
    expect(
      viewerModel(robot({ sourceRepo: "https://github.com/timqian/bambot" })),
    ).toBeNull();
  });

  it("maps part_links to parts list lines, by link or mesh name", () => {
    const model = viewerModel(robot())!;
    expect(model.hasPartLinks).toBe(true);
    expect(linkBom(model, "shoulder")).toMatchObject({
      line: 2,
      name: "Servo STS3215",
      quantity: 2,
      supplier: "Feetech",
      addedBy: "creator",
    });
    expect(meshBom(model, "meshes/gripper.stl")).toMatchObject({
      line: 1,
      name: "Gripper",
    });
    expect(linkBom(model, "base")).toBeNull();
    expect(meshBom(model, "meshes/base.stl")).toBeNull();
    // A line number that is not in the parts list is ignored.
    const wrong = viewerModel(robot({ partLinks: { base: 9 } }))!;
    expect(wrong.partBom).toEqual({});
    expect(wrong.hasPartLinks).toBe(false);
  });

  it("tells Robotheca's links from the creator's, and the creator's win", () => {
    const model = viewerModel(
      robot({
        partLinks: { "gripper.stl": 1 },
        robothecaPartLinks: {
          links: { "base.stl": 2, "gripper.stl": 2 },
          evidence: "The README says so.",
        },
      }),
    )!;
    expect(meshBom(model, "meshes/base.stl")).toMatchObject({
      line: 2,
      addedBy: "robotheca",
    });
    expect(meshBom(model, "meshes/gripper.stl")).toMatchObject({
      line: 1,
      addedBy: "creator",
    });
  });

  it("formats sizes as the seed reports them", () => {
    expect(formatBytes(114_000)).toBe("114 KB");
    expect(formatBytes(400)).toBe("1 KB");
    expect(formatBytes(1_029_140)).toBe("1.0 MB");
    expect(formatBytes(16_100_000)).toBe("16.1 MB");
  });
});
