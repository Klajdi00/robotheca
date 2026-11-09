import { describe, expect, it } from "vitest";
import {
  changedCount,
  compareFiles,
  describeChanges,
  fileList,
  isLicenceFile,
  licenceChanges,
} from "@/lib/updates/files";

// The weekly look's comparisons (track B): the stored file list against the
// newest commit's, by path and size; a licence file among the changes
// makes the update wait for a person.

describe("compareFiles", () => {
  it("finds added, removed and resized files", () => {
    const before = fileList([
      ["README.md", 100],
      ["bom.csv", 50],
      ["old.stl", 10],
      ["LICENSE", 1067],
    ]);
    const after = new Map([
      ["README.md", 100],
      ["bom.csv", 64],
      ["new.stl", 12],
      ["LICENSE", 1067],
    ]);
    const changes = compareFiles(before, after);
    expect(changes).toEqual({
      added: ["new.stl"],
      removed: ["old.stl"],
      resized: ["bom.csv"],
    });
    expect(changedCount(changes)).toBe(3);
    expect(licenceChanges(changes)).toEqual([]);
    expect(describeChanges(changes)).toBe(
      "3 files changed (bom.csv, new.stl, old.stl)",
    );
  });

  it("sees no change in the same list, and ignores malformed stored rows", () => {
    const list = fileList([["a", 1], "junk", [2, 3], ["b", 2]]);
    expect([...list]).toEqual([
      ["a", 1],
      ["b", 2],
    ]);
    expect(changedCount(compareFiles(list, new Map(list)))).toBe(0);
  });

  it("spots licence files, a role first or REUSE's folder", () => {
    for (const p of [
      "LICENSE",
      "LICENSE.md",
      "hardware/LICENSE.txt",
      "HARDWARE-LICENSE.txt",
      "COPYING",
      "LICENSES/MIT.txt",
    ])
      expect(isLicenceFile(p)).toBe(true);
    for (const p of ["docs/license-notes.png", "src/licensed.py", "README.md"])
      expect(isLicenceFile(p)).toBe(false);
    expect(
      licenceChanges({ added: [], removed: [], resized: ["LICENSE", "a.stl"] }),
    ).toEqual(["LICENSE"]);
  });
});
