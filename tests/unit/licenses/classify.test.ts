import licenseIds from "spdx-license-ids/index.json";
import deprecatedIds from "spdx-license-ids/deprecated.json";
import { describe, expect, it } from "vitest";
import {
  classifyLicense,
  classifyRobotLicenses,
  type CommercialUse,
  type LicenseReason,
} from "@/lib/licenses";

type Case = [
  input: string,
  use: CommercialUse,
  expression: string | null,
  reason: LicenseReason,
];

function check([input, use, expression, reason]: Case) {
  const result = classifyLicense(input);
  expect(result.commercialUse, "commercial use").toBe(use);
  expect(result.expression, "canonical expression").toBe(expression);
  expect(result.reason, "reason").toBe(reason);
}

describe("single licenses (docs/ARCHITECTURE.md §6)", () => {
  it.each<Case>([
    ["MIT", "YES", "MIT", "allowed"],
    ["Apache-2.0", "YES", "Apache-2.0", "allowed"],
    ["BSD-2-Clause", "YES", "BSD-2-Clause", "allowed"],
    ["BSD-3-Clause", "YES", "BSD-3-Clause", "allowed"],
    ["GPL-3.0-only", "YES", "GPL-3.0-only", "allowed"],
    ["LGPL-2.1-or-later", "YES", "LGPL-2.1-or-later", "allowed"],
    ["AGPL-3.0-only", "YES", "AGPL-3.0-only", "allowed"],
    ["MPL-2.0", "YES", "MPL-2.0", "allowed"],
    ["CERN-OHL-P-2.0", "YES", "CERN-OHL-P-2.0", "allowed"],
    ["CERN-OHL-W-2.0", "YES", "CERN-OHL-W-2.0", "allowed"],
    ["CERN-OHL-S-2.0", "YES", "CERN-OHL-S-2.0", "allowed"],
    ["TAPR-OHL-1.0", "YES", "TAPR-OHL-1.0", "allowed"],
    ["CC-BY-4.0", "YES", "CC-BY-4.0", "allowed"],
    ["CC-BY-SA-4.0", "YES", "CC-BY-SA-4.0", "allowed"],
    ["CC0-1.0", "YES", "CC0-1.0", "allowed"],
    ["CC-BY-NC-4.0", "NO", "CC-BY-NC-4.0", "non_commercial"],
    ["CC-BY-NC-SA-4.0", "NO", "CC-BY-NC-SA-4.0", "non_commercial"],
    ["CC-BY-NC-ND-3.0", "NO", "CC-BY-NC-ND-3.0", "non_commercial"],
  ])("%s → %s", (...c) => check(c));

  it("every CC-BY-NC* id in the SPDX list is non-commercial", () => {
    const nc = licenseIds.filter((id) => id.startsWith("CC-BY-NC"));
    expect(nc.length).toBeGreaterThan(15);
    for (const id of nc)
      expect(classifyLicense(id).commercialUse, id).toBe("NO");
  });

  it("every SPDX id is recognised, in any capitalisation", () => {
    for (const id of licenseIds) {
      const result = classifyLicense(id.toLowerCase());
      expect(result.expression, id).toBe(id);
      expect(result.reason, id).not.toBe("unknown_license");
    }
  });
});

describe("any capitalisation", () => {
  it.each<Case>([
    ["mit", "YES", "MIT", "allowed"],
    ["APACHE-2.0", "YES", "Apache-2.0", "allowed"],
    ["cern-ohl-s-2.0", "YES", "CERN-OHL-S-2.0", "allowed"],
    ["cc-by-nc-sa-4.0", "NO", "CC-BY-NC-SA-4.0", "non_commercial"],
    ["mit and apache-2.0", "YES", "MIT AND Apache-2.0", "allowed"],
    ["Mit Or Cc-By-Nc-4.0", "YES", "MIT OR CC-BY-NC-4.0", "allowed"],
    [
      "gpl-2.0-only with classpath-exception-2.0",
      "YES",
      "GPL-2.0-only WITH Classpath-exception-2.0",
      "allowed",
    ],
    [
      "licenseref-My-License",
      "UNKNOWN",
      "LicenseRef-My-License",
      "custom_license",
    ],
  ])("%s", (...c) => check(c));
});

describe("deprecated ids", () => {
  it.each<Case>([
    ["GPL-3.0", "YES", "GPL-3.0-only", "allowed"],
    ["GPL-2.0", "YES", "GPL-2.0-only", "allowed"],
    ["GPL-2.0+", "YES", "GPL-2.0-or-later", "allowed"],
    ["gpl-3.0+", "YES", "GPL-3.0-or-later", "allowed"],
    ["LGPL-2.1", "YES", "LGPL-2.1-only", "allowed"],
    ["AGPL-3.0", "YES", "AGPL-3.0-only", "allowed"],
    [
      "GPL-2.0-with-classpath-exception",
      "YES",
      "GPL-2.0-only WITH Classpath-exception-2.0",
      "allowed",
    ],
    [
      "GPL-3.0-with-GCC-exception",
      "YES",
      "GPL-3.0-only WITH GCC-exception-3.1",
      "allowed",
    ],
    ["BSD-2-Clause-FreeBSD", "YES", "BSD-2-Clause-FreeBSD", "allowed"],
    ["wxWindows", "UNKNOWN", "wxWindows", "not_classified"],
  ])("%s → %s", (...c) => check(c));

  it("flags them as deprecated", () => {
    const [term] = classifyLicense("GPL-3.0").terms;
    expect(term).toMatchObject({
      id: "GPL-3.0-only",
      written: "GPL-3.0",
      deprecated: true,
    });
    expect(classifyLicense("GPL-3.0-only").terms[0].deprecated).toBe(false);
  });

  it("every deprecated id is recognised and its exception (if any) is a real SPDX exception", () => {
    for (const id of deprecatedIds) {
      const result = classifyLicense(id);
      expect(result.expression, id).not.toBeNull();
      expect(result.reason, id).not.toBe("unknown_license");
      expect(result.reason, id).not.toBe("unknown_exception");
    }
  });

  it("an or-later + works on any id", () => {
    check(["Apache-2.0+", "YES", "Apache-2.0+", "allowed"]);
  });
});

describe("SPDX expressions", () => {
  it.each<Case>([
    // AND with a non-commercial license → not allowed
    ["MIT AND CC-BY-NC-4.0", "NO", "MIT AND CC-BY-NC-4.0", "non_commercial"],
    [
      "CC-BY-NC-4.0 AND LicenseRef-x",
      "NO",
      "CC-BY-NC-4.0 AND LicenseRef-x",
      "non_commercial",
    ],
    // OR with one allowed license → allowed
    ["MIT OR CC-BY-NC-4.0", "YES", "MIT OR CC-BY-NC-4.0", "allowed"],
    [
      "CC-BY-NC-4.0 OR LicenseRef-x OR CC0-1.0",
      "YES",
      "CC-BY-NC-4.0 OR LicenseRef-x OR CC0-1.0",
      "allowed",
    ],
    // OR of only non-commercial → not allowed
    [
      "CC-BY-NC-4.0 OR CC-BY-NC-SA-4.0",
      "NO",
      "CC-BY-NC-4.0 OR CC-BY-NC-SA-4.0",
      "non_commercial",
    ],
    // unknown parts
    [
      "MIT AND LicenseRef-x",
      "UNKNOWN",
      "MIT AND LicenseRef-x",
      "custom_license",
    ],
    [
      "CC-BY-NC-4.0 OR LicenseRef-x",
      "UNKNOWN",
      "CC-BY-NC-4.0 OR LicenseRef-x",
      "custom_license",
    ],
    ["MIT AND Foo-1.0", "UNKNOWN", "MIT AND Foo-1.0", "unknown_license"],
    ["MIT AND ISC", "UNKNOWN", "MIT AND ISC", "not_classified"],
    // WITH
    [
      "GPL-2.0-only WITH Classpath-exception-2.0",
      "YES",
      "GPL-2.0-only WITH Classpath-exception-2.0",
      "allowed",
    ],
    [
      "GPL-2.0-only WITH Made-Up-exception",
      "UNKNOWN",
      "GPL-2.0-only WITH Made-Up-exception",
      "unknown_exception",
    ],
    [
      "DocumentRef-spdx:LicenseRef-Mine",
      "UNKNOWN",
      "DocumentRef-spdx:LicenseRef-Mine",
      "custom_license",
    ],
    // precedence: WITH > AND > OR
    [
      "CC-BY-NC-4.0 OR MIT AND CC-BY-NC-4.0",
      "NO",
      "CC-BY-NC-4.0 OR MIT AND CC-BY-NC-4.0",
      "non_commercial",
    ],
    [
      "MIT OR CC-BY-NC-4.0 AND Apache-2.0",
      "YES",
      "MIT OR CC-BY-NC-4.0 AND Apache-2.0",
      "allowed",
    ],
    // parentheses
    [
      "(MIT OR CC-BY-NC-4.0) AND CC-BY-SA-4.0",
      "YES",
      "(MIT OR CC-BY-NC-4.0) AND CC-BY-SA-4.0",
      "allowed",
    ],
    [
      "(MIT OR Apache-2.0) AND CC-BY-NC-4.0",
      "NO",
      "(MIT OR Apache-2.0) AND CC-BY-NC-4.0",
      "non_commercial",
    ],
    [
      "MIT OR (Apache-2.0 AND CC-BY-4.0)",
      "YES",
      "MIT OR Apache-2.0 AND CC-BY-4.0",
      "allowed",
    ],
    ["((MIT))", "YES", "MIT", "allowed"],
    ["  MIT   OR\tApache-2.0 ", "YES", "MIT OR Apache-2.0", "allowed"],
  ])("%s → %s", (...c) => check(c));
});

describe("anything unreadable is UNKNOWN", () => {
  it.each([
    "MIT AND",
    "AND MIT",
    "(MIT",
    "MIT)",
    "()",
    "MIT OR OR Apache-2.0",
    "MIT Apache-2.0",
    "MIT WITH",
    "MIT WITH (Classpath-exception-2.0)",
    "LicenseRef-x WITH Classpath-exception-2.0",
    "GPL-2.0-with-classpath-exception WITH Classpath-exception-2.0",
    `MIT${" OR MIT".repeat(100)}`, // longer than the limit
  ])("%s", (input) => {
    check([input, "UNKNOWN", null, "invalid_expression"]);
  });

  it.each([
    ["", "missing"],
    ["   ", "missing"],
    ["NONE", "missing"],
    ["NOASSERTION", "missing"],
    ["noassertion", "missing"],
  ] as const)("%j → %s", (input, reason) => {
    check([input, "UNKNOWN", null, reason]);
  });

  it("null and undefined", () => {
    expect(classifyLicense(null).reason).toBe("missing");
    expect(classifyLicense(undefined).reason).toBe("missing");
  });

  it.each<Case>([
    ["Foo-1.0", "UNKNOWN", "Foo-1.0", "unknown_license"],
    ["ISC", "UNKNOWN", "ISC", "not_classified"],
    ["CERN-OHL-1.2", "UNKNOWN", "CERN-OHL-1.2", "not_classified"],
    [
      "LicenseRef-Proprietary",
      "UNKNOWN",
      "LicenseRef-Proprietary",
      "custom_license",
    ],
  ])("%s → %s (%s)", (...c) => check(c));
});

describe("both licenses of a robot", () => {
  it.each([
    ["MIT", "CERN-OHL-S-2.0", "YES"],
    ["MIT", "CC-BY-NC-4.0", "NO"],
    ["CC-BY-NC-4.0", "LicenseRef-x", "NO"],
    ["MIT", "LicenseRef-x", "UNKNOWN"],
    ["", "MIT", "UNKNOWN"],
  ] as const)("software %s + hardware %s → %s", (software, hardware, use) => {
    const result = classifyRobotLicenses({ hardware, software });
    expect(result.commercialUse).toBe(use);
    expect(result.hardware.input).toBe(hardware);
    expect(result.software.input).toBe(software);
  });
});
