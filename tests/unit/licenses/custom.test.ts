import { describe, expect, it } from "vitest";
import { robotYamlOf } from "@/lib/import/robot-yaml";
import { combinedUse, customLicenseId } from "@/lib/licenses/custom";
import { parseSpdx } from "@/lib/licenses";

// Licenses an admin reads by hand (2026-10-10): an SPDX LicenseRef id, the
// admin's reading of commercial use, never written into robot.yaml.

describe("a license read by hand", () => {
  it("gets an SPDX LicenseRef id from its name", () => {
    const id = customLicenseId(
      "MicroDuck Non-Commercial Source-Available License 2.0",
    );
    expect(id).toBe(
      "LicenseRef-MicroDuck-Non-Commercial-Source-Available-License-2.0",
    );
    expect(parseSpdx(id)).not.toBeNull();
    expect(customLicenseId("  ")).toBe("LicenseRef-Custom");
  });

  it("decides commercial use with the robot's other licenses", () => {
    expect(combinedUse(["NO", "YES"])).toBe("NO");
    expect(combinedUse(["YES", "UNKNOWN"])).toBe("UNKNOWN");
    expect(combinedUse(["YES", "YES"])).toBe("YES");
  });

  it("stays out of robot.yaml", () => {
    const yaml = robotYamlOf(
      {
        name: "Duck",
        license: { hardware: "LicenseRef-Duck", software: "LicenseRef-Duck" },
        customLicenses: {
          "LicenseRef-Duck": {
            name: "Duck License",
            commercialUse: "NO",
            note: "",
            url: "https://example.com/LICENSE",
            readBy: "admin",
            readAt: "2026-10-10",
          },
        },
      },
      "https://github.com/a/duck",
    );
    expect(yaml).not.toHaveProperty("customLicenses");
    expect(yaml.license.hardware).toBe("LicenseRef-Duck");
  });
});
