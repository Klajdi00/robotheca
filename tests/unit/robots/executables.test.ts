import { describe, expect, it } from "vitest";
import {
  findExecutables,
  MAX_LISTED,
  repoTree,
} from "@/lib/robots/executables";

// docs/SECURITY.md §1.1: programs, scripts and firmware, from the tree alone.

const tree = (
  files: string[],
  executable: string[] = [],
): ReturnType<typeof repoTree> =>
  repoTree(
    files.map((path) => ({
      path,
      size: 100,
      mode: executable.includes(path) ? "100755" : "100644",
    })),
  );

describe("executable files", () => {
  it("finds programs, scripts and firmware by name", () => {
    const found = findExecutables(
      tree([
        "software/koriobot_server/koriobot_server_installer.exe",
        "tools/setup.MSI",
        "experiments/get_last.sh",
        "scripts/flash.ps1",
        "firmware/board.hex",
        "firmware/board.uf2",
        "README.md",
      ]),
    );
    expect(found).toEqual({
      count: 6,
      byKind: { program: 2, script: 2, firmware: 2 },
      // Programs first, then scripts and firmware, each in path order.
      paths: [
        "software/koriobot_server/koriobot_server_installer.exe",
        "tools/setup.MSI",
        "experiments/get_last.sh",
        "scripts/flash.ps1",
        "firmware/board.hex",
        "firmware/board.uf2",
      ],
    });
  });

  it("does not count source code", () => {
    expect(
      findExecutables(
        tree([
          "src/main.py",
          "lib/docs/search.js",
          "firmware/main.cpp",
          "sketch/sketch.ino",
          "Makefile",
        ]),
      ),
    ).toBeNull();
  });

  it("uses git's executable bit only for files without an extension", () => {
    const found = findExecutables(
      tree(
        ["scripts/run", "meshes/base_link.STL", "notes.txt"],
        ["scripts/run", "meshes/base_link.STL", "notes.txt"],
      ),
    );
    expect(found).toEqual({
      count: 1,
      byKind: { marked: 1 },
      paths: ["scripts/run"],
    });
  });

  it("lists at most 20 files but counts them all", () => {
    const files = Array.from(
      { length: 25 },
      (_, i) => `bin/tool${String(i).padStart(2, "0")}.exe`,
    );
    const found = findExecutables(tree(files))!;
    expect(found.count).toBe(25);
    expect(found.paths).toHaveLength(MAX_LISTED);
  });

  it("keeps a program named when more than 20 files are found", () => {
    // pogobot (batch 1): its one .apk came after 20 firmware files.
    const files = [
      ...Array.from(
        { length: 25 },
        (_, i) => `firmware/robot${String(i).padStart(2, "0")}.bin`,
      ),
      "tools/zz/app.apk",
    ];
    const found = findExecutables(tree(files))!;
    expect(found.byKind).toEqual({ firmware: 25, program: 1 });
    expect(found.paths[0]).toBe("tools/zz/app.apk");
  });
});
