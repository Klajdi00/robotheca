import { describe, expect, it } from "vitest";
import { classifyTree } from "@/lib/import/classify";
import {
  checkRobotOrModule,
  type ModuleInput,
} from "@/lib/import/module-check";

// Robots, not modules (docs/IMPORT_PLAN.md §3 item 2). The five entries set
// aside on 2026-10-11 (docs/surveys/parts-and-modules.md) as test cases,
// with files like the ones their entries describe, and robots of batch 1.

function input(
  name: string,
  files: string[],
  options: { title?: string | null; urdf?: boolean } = {},
): ModuleInput {
  const found = classifyTree(new Map(files.map((f) => [f, 1000])));
  return {
    name,
    readmeTitle: options.title ?? null,
    found,
    urdf: options.urdf ?? false,
  };
}

describe("the five set aside on 2026-10-11", () => {
  it("ControlBoard: one flight-controller board is a module", () => {
    const check = checkRobotOrModule(
      input("ControlBoard", [
        "README.md",
        "Hardware/ControlBoard.SchDoc",
        "Hardware/ControlBoard.PcbDoc",
        "Datasheet/STM32F405.pdf",
      ]),
    );
    expect(check.verdict).toBe("module");
    expect(check.reasons[0]).toMatch(
      /^looks like a board or module: the name “ControlBoard” says “Board”/,
    );
  });

  it("MiniFlyer: a flight controller's code and board is a module", () => {
    const check = checkRobotOrModule(
      input(
        "MiniFlyer",
        [
          "README.md",
          "Firmware/Src/main.c",
          "Hardware/MiniFlyer.kicad_pcb",
          "Hardware/MiniFlyer.kicad_sch",
        ],
        { title: "MiniFlyer: a FreeRTOS quadcopter flight controller" },
      ),
    );
    expect(check.verdict).toBe("module");
    expect(check.reasons[0]).toContain("“flight controller”");
  });

  it("MiniFlyer with a title that names no board: only electronics, a module", () => {
    expect(
      checkRobotOrModule(
        input("MiniFlyer", ["Hardware/MiniFlyer.kicad_pcb"], {
          title: "MiniFlyer",
        }),
      ),
    ).toEqual({
      verdict: "module",
      reasons: [
        "looks like a board or module: only electronics files (KiCad, Gerber), no printable parts, CAD of a body or URDF",
      ],
    });
  });

  it("Fourier GRX N1: documentation only, no build files (review)", () => {
    const check = checkRobotOrModule(
      input("fourier-grx-N1", ["README.md", "docs/index.md", "mkdocs.yml"], {
        title: "Fourier GRX N1 SDK documentation",
      }),
    );
    expect(check.verdict).toBe("unsure");
    expect(check.reasons[0]).toMatch(/^no build files found/);
  });

  it("ECUST-412: an archive of nine cars is not one robot (review)", () => {
    const check = checkRobotOrModule(
      input(
        "ECUST-412",
        ["car1/chassis.STEP", "car2/chassis.STEP", "car1/main.kicad_pcb"],
        { title: "ECUST-412 Smart Car Archive" },
      ),
    );
    expect(check.verdict).toBe("unsure");
    expect(check.reasons).toEqual([
      "may not be one robot: the README title “ECUST-412 Smart Car Archive” says “Archive”",
    ]);
  });

  it("BluePower: two teams' robot parts look like a robot from the files alone", () => {
    // The file names cannot tell parts of two robots from one robot: the
    // batch's candidate list and the owner's sample catch these.
    expect(
      checkRobotOrModule(
        input("BluePower_OpenHardware", [
          "FTC2023/Arm.FCStd",
          "FTC2023/Chassis.SLDASM",
          "FTC2024/Intake.SLDPRT",
        ]),
      ).verdict,
    ).toBe("robot");
  });
});

describe("robots", () => {
  it("Stack-chan: a printed case and its board is a robot", () => {
    expect(
      checkRobotOrModule(
        input(
          "stack-chan",
          [
            "case/stl/body.stl",
            "case/stl/head.stl",
            "case/step/body.step",
            "schematics/m5-pantilt/m5-pantilt.kicad_pcb",
            "firmware/main.ts",
          ],
          { title: "Stack-chan" },
        ),
      ),
    ).toEqual({ verdict: "robot", reasons: [] });
  });

  it("a robot described by its URDF only", () => {
    expect(
      checkRobotOrModule(
        input("openarm_description", ["urdf/openarm.urdf"], { urdf: true }),
      ).verdict,
    ).toBe("robot");
  });

  it("“modular” is not “module”", () => {
    expect(
      checkRobotOrModule(input("modular-biped", ["parts/leg.stl"])).verdict,
    ).toBe("robot");
  });

  it("a rover whose body is on Onshape: only electronics here, unsure (review, not a module)", () => {
    const check = checkRobotOrModule(
      input("open-source-rover", [
        "electrical/pcb/control_board.kicad_pcb",
        "parts_list/parts_list.csv",
        "docs/build.md",
      ]),
    );
    expect(check.verdict).toBe("unsure");
    expect(check.reasons[0]).toMatch(
      /^only electronics files in the repository/,
    );
  });

  it("a board's own 3D model is not a body", () => {
    expect(
      checkRobotOrModule(
        input("esc32", [
          "pcb/esc32.kicad_pcb",
          "pcb/3d/esc32.step",
          "kicad/lib.pretty/x.step",
        ]),
      ).verdict,
    ).toBe("module");
  });

  it("a robot whose title names a board: unsure (review)", () => {
    const check = checkRobotOrModule(
      input("balance-bot", ["stl/frame.stl", "pcb/main.kicad_pcb"], {
        title: "Balance bot driver board",
      }),
    );
    expect(check.verdict).toBe("unsure");
    expect(check.reasons[0]).toMatch(/^may be a board or module/);
  });

  it("Chinese names: 电调 (an ESC) is a module", () => {
    expect(
      checkRobotOrModule(
        input("dian-tiao", ["hw/esc.kicad_pcb"], { title: "开源电调" }),
      ).verdict,
    ).toBe("module");
  });
});
