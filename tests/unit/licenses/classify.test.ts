import { describe, expect, it } from "vitest";
import {
  type AllowedBasis,
  classifyLicense,
  classifyRobotLicenses,
  type CommercialUse,
  type LicenseReason,
  lookupLicense,
  SPDX_LIST_VERSION,
} from "@/lib/licenses";
import spdx from "@/lib/licenses/spdx-data.json";

const listed = Object.entries(spdx.licenses as Record<string, string>);
const licenseIds = listed.filter(([, f]) => !f.includes("d")).map(([id]) => id);
const deprecatedIds = listed
  .filter(([, f]) => f.includes("d"))
  .map(([id]) => id);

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

describe("SPDX data", () => {
  it("is a pinned copy of the official list", () => {
    expect(SPDX_LIST_VERSION).toMatch(/^\d+\.\d+/);
    expect(spdx.source).toBe(
      `https://raw.githubusercontent.com/spdx/license-list-data/v${SPDX_LIST_VERSION}`,
    );
    expect(licenseIds.length).toBeGreaterThan(700);
  });

  it("knows the OSI and FSF flags", () => {
    expect(lookupLicense("mit")).toMatchObject({
      osiApproved: true,
      fsfLibre: true,
    });
    expect(lookupLicense("BSD-4-Clause")).toMatchObject({
      osiApproved: false,
      fsfLibre: true,
    });
    expect(lookupLicense("CERN-OHL-S-2.0")).toMatchObject({
      osiApproved: true,
    });
  });
});

describe("commercial use rules (docs/ARCHITECTURE.md §6)", () => {
  it.each<[string, AllowedBasis]>([
    ["MIT", "osi_approved"],
    ["Apache-2.0", "osi_approved"],
    ["ISC", "osi_approved"],
    ["GPL-3.0-only", "osi_approved"],
    ["MPL-2.0", "osi_approved"],
    ["CERN-OHL-S-2.0", "osi_approved"],
    ["CERN-OHL-W-2.0", "osi_approved"],
    ["BSD-4-Clause", "fsf_free"],
    ["CC-BY-4.0", "fsf_free"],
    ["CC0-1.0", "fsf_free"],
    ["CERN-OHL-1.2", "open_hardware"],
    ["TAPR-OHL-1.0", "open_hardware"],
    ["SHL-0.51", "open_hardware"],
    ["CC-BY-3.0", "creative_commons"],
    ["CC-BY-SA-3.0", "creative_commons"],
  ])("%s is allowed (%s)", (id, basis) => {
    const result = classifyLicense(id);
    expect(result).toMatchObject({
      commercialUse: "YES",
      reason: "allowed",
      expression: id,
    });
    expect(result.terms[0].basis).toBe(basis);
  });

  it.each<Case>([
    ["CC-BY-NC-4.0", "NO", "CC-BY-NC-4.0", "non_commercial"],
    ["CC-BY-NC-SA-4.0", "NO", "CC-BY-NC-SA-4.0", "non_commercial"],
    ["CC-BY-NC-ND-3.0", "NO", "CC-BY-NC-ND-3.0", "non_commercial"],
    // The owner, 2026-11-05: a non-commercial license is shown as one.
    [
      "PolyForm-Noncommercial-1.0.0",
      "NO",
      "PolyForm-Noncommercial-1.0.0",
      "non_commercial",
    ],
    ["CC-BY-ND-4.0", "UNKNOWN", "CC-BY-ND-4.0", "no_derivatives"],
    ["CC-BY-ND-3.0-DE", "UNKNOWN", "CC-BY-ND-3.0-DE", "no_derivatives"],
    ["JSON", "UNKNOWN", "JSON", "not_classified"],
    ["SSPL-1.0", "UNKNOWN", "SSPL-1.0", "not_classified"],
    ["BUSL-1.1", "UNKNOWN", "BUSL-1.1", "not_classified"],
  ])("%s → %s", (...c) => check(c));

  it("every license flagged OSI-approved or FSF-free is allowed", () => {
    const free = listed.filter(([, f]) => f.includes("o") || f.includes("f"));
    expect(free.length).toBeGreaterThan(200);
    for (const [id] of free) {
      expect(classifyLicense(id).commercialUse, id).toBe("YES");
    }
  });

  it("every CC-BY-NC* id is not allowed", () => {
    const nc = licenseIds.filter((id) => id.startsWith("CC-BY-NC"));
    expect(nc.length).toBeGreaterThan(15);
    for (const id of nc) {
      expect(classifyLicense(id).commercialUse, id).toBe("NO");
    }
  });

  it("every CC-BY-ND* id is unknown, with a warning reason", () => {
    const nd = licenseIds.filter((id) => id.startsWith("CC-BY-ND"));
    expect(nd.length).toBeGreaterThan(4);
    for (const id of nd) {
      expect(classifyLicense(id)).toMatchObject({
        commercialUse: "UNKNOWN",
        reason: "no_derivatives",
      });
    }
  });

  it("every CERN-OHL, TAPR-OHL and Solderpad id is allowed", () => {
    const hw = licenseIds.filter((id) =>
      /^(CERN-OHL-|TAPR-OHL-|SHL-)/.test(id),
    );
    expect(hw.length).toBeGreaterThanOrEqual(8);
    for (const id of hw)
      expect(classifyLicense(id).commercialUse, id).toBe("YES");
  });

  it("every CC0, CC-BY and CC-BY-SA id is allowed", () => {
    const cc = licenseIds.filter((id) =>
      /^(CC0-1\.0$|CC-BY-(SA-)?\d)/.test(id),
    );
    expect(cc.length).toBeGreaterThan(20);
    for (const id of cc)
      expect(classifyLicense(id).commercialUse, id).toBe("YES");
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
    ["wxWindows", "YES", "wxWindows", "allowed"],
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
    ["MIT AND JSON", "UNKNOWN", "MIT AND JSON", "not_classified"],
    ["MIT AND ISC", "YES", "MIT AND ISC", "allowed"],
    [
      "MIT AND CC-BY-ND-4.0",
      "UNKNOWN",
      "MIT AND CC-BY-ND-4.0",
      "no_derivatives",
    ],
    ["MIT OR CC-BY-ND-4.0", "YES", "MIT OR CC-BY-ND-4.0", "allowed"],
    [
      "CC-BY-ND-4.0 AND CC-BY-NC-4.0",
      "NO",
      "CC-BY-ND-4.0 AND CC-BY-NC-4.0",
      "non_commercial",
    ],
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
    ["JSON", "UNKNOWN", "JSON", "not_classified"],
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
