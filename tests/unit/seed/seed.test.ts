import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseRobotYaml } from "@/lib/robot-yaml";
import { COMMIT_SHA, parseGitHubRepo } from "@/lib/robots/from-yaml";
import { checkRobot, type RepoSource } from "@/lib/ingest/check";
import { root } from "../robot-yaml/helpers";

const seedDir = path.join(root, "seed");
const seedFiles = readdirSync(seedDir).filter((f) => f.endsWith(".robot.yaml"));
const robots = seedFiles.map((file) => {
  const result = parseRobotYaml(readFileSync(path.join(seedDir, file), "utf8"));
  return { file, result };
});

describe("seed files (checked offline)", () => {
  it("has at least 5 robots", () => {
    expect(seedFiles.length).toBeGreaterThanOrEqual(5);
  });

  it.each(robots)("$file is valid, on GitHub and pinned to a commit", ({ result }) => {
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(parseGitHubRepo(result.robot.source.repository)).not.toBeNull();
    expect(result.robot.source.ref).toMatch(COMMIT_SHA);
  });

  it("at least 3 have a URDF and at least 2 do not (for the 3D viewer)", () => {
    const withUrdf = robots.filter((r) => r.result.ok && r.result.robot.files?.urdf);
    expect(withUrdf.length).toBeGreaterThanOrEqual(3);
    expect(robots.length - withUrdf.length).toBeGreaterThanOrEqual(2);
  });

  it("every seed has a build guide whose steps open the creator's instructions", () => {
    for (const { file, result } of robots) {
      if (!result.ok) continue;
      const steps = result.robot.build_steps ?? [];
      expect(steps.length, file).toBeGreaterThan(0);
      for (const step of steps) {
        expect(step.doc ?? step.url, `${file}: ${step.title}`).toBeTruthy();
      }
    }
  });

  it("seed-options.json only names existing seed files, with valid options", () => {
    const options = JSON.parse(readFileSync(path.join(seedDir, "seed-options.json"), "utf8"));
    for (const [file, option] of Object.entries<Record<string, unknown>>(options)) {
      expect(seedFiles).toContain(file);
      expect(
        Object.keys(option).every((k) => ["bomTables", "commercialUse", "partLinks"].includes(k)),
      ).toBe(true);
      const override = option.commercialUse as { value: string; note: string } | undefined;
      if (override) {
        expect(["YES", "NO", "UNKNOWN"]).toContain(override.value);
        expect(override.note.length).toBeGreaterThan(10);
      }
      // Robotheca's part links always say why each match is certain.
      const links = option.partLinks as { links: Record<string, number>; evidence: string } | undefined;
      if (links) {
        expect(Object.values(links.links).every((n) => Number.isInteger(n) && n > 0)).toBe(true);
        expect(links.evidence.length).toBeGreaterThan(40);
      }
    }
  });
});

// A fake repository for checkRobot.
const SHA = "a".repeat(40);
const yaml = (extra = "") => `format_version: "0.1"
name: Test Arm
summary: A test arm.
category: arm
difficulty: beginner
license: { hardware: CERN-OHL-S-2.0, software: MIT }
source: { repository: "https://github.com/test/arm", ref: "${SHA}" }
files:
  urdf: urdf/arm.urdf
  parts_3d: stl/
  bom: bom.csv
  images: ["img/arm.jpg"]
${extra}`;

function fakeRepo(files: Record<string, string | number>): RepoSource {
  return {
    async tree() {
      return new Map(
        Object.entries(files).map(([p, v]) => [p, typeof v === "number" ? v : v.length]),
      );
    },
    async file(_repo, _sha, p) {
      const content = files[p];
      if (typeof content !== "string") throw new Error("404");
      return new TextEncoder().encode(content);
    },
  };
}

const complete = {
  "urdf/arm.urdf": "<robot/>",
  "stl/base.stl": 2000,
  "bom.csv": "Part,Qty,Price (EUR)\nServo,6,12.5\n",
  "img/arm.jpg": 120_000,
};

describe("checkRobot", () => {
  it("accepts a complete robot and reads its BOM", async () => {
    const check = await checkRobot("arm.robot.yaml", yaml(), fakeRepo(complete));
    expect(check.problems).toEqual([]);
    expect(check.ok).toBe(true);
    expect(check.hasUrdf).toBe(true);
    expect(check.image).toEqual({ path: "img/arm.jpg", sizeKb: 117 });
    expect(check.bom).toMatchObject({ status: "read", lines: [{ name: "Servo", quantity: 6, unitPrice: 12.5, currency: "EUR" }] });
    expect(check.record?.robot.sourceOwner).toBe("test");
  });

  it("rejects paths that are not in the repository", async () => {
    const withoutStl: Record<string, string | number> = { ...complete };
    delete withoutStl["stl/base.stl"];
    const check = await checkRobot("arm.robot.yaml", yaml(), fakeRepo(withoutStl));
    expect(check.ok).toBe(false);
    expect(check.problems).toEqual(["files.parts_3d: stl/ is not in the repository"]);
  });

  it("rejects images over 5 MB", async () => {
    const check = await checkRobot("arm.robot.yaml", yaml(), fakeRepo({ ...complete, "img/arm.jpg": 6 * 1024 * 1024 }));
    expect(check.problems).toEqual(["img/arm.jpg is too large (5 MB at most, 25 MB for an animated GIF)"]);
  });

  it("takes an animated GIF up to 25 MB, shown as a video", async () => {
    const files: Record<string, string | number> = { ...complete, "img/arm.gif": 24 * 1024 * 1024 };
    delete files["img/arm.jpg"];
    const check = await checkRobot("arm.robot.yaml", yaml().replace("img/arm.jpg", "img/arm.gif"), fakeRepo(files));
    expect(check.problems).toEqual([]);
    expect(check.image?.path).toBe("img/arm.gif");
  });

  it("an unreadable BOM leaves the parts list empty but does not block the robot", async () => {
    const check = await checkRobot("arm.robot.yaml", yaml(), fakeRepo({ ...complete, "bom.csv": "nothing useful here\n" }));
    expect(check.ok).toBe(true);
    expect(check.bom).toEqual({ status: "unreadable", reason: "no_parts_table" });
  });

  it("a robot without an image is loadable (the page has a no-photo state)", async () => {
    const withoutImage = yaml().replace('  images: ["img/arm.jpg"]\n', "");
    const check = await checkRobot("arm.robot.yaml", withoutImage, fakeRepo(complete));
    expect(check.ok).toBe(true);
    expect(check.image).toBeUndefined();
  });

  it("keeps the commercial-use override from the seed options", async () => {
    const override = { value: "UNKNOWN" as const, note: "Ask the creator." };
    const check = await checkRobot("arm.robot.yaml", yaml(), fakeRepo(complete), {
      commercialUse: override,
    });
    expect(check.override).toEqual(override);
    // The licenses alone would allow it: the override is not in robot.yaml.
    expect(check.record?.robot.commercialUse).toBe("YES");
    expect(check.robot).not.toHaveProperty("commercial_use");
  });

  it("requires a commit SHA, not a branch", async () => {
    const check = await checkRobot("arm.robot.yaml", yaml().replace(SHA, "main"), fakeRepo(complete));
    expect(check.ok).toBe(false);
    expect(check.problems).toContain("source.ref must be a full 40-character commit SHA");
  });
});
