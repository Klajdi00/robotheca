import { describe, expect, it } from "vitest";
import { indexSteps, stepHeadings } from "@/lib/robots/guide-steps";

// Build steps from a guide file when the README lists none (item 17,
// decision 6, the owner, 2026-10-30).
describe("build steps from a guide", () => {
  it("takes a guide's own 'Step N' headings, in order (DigiArm, JetBot)", () => {
    const manual = [
      "# DigiArm Assembly Manual",
      "## Parts List",
      "## Step 1: Finger Module",
      "### a) Finger Linkage Assembly",
      "## Step 2: Thumb Module",
      "## Step 3: Wrist",
      "## Step 4: Bringing It All Together",
    ].join("\n");
    expect(
      stepHeadings(manual, "mechanical_design/assembly_manual.md"),
    ).toEqual([
      { title: "Finger Module", doc: "mechanical_design/assembly_manual.md" },
      { title: "Thumb Module", doc: "mechanical_design/assembly_manual.md" },
      { title: "Wrist", doc: "mechanical_design/assembly_manual.md" },
      {
        title: "Bringing It All Together",
        doc: "mechanical_design/assembly_manual.md",
      },
    ]);
    expect(
      stepHeadings(
        "### Step 1 - Clean 3D printed parts\n### Step 2 - Mount motors\n### Step 3 - Solder motor driver",
        "docs/hardware_setup.md",
      ).map((s) => s.title),
    ).toEqual([
      "Clean 3D printed parts",
      "Mount motors",
      "Solder motor driver",
    ]);
    // Out of order, or fewer than three steps (one part of a build): nothing.
    expect(
      stepHeadings("## Step 1: A\n## Step 3: C\n## Step 4: D", "g.md"),
    ).toEqual([]);
    expect(stepHeadings("## Step 1: A\n## Step 2: B", "g.md")).toEqual([]);
  });

  it("takes the assembly guides an index lists, in order (Sawppy)", () => {
    const index = [
      "# Instructions",
      "## 3D Printed Components",
      "* [Wheel](Print%20Wheel.md)",
      "## Mechanical Assembly",
      "For an overview, see [this article](https://hackaday.com/x).",
      "",
      "* [Servo Actuator Module](AssembleActuatorModule.md)",
      "* [Wheel Drive Modules](AssembleDriveModules.md)",
      "* [Missing guide](AssembleNothing.md)",
      "* [Main Rover Body](AssembleBody.md)",
      "",
      "Once all the wheels are attached, your Sawppy is complete!",
      "## Electronic Schematic",
    ].join("\n");
    const files = new Set([
      "docs/Print Wheel.md",
      "docs/AssembleActuatorModule.md",
      "docs/AssembleDriveModules.md",
      "docs/AssembleBody.md",
    ]);
    expect(indexSteps(index, "docs/README.md", files)).toEqual([
      { title: "Servo Actuator Module", doc: "docs/AssembleActuatorModule.md" },
      { title: "Wheel Drive Modules", doc: "docs/AssembleDriveModules.md" },
      { title: "Main Rover Body", doc: "docs/AssembleBody.md" },
    ]);
    // No assembly heading: nothing.
    expect(indexSteps("# Docs\n* [A](a.md)", "docs/README.md", files)).toEqual(
      [],
    );
  });
});
