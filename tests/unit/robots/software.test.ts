import { describe, expect, it } from "vitest";
import type { TreeEntry } from "@/lib/robots/repo-files";
import {
  codeFolders,
  codeLanguages,
  electronicsFiles,
  isCablePart,
} from "@/lib/robots/software";

const tree: TreeEntry[] = [
  ["firmware/src/main.cpp", 100],
  ["firmware/src/servo.cpp", 100],
  ["firmware/src/servo.h", 100],
  ["firmware/lib/vendor/x.c", 100],
  ["firmware/.pio/build/a.c", 100],
  ["app/control.py", 100],
  ["app/ui.py", 100],
  ["app/node_modules/x/index.js", 100],
  ["hardware/main.kicad_sch", 100],
  ["hardware/main.kicad_pcb", 100],
  ["hardware/gerber/main-F_Cu.gtl", 100],
  ["hardware/gerber/main-B_Cu.gbl", 100],
  ["hardware/Gerber_PCB_v2.zip", 100],
  ["docs/接线图.png", 100],
  ["docs/wiring-diagram.pdf", 100],
  ["docs/photo.jpg", 100],
  ["README.md", 100],
];

describe("the robot's code", () => {
  it("counts languages, leaving out other people's code", () => {
    expect(codeLanguages(tree)).toEqual([
      { language: "C++", files: 2 },
      { language: "Python", files: 2 },
      { language: "C", files: 1 },
    ]);
  });

  it("lists the folders that hold it", () => {
    expect(codeFolders(tree)).toEqual([
      { path: "firmware", files: 3, languages: ["C", "C++"] },
      { path: "app", files: 2, languages: ["Python"] },
    ]);
  });

  it("looks one level deeper when everything is in one folder", () => {
    expect(
      codeFolders([
        ["software/firmware/a.c", 1],
        ["software/firmware/b.c", 1],
        ["software/ros/node.py", 1],
      ]).map((f) => f.path),
    ).toEqual(["software/firmware", "software/ros"]);
  });
});

describe("electronics files", () => {
  it("finds schematics, boards, Gerbers and wiring diagrams", () => {
    expect(electronicsFiles(tree)).toEqual([
      { path: "hardware/main.kicad_sch", kind: "kicad" },
      { path: "hardware/main.kicad_pcb", kind: "kicad" },
      { path: "hardware/gerber", kind: "gerber" },
      { path: "hardware/Gerber_PCB_v2.zip", kind: "gerber" },
      { path: "docs/接线图.png", kind: "diagram" },
      { path: "docs/wiring-diagram.pdf", kind: "diagram" },
    ]);
  });
});

describe("cables in the parts list", () => {
  it.each([
    ["XT60 connector", true],
    ["Dupont jumper wires", true],
    ["JST-PH 2.0 cable", true],
    ["杜邦线", true],
    ["舵机延长线缆", true],
    ["Wireless module", false],
    ["直线轴承", false],
    ["STS3215 servo", false],
  ])("%s", (name, cable) => {
    expect(isCablePart(name)).toBe(cable);
  });
});
