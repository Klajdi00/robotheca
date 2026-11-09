import { describe, expect, it } from "vitest";
import { summaryHash, type SearchMeta } from "@/lib/seo/line";
import {
  MAX_DESCRIPTION,
  MAX_TITLE,
  robotFallbackKind,
  robotMeta,
  type RobotMetaInput,
  shortened,
  softwareFallbackKind,
  softwareMeta,
  type SoftwareMetaInput,
} from "@/lib/seo/meta";

// Search titles and descriptions (the owner, 2026-10-22): at most 60 and
// 155 characters, each fact only when the page shows it.

const search = (kind: string, line: string): SearchMeta => ({
  kind,
  line,
  summaryHash: summaryHash("x"),
  model: "test",
  at: "2026-10-22",
});

const toppra: SoftwareMetaInput = {
  name: "toppra",
  kind: "SOFTWARE",
  summary:
    "A Python library that computes time-optimal path parameterizations for robots under kinematic and dynamic constraints. It turns a geometric path into the fastest feasible trajectory.",
  search: search(
    "motion planning library",
    "Turns a robot's path into the fastest trajectory it can follow.",
  ),
  fallbackKind: "robotics library",
  codeLicense: "MIT",
  weightsLicense: null,
  licenseChecked: "files",
  commercialUse: "YES",
  robots: 1,
  firstRobot: "GELLO",
  difficulty: "ADVANCED",
  lastCommitAt: new Date("2026-08-28"),
};

const sesame: RobotMetaInput = {
  name: "Sesame Robot",
  summary:
    "An open and affordable ESP32-based mini quadruped robot with an OLED face that walks, waves and dances.",
  search: search(
    "small four-legged robot",
    "A small ESP32 robot with an OLED face that walks, waves and dances.",
  ),
  fallbackKind: "four-legged robot",
  cost: {
    amount: 60,
    min: 50,
    currency: "USD",
    source: "stated",
    path: "README.md",
  },
  neededParts: 13,
  pricedParts: 0,
  printableFiles: 15,
  stlFiles: 15,
  cadFiles: 0,
  buildSteps: 5,
  hardwareLicense: "Apache-2.0",
  softwareLicense: "Apache-2.0",
  commercialUse: "YES",
};

describe("software and AI-model pages", () => {
  it("say what it is, the license checked and the robots that run it", () => {
    const meta = softwareMeta(toppra);
    expect(meta.title).toBe(
      "toppra: motion planning library, license checked · Robotheca",
    );
    expect(meta.description).toBe(
      "Turns a robot's path into the fastest trajectory it can follow. MIT license checked in its files. 1 robot on Robotheca can run it: GELLO. Level: advanced.",
    );
  });

  it("never claim a check, a robot or a license that is not there", () => {
    const meta = softwareMeta({
      ...toppra,
      licenseChecked: null,
      robots: 0,
      firstRobot: null,
      codeLicense: "NONE",
      commercialUse: "UNKNOWN",
    });
    expect(meta.title).not.toContain("license checked");
    expect(meta.description).not.toMatch(/can run it|checked|commercial use/);
    expect(meta.description).toContain("No license found in its files.");
  });

  // The owner, 2026-11-09: ROS 2's description said "No license found in
  // its files" while its page says "Licensed per package".
  it("says a meta-repository is licensed per package, as its page does", () => {
    const meta = softwareMeta({
      ...toppra,
      licenseChecked: null,
      codeLicense: "NONE",
      perPackage: true,
    });
    expect(meta.description).toContain("Licensed per package.");
    expect(meta.description).not.toContain("No license found");
  });

  it("names an AI model's code and weights licenses, and custom terms plainly", () => {
    const same = softwareMeta({
      ...toppra,
      name: "SmolVLA",
      kind: "AI_MODEL",
      codeLicense: "Apache-2.0",
      weightsLicense: "Apache-2.0",
      licenseChecked: "hand",
    });
    expect(same.description).toContain(
      "Code and weights Apache-2.0 checked by hand",
    );
    const custom = softwareMeta({
      ...toppra,
      kind: "AI_MODEL",
      codeLicense: "MIT",
      weightsLicense: "LicenseRef-Gemma-Terms-of-Use",
      commercialUse: "UNKNOWN",
    });
    expect(custom.description).toContain("Code MIT, weights custom terms");
    expect(custom.description).not.toContain("LicenseRef");
  });

  it("count several robots, and fall back to the type and the summary", () => {
    const meta = softwareMeta({
      ...toppra,
      search: null,
      robots: 14,
      firstRobot: null,
    });
    expect(meta.title).toBe(
      "toppra: robotics library, license checked · Robotheca",
    );
    expect(meta.description).toContain("14 robots on Robotheca can run it.");
    expect(meta.description.startsWith("A Python library that computes")).toBe(
      true,
    );
  });

  it("keep '· Robotheca' only when it fits, and a long name still fits", () => {
    expect(
      softwareMeta({ ...toppra, search: search("solver", "Solves.") }).title,
    ).toBe("toppra: solver, license checked · Robotheca");
    const long = softwareMeta({
      ...toppra,
      name: "An extremely long project name that goes on and on and on forever",
    });
    expect(long.title.length).toBeLessThanOrEqual(MAX_TITLE);
  });
});

describe("robot pages", () => {
  it("say the cost with its source, the parts and the files", () => {
    const meta = robotMeta(sesame);
    expect(meta.title).toBe(
      "Sesame Robot: small four-legged robot, STL files, $50–$60",
    );
    expect(meta.description).toBe(
      "A small ESP32 robot with an OLED face that walks, waves and dances. $50–$60 as stated by its creator. Apache-2.0, checked in its files. 13 parts listed.",
    );
  });

  it("without a cost: the parts list and the guide; a partial total is 'from'", () => {
    const mockway = robotMeta({
      ...sesame,
      name: "Mockway Robot",
      search: search(
        "six-axis robot arm",
        "A collaborative robot arm with its mechanics, electronics and software.",
      ),
      cost: null,
      neededParts: 21,
      printableFiles: 0,
      stlFiles: 0,
      buildSteps: 7,
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
    });
    expect(mockway.title).toBe(
      "Mockway Robot: six-axis robot arm, parts list · Robotheca",
    );
    expect(mockway.description).toContain(
      "MIT, checked in its files. 21 parts listed (no prices yet), 7 build steps.",
    );
    const partial = robotMeta({
      ...sesame,
      cost: { amount: 37.4, currency: "USD", source: "parts", partial: true },
      pricedParts: 10,
    });
    expect(partial.description).toContain("Priced parts from $37.40.");
    expect(partial.description).not.toContain("no prices yet");
  });

  it("say when the robot has CAD or STL files (the owner, 2026-10-24)", () => {
    const duck = {
      ...sesame,
      name: "MicroDuck",
      search: search("duck robot", "A small duck robot."),
      cost: null,
      neededParts: 12,
      buildSteps: 0,
    };
    expect(
      robotMeta({ ...duck, printableFiles: 20, stlFiles: 20, cadFiles: 0 })
        .title,
    ).toBe("MicroDuck: 3D-printable duck robot, STL files and parts list");
    // CAD only: not "3D-printable".
    expect(
      robotMeta({ ...duck, printableFiles: 0, stlFiles: 0, cadFiles: 3 }).title,
    ).toBe("MicroDuck: duck robot, CAD files and parts list · Robotheca");
    // Both, in short, so the cost or the parts list still fits.
    expect(
      robotMeta({ ...duck, printableFiles: 20, stlFiles: 20, cadFiles: 3 })
        .title,
    ).toBe("MicroDuck: duck robot, CAD/STL files and parts list");
    expect(
      robotMeta({
        ...sesame,
        search: search("quadruped robot", "A robot."),
        cadFiles: 2,
      }).title,
    ).toBe("Sesame Robot: quadruped robot, CAD/STL files, $50–$60");
    // 3MF only: printable, but never "STL files".
    expect(
      robotMeta({ ...duck, printableFiles: 4, stlFiles: 0, cadFiles: 0 }).title,
    ).toBe("MicroDuck: 3D-printable duck robot, 3MF files and parts list");
    // No files: as before.
    expect(
      robotMeta({ ...duck, printableFiles: 0, stlFiles: 0, cadFiles: 0 }).title,
    ).toBe("MicroDuck: duck robot, parts list · Robotheca");
    // The kind already says it is printed.
    expect(
      robotMeta({
        ...duck,
        search: search("3D-printed robot dog", "A dog."),
        neededParts: 0,
      }).title,
    ).toBe("MicroDuck: 3D-printed robot dog, STL files · Robotheca");
  });

  it("say non-commercial and custom terms plainly, and no license as such", () => {
    const microduck = robotMeta({
      ...sesame,
      cost: null,
      neededParts: 0,
      printableFiles: 0,
      buildSteps: 0,
      hardwareLicense: "LicenseRef-MicroDuck-Non-Commercial",
      softwareLicense: "LicenseRef-MicroDuck-Non-Commercial",
      commercialUse: "NO",
    });
    expect(microduck.description).toContain(
      "Custom terms, checked in its files: non-commercial.",
    );
    const none = robotMeta({
      ...sesame,
      hardwareLicense: "NONE",
      softwareLicense: "NONE",
      commercialUse: "UNKNOWN",
    });
    expect(none.description).toContain("No license found in its files.");
  });

  it("stay within the limits, whatever the inputs", () => {
    const long = "word ".repeat(80);
    for (const meta of [
      robotMeta({ ...sesame, name: long, summary: long, search: null }),
      softwareMeta({ ...toppra, name: long, summary: long, search: null }),
    ]) {
      expect(meta.title.length).toBeLessThanOrEqual(MAX_TITLE);
      expect(meta.description.length).toBeLessThanOrEqual(MAX_DESCRIPTION);
    }
  });
});

describe("fallbacks", () => {
  it("cut a summary at its first sentence or at a word", () => {
    expect(shortened("One. Two.", 6)).toBe("One.");
    expect(shortened("A long sentence without an end here", 20)).toBe(
      "A long sentence…",
    );
  });

  it("name the type, in words true of every entry, until a page's own words are written", () => {
    // Not the category: OpenVINS is a localization library, not
    // "navigation" (the owner, 2026-10-22).
    expect(softwareFallbackKind("LIBRARY")).toBe("robotics library");
    expect(softwareFallbackKind("SIMULATOR")).toBe("robot simulator");
    expect(robotFallbackKind("quadruped")).toBe("four-legged robot");
  });
});
