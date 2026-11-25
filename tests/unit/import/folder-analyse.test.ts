import { describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { analyseRepo } from "@/lib/import/analyse";

// Several robots in one repository (track A, 1.1): the repository reading
// for one robot's folder, on tests/fixtures/github/folder-org/two-arms (two
// arms and a hand under hardware/, a root README and a root licence).

const ref = { owner: "folder-org", repo: "two-arms", ref: null };
const read = (folder: string | null) =>
  analyseRepo(fixtureReader(), ref, undefined, folder);

describe("reading one robot's folder", () => {
  it("finds that robot's files, and none of its neighbours'", async () => {
    const { analysis, readmeText } = await read("hardware/arm_rs/");
    expect(analysis.folder).toBe("hardware/arm_rs/");
    // Its own README, parts list, printable parts and photo.
    expect(analysis.readme?.path).toBe("hardware/arm_rs/README.md");
    expect(readmeText).toContain("The RS arm");
    expect(analysis.bom).toMatchObject({
      path: "hardware/arm_rs/BOM.md",
      lines: 3,
    });
    expect(analysis.found.partsFolders[0].path).toBe("hardware/arm_rs/stl");
    expect(analysis.found.images).toEqual(["hardware/arm_rs/media/rs.jpg"]);
    // Nothing of the DM arm, the hand or the shared firmware.
    const seen = JSON.stringify(analysis);
    expect(seen).not.toContain("arm_dm");
    expect(seen).not.toContain("hand_x");
    expect(seen).not.toContain("firmware/main.py");
  });

  it("takes the root's licence when the folder has none", async () => {
    const { analysis } = await read("hardware/arm_rs/");
    expect(analysis.folderLicense).toEqual({ from: "root", conflict: null });
    expect(analysis.licenses.hardware).toEqual({
      expression: "CERN-OHL-W-2.0",
      files: ["LICENSE"],
    });
    expect(analysis.licenses.problems).toEqual([]);
  });

  it("takes the folder's own licence file when there is one", async () => {
    const { analysis } = await read("hardware/arm_dm/");
    expect(analysis.folderLicense).toEqual({ from: "folder", conflict: null });
    expect(analysis.licenses.hardware).toEqual({
      expression: "CERN-OHL-W-2.0",
      files: ["hardware/arm_dm/LICENSE"],
    });
    // A README in small letters is the folder's README, and holds its
    // parts table.
    expect(analysis.readme?.path).toBe("hardware/arm_dm/readme.md");
    expect(analysis.bom).toMatchObject({
      path: "hardware/arm_dm/readme.md",
      lines: 2,
    });
  });

  it("gives no licence when the folder's and the root's differ: a person decides", async () => {
    const { analysis } = await read("hardware/hand_x/");
    expect(analysis.folderLicense).toEqual({
      from: "none",
      conflict: { folder: ["MIT"], root: ["CERN-OHL-W-2.0"] },
    });
    expect(analysis.licenses.hardware).toBeNull();
    expect(analysis.licenses.software).toBeNull();
    expect(analysis.licenses.problems.length).toBeGreaterThan(0);
  });

  it("reads the whole repository as before when no folder is given", async () => {
    const { analysis } = await read(null);
    expect(analysis.folder).toBeUndefined();
    expect(analysis.folderLicense).toBeUndefined();
    expect(analysis.readme?.path).toBe("README.md");
    // Every robot's parts are seen: the reading is not scoped.
    const parts = JSON.stringify(analysis.found.partsFolders);
    for (const name of ["arm_dm", "arm_rs", "hand_x"]) {
      expect(parts).toContain(name);
    }
  });
});
