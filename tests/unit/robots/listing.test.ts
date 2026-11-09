import { describe, expect, it } from "vitest";
import { parseRobotYaml } from "@/lib/robot-yaml";
import {
  checkListing,
  type KnownRobots,
  licenseFromStatement,
  type ListingEntry,
  listingLicense,
  listingRecord,
  listingReport,
  listingSlug,
  listingSiteName,
  listingUse,
  pagePlatform,
  pageUrlProblem,
  readListing,
  reviewShare,
} from "@/lib/robots/listing";

// Robots hosted outside GitHub (docs/HOSTED_ELSEWHERE.md): only what a
// person typed is checked. The entries below are test data.

const NONE: KnownRobots = { urls: new Set(), slugs: new Set() };

function entry(over: Partial<ListingEntry> = {}): ListingEntry {
  return {
    id: "B1",
    name: "Test wheel-legged robot",
    platform: "oshwhub",
    url: "https://oshwhub.com/test-creator/test-robot",
    creator: {
      name: "test-creator",
      profile_url: "https://oshwhub.com/test-creator",
    },
    license_as_stated: "CC BY-NC-SA 3.0",
    category: "other",
    difficulty: "advanced",
    summary: "A test robot on two wheel-legs.",
    whole_robot: true,
    offers: ["cad", "pcb", "bom"],
    read_at: "2026-10-24",
    read_from: "docs/batches/test.md#B1",
    ...over,
  };
}

describe("pageUrlProblem", () => {
  it("takes an OSHWHub project page", () => {
    expect(
      pageUrlProblem("oshwhub", "https://oshwhub.com/qinzr/robot"),
    ).toBeNull();
  });
  // The owner, 2026-11-09: EDA-Robot Dog's page on OSHWLab, OSHWHub's
  // international site, as the OSHWHub team gave it.
  it("takes the same project on OSHWLab, named as OSHWLab", () => {
    const url = "https://oshwlab.com/oshwhub.com/eda-robot-robot-dog";
    expect(pageUrlProblem("oshwhub", url)).toBeNull();
    expect(pagePlatform(url)).toBe("oshwhub");
    expect(listingSiteName("OSHWHUB", url)).toBe("OSHWLab");
    expect(
      listingSiteName("OSHWHUB", "https://oshwhub.com/course-examples/bot-dog"),
    ).toBe("OSHWHub");
    expect(pageUrlProblem("oshwhub", "https://oshwlab.com/a")).toMatch(
      /not a project page/,
    );
  });
  it("takes MakerWorld model pages, worldwide or Chinese", () => {
    for (const url of [
      "https://makerworld.com/en/models/123456",
      "https://makerworld.com/models/123456",
      "https://makerworld.com.cn/zh/models/42",
    ]) {
      expect(pageUrlProblem("makerworld", url)).toBeNull();
    }
  });
  it("refuses a profile, a search, a query or another site", () => {
    expect(pageUrlProblem("oshwhub", "https://oshwhub.com/qinzr")).toMatch(
      /not a project page/,
    );
    expect(
      pageUrlProblem("oshwhub", "https://oshwhub.com/a/b?tab=files"),
    ).toMatch(/query/);
    expect(pageUrlProblem("makerworld", "https://oshwhub.com/a/b")).toMatch(
      /MakerWorld/,
    );
    expect(pageUrlProblem("oshwhub", "http://oshwhub.com/a/b")).not.toBeNull();
  });
});

describe("licenseFromStatement", () => {
  it.each([
    ["CC BY-NC-SA 3.0", "CC-BY-NC-SA-3.0"],
    ["CC-BY-SA-4.0", "CC-BY-SA-4.0"],
    ["CC BY-NC-SA 4.0 International", "CC-BY-NC-SA-4.0"],
    ["GPL 3.0", "GPL-3.0"],
    ["GPLv3", "GPL-3.0"],
    ["GNU GPL v3.0", "GPL-3.0"],
    ["GPL-3.0+", "GPL-3.0-or-later"],
    ["GPL-3.0-only", "GPL-3.0-only"],
    ["LGPL 2.1", "LGPL-2.1"],
    ["MIT License", "MIT"],
    ["Apache License 2.0", "Apache-2.0"],
    ["CERN-OHL-S-2.0", "CERN-OHL-S-2.0"],
    ["TAPR Open Hardware License", null],
    ["Public Domain", null],
    ["BSD", null],
    ["CC BY-NC-SA 3.0 CN", null],
    ["Standard Digital File License", null],
  ])("%s → %s", (words, spdx) => {
    expect(licenseFromStatement(words)).toBe(spdx);
  });
});

describe("listingLicense", () => {
  it("lists a non-commercial license, with commercial use not allowed", () => {
    expect(listingLicense("CC BY-NC-SA 3.0")).toEqual({
      spdx: "CC-BY-NC-SA-3.0",
      commercialUse: "NO",
      problem: null,
    });
  });
  it("lists GPL 3.0 with commercial use allowed", () => {
    expect(listingLicense("GPL 3.0")).toMatchObject({
      spdx: "GPL-3.0",
      commercialUse: "YES",
      problem: null,
    });
  });
  it("holds no-derivatives terms and words the table does not know", () => {
    expect(listingLicense("CC BY-ND 4.0").problem).toMatch(/modified/);
    expect(listingLicense("Standard Digital File License").problem).toMatch(
      /not in the table/,
    );
  });
});

describe("checkListing", () => {
  it("passes a whole robot with mechanical and electronics files", () => {
    expect(checkListing(entry(), NONE).problems).toEqual([]);
  });
  it("holds a robot without mechanical files (the qinzr arm)", () => {
    expect(
      checkListing(entry({ offers: ["pcb", "firmware"] }), NONE).problems,
    ).toContain("no mechanical files (CAD, STEP or STL)");
  });
  it("holds mechanical files with nothing else to build from", () => {
    expect(
      checkListing(entry({ offers: ["printable_parts"] }), NONE).problems,
    ).toContain("mechanical files only: no electronics, parts list or guide");
  });
  it("holds a board or a part", () => {
    expect(
      checkListing(entry({ whole_robot: false }), NONE).problems,
    ).toContain("not a whole robot");
  });
  it("holds an entry with a reason, or without its reading day", () => {
    const held = checkListing(
      entry({ review: "check its mechanical files first", read_at: "" }),
      NONE,
    ).problems;
    expect(held).toContain("held: check its mechanical files first");
    expect(held).toContain("the day the facts were read is missing");
  });
  it("finds a page already on Robotheca", () => {
    const known = {
      urls: new Set(["https://oshwhub.com/test-creator/test-robot"]),
      slugs: new Set<string>(),
    };
    const check = checkListing(
      entry({ url: "https://oshwhub.com/Test-Creator/test-robot" }),
      known,
    );
    expect(check.duplicate).toBe(true);
  });
});

describe("listingRecord", () => {
  it("writes a valid robot.yaml, no commit, and the facts as typed", () => {
    const record = listingRecord(entry(), "CC-BY-NC-SA-3.0", "test-robot");
    const yaml = parseRobotYaml(record.robotYaml);
    expect(yaml.ok).toBe(true);
    expect(record).toMatchObject({
      status: "DRAFT",
      sourceRepo: "https://oshwhub.com/test-creator/test-robot",
      sourceRef: "",
      sourceOwner: null,
      sourcePlatform: "OSHWHUB",
      hardwareLicense: "CC-BY-NC-SA-3.0",
      softwareLicense: "CC-BY-NC-SA-3.0",
      commercialUse: "NO",
      origin: "CN",
      originSource: "Platform: OSHWHub",
    });
    expect(record.listing).toEqual({
      creator: {
        name: "test-creator",
        profileUrl: "https://oshwhub.com/test-creator",
      },
      licenseAsStated: "CC BY-NC-SA 3.0",
      offers: ["cad", "pcb", "bom"],
      readAt: "2026-10-24",
      readFrom: "docs/batches/test.md#B1",
      checked: null,
    });
  });
  it("leaves the origin empty for the worldwide MakerWorld", () => {
    const record = listingRecord(
      entry({
        platform: "makerworld",
        url: "https://makerworld.com/en/models/1",
      }),
      "CC-BY-4.0",
      "x",
    );
    expect(record.origin).toBeNull();
    expect(record.sourcePlatform).toBe("MAKERWORLD");
  });
});

describe("a page that says less than its license", () => {
  const notice = {
    commercial_use: "UNKNOWN" as const,
    commercial_use_note:
      "The GPL allows commercial use, but the page says learning only.",
  };
  it("shows commercial use as unknown, with the note", () => {
    const record = listingRecord(
      entry({ license_as_stated: "GPL 3.0", ...notice }),
      "GPL-3.0",
      "x",
    );
    expect(record).toMatchObject({
      commercialUse: "UNKNOWN",
      commercialUseOverride: "UNKNOWN",
      commercialUseNote: notice.commercial_use_note,
    });
  });
  it("never raises a non-commercial license", () => {
    expect(listingUse({ commercial_use: "UNKNOWN" }, "NO")).toBe("NO");
    const record = listingRecord(entry(notice), "CC-BY-NC-SA-3.0", "x");
    expect(record.commercialUseOverride).toBeNull();
    expect(record.commercialUse).toBe("NO");
  });
  it("needs the note that says why", () => {
    expect(
      checkListing(entry({ commercial_use: "UNKNOWN" }), NONE).problems,
    ).toContain("commercial use is set without the note that says why");
  });
  it("counts 3D files, a print profile and a chassis as mechanical", () => {
    for (const kind of ["3d_files", "print_profile", "chassis"] as const) {
      expect(
        checkListing(entry({ offers: [kind, "pcb"] }), NONE).problems,
      ).toEqual([]);
    }
  });
});

describe("a license the table does not know, decided by a person", () => {
  const ref = {
    id: "LicenseRef-OSHWHub-Public-Domain",
    decided_by: "the owner",
  };
  it("lists it as written, commercial use unknown", () => {
    expect(listingLicense("Public Domain", ref)).toEqual({
      spdx: "LicenseRef-OSHWHub-Public-Domain",
      commercialUse: "UNKNOWN",
      problem: null,
    });
    const check = checkListing(
      entry({ license_as_stated: "Public Domain", license_ref: ref }),
      NONE,
    );
    expect(check.problems).toEqual([]);
    const record = listingRecord(check.entry, ref.id, "x");
    expect(parseRobotYaml(record.robotYaml).ok).toBe(true);
    expect(record.commercialUse).toBe("UNKNOWN");
  });
  it("needs a LicenseRef- id and who decided", () => {
    expect(
      listingLicense("Public Domain", { id: "CC0-1.0", decided_by: "x" })
        .problem,
    ).toMatch(/LicenseRef-/);
    expect(
      listingLicense("Public Domain", { ...ref, decided_by: " " }).problem,
    ).toMatch(/who decided/);
  });
});

describe("listingSlug", () => {
  it("takes the card name, then -2 when it is taken", () => {
    expect(listingSlug(entry({ card_name: "WALL-E" }), new Set())).toBe(
      "wall-e",
    );
    expect(
      listingSlug(entry({ card_name: "WALL-E" }), new Set(["wall-e"])),
    ).toBe("wall-e-2");
  });
});

describe("reviewShare and the report", () => {
  const checks = [
    checkListing(entry(), NONE),
    checkListing(entry({ id: "B2", whole_robot: false }), NONE),
    ...["B3", "B4", "B5"].map((id) =>
      checkListing(entry({ id, url: `https://oshwhub.com/a/${id}` }), NONE),
    ),
  ];
  it("stops above 20% held", () => {
    expect(reviewShare(checks)).toEqual({ held: 1, total: 5, stop: false });
    expect(
      reviewShare([...checks, checkListing(entry({ offers: [] }), NONE)]).stop,
    ).toBe(true);
  });
  it("lists every page for the owner's check, and the held ones' reasons", () => {
    const report = listingReport(
      "docs/batches/test.json",
      checks,
      "2026-10-24",
    );
    expect(report).toContain("- [ ] **B1 Test wheel-legged robot**");
    expect(report).toContain('License "CC BY-NC-SA 3.0"');
    expect(report).toContain("not a whole robot");
    expect(report).not.toContain("- [ ] **B2");
  });
  it("names what was left out before the checks", () => {
    const report = listingReport("f.json", checks, "2026-10-24", [
      { name: "An arm", url: "https://oshwhub.com/a/b", reason: "no CAD" },
    ]);
    expect(report).toContain("## Left out before the checks");
    expect(report).toContain("- [An arm](https://oshwhub.com/a/b): no CAD.");
  });
});

describe("readListing", () => {
  it("reads a stored listing and refuses anything else", () => {
    expect(readListing(null)).toBeNull();
    expect(readListing({ creator: {} })).toBeNull();
    expect(
      readListing({
        creator: { name: "a" },
        licenseAsStated: "MIT",
        offers: ["cad", "nonsense"],
      }),
    ).toEqual({
      creator: { name: "a", profileUrl: null },
      licenseAsStated: "MIT",
      offers: ["cad"],
      readAt: "",
      readFrom: "",
      checked: null,
    });
  });
});
