import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Phase 10, step 8: the public catalogue (/software, /ai-models,
// /software/[slug]). Published entries only and public robots only; the
// address's filters; every sentence the pages say from the data (labels
// with their reasons, where each license was read, how each robot link was
// found); nothing guessed, no unsafe link.

const findMany = vi.fn();
const findFirst = vi.fn();
vi.mock("@/lib/db", () => ({
  db: {
    software: {
      findMany,
      findFirst,
      // The kept list's version (count, last change): read before the list.
      aggregate: async () => ({
        _count: { _all: 0 },
        _max: { updatedAt: null },
      }),
    },
    // The daily GitHub counts (mixed home rows): none here.
    softwareSnapshot: { findMany: async () => [] },
  },
}));
vi.mock("next/server", () => ({ connection: async () => {} }));

const {
  activeSoftwareFilters,
  codeLicenseSource,
  commercialUseReason,
  copyleftNote,
  copyleftOf,
  fileHref,
  filterSoftware,
  formatDate,
  getPublishedSoftware,
  getSoftwarePage,
  labelReasons,
  licenseParts,
  licenseText,
  linkHow,
  parseSoftwareQuery,
  publicSoftware,
  readAbout,
  softwareHref,
  softwareListMetadata,
  toRobotLink,
} = await import("@/lib/software/public");
const { listedRobots } = await import("@/lib/robots/visibility");

type Summary = Parameters<typeof filterSoftware>[0][number];

const NOW = new Date("2026-10-16T12:00:00Z");
const daysAgo = (days: number) =>
  new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000);
const SHA = "0123456789abcdef0123456789abcdef01234567";

beforeEach(() => {
  findMany.mockReset();
  findFirst.mockReset();
});

describe("which entries the public sees", () => {
  it("only published ones, and a caller cannot widen it", () => {
    expect(publicSoftware({ slug: "ros-2" })).toEqual({
      slug: "ros-2",
      status: "PUBLISHED",
    });
    expect(publicSoftware({ status: "DRAFT" } as never)).toEqual({
      status: "PUBLISHED",
    });
  });

  it("the list asks for published entries only", async () => {
    findMany.mockResolvedValue([]);
    await getPublishedSoftware();
    expect(findMany.mock.calls[0][0].where).toEqual({ status: "PUBLISHED" });
    // Never the admin's columns.
    const select = findMany.mock.calls[0][0].select;
    expect(select.survey).toBeUndefined();
    expect(select.checkError).toBeUndefined();
  });

  it("an entry's page: a published entry and its listed public robots only", async () => {
    findFirst.mockResolvedValue(null);
    expect(await getSoftwarePage("a-draft")).toBeNull();
    const query = findFirst.mock.calls[0][0];
    expect(query.where).toEqual({ slug: "a-draft", status: "PUBLISHED" });
    // Listed robots only: an unlisted Thingiverse pilot page is not named.
    expect(query.select.robotLinks.where).toEqual({ robot: listedRobots() });
    expect(query.select.survey).toBeUndefined();
    expect(query.select.checkError).toBeUndefined();
    expect(query.select.aliases).toBeUndefined();
  });

  it("a moved entry links its successor only when it is published", async () => {
    findFirst
      .mockResolvedValueOnce(pageRow({ movedTo: "ros-2" }))
      .mockResolvedValueOnce(null);
    const data = await getSoftwarePage("ros-1");
    expect(findFirst.mock.calls[1][0].where).toEqual({
      slug: "ros-2",
      status: "PUBLISHED",
    });
    expect(data?.successor).toEqual({ kind: "unlisted" });
    expect(data?.labels.find((l) => l.label === "moved")?.reason).toBe(
      "Moved to a new home, not on Robotheca yet.",
    );
  });

  it("the page never hands the reviewer's identity to the page", async () => {
    findFirst.mockResolvedValueOnce(
      pageRow({ review: { at: "2026-10-16T09:00:00Z", by: "user-1" } }),
    );
    const data = await getSoftwarePage("x");
    expect(JSON.stringify(data)).not.toContain("user-1");
  });
});

// Every public software query goes through publicSoftware(); the admin
// pages and the worker's code are the only others.
describe("public software queries", () => {
  const root = path.join(import.meta.dirname, "../../../src");
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) return files(full);
      return /\.tsx?$/.test(name) ? [full] : [];
    });

  it("use publicSoftware() in src/app (outside /admin) and the public helpers", () => {
    const sources = [
      ...files(path.join(root, "app")).filter(
        (f) => !f.includes(`${path.sep}admin${path.sep}`),
      ),
      ...files(path.join(root, "components", "software", "catalogue")),
      path.join(root, "lib", "software", "public.ts"),
    ];
    const unfiltered: string[] = [];
    let queries = 0;
    for (const file of sources) {
      const text = readFileSync(file, "utf8");
      for (const m of text.matchAll(
        /\.software\.(findMany|findFirst|findUnique|count|groupBy)\(/g,
      )) {
        queries++;
        if (!text.slice(m.index, m.index + 400).includes("publicSoftware(")) {
          unfiltered.push(`${path.relative(root, file)}: ${m[0]}`);
        }
      }
    }
    expect(unfiltered).toEqual([]);
    // The list, the page, its successor and the sitemap's slugs.
    expect(queries).toBeGreaterThanOrEqual(4);
  });
});

function summary(fields: Partial<Summary> = {}): Summary {
  return {
    slug: "x",
    name: "X",
    originalName: null,
    summary: null,
    kind: "SOFTWARE",
    category: "MIDDLEWARE",
    type: "FRAMEWORK",
    role: null,
    difficulty: null,
    organisation: null,
    codeLicense: "Apache-2.0",
    weightsLicense: null,
    assetsLicense: null,
    perPackage: false,
    commercialUse: "YES",
    labels: [],
    status: "active",
    lastCommitAt: daysAgo(5),
    ...fields,
  };
}

function pageRow(fields: Record<string, unknown> = {}) {
  return {
    slug: "x",
    name: "X",
    originalName: null,
    summary: null,
    about: null,
    kind: "SOFTWARE",
    category: "MIDDLEWARE",
    type: "FRAMEWORK",
    role: null,
    difficulty: null,
    organisation: null,
    country: null,
    countrySource: null,
    sourceUrl: "https://github.com/example/x",
    platform: "GITHUB",
    relatedRepos: null,
    sourceRef: SHA,
    codeLicense: "Apache-2.0",
    weightsLicense: null,
    weightsSource: null,
    assetsLicense: null,
    closedParts: null,
    licenseSources: null,
    commercialUse: "YES",
    commercialUseOverride: null,
    commercialUseNote: null,
    lastCommitAt: daysAgo(5),
    defaultBranch: "main",
    latestRelease: null,
    archived: false,
    discontinued: null,
    movedTo: null,
    checkedAt: NOW,
    checkedByHandAt: null,
    review: null,
    note: null,
    updatedAt: NOW,
    robotLinks: [],
    ...fields,
  };
}

describe("the filters in the address", () => {
  it("reads categories and difficulties as written in addresses, and drops unknown values", () => {
    const query = parseSoftwareQuery({
      q: "  ros  ",
      category: ["simulators", "NAVIGATION_MAPPING", "space", "simulators"],
      difficulty: ["reference-stack", "expert"],
      commercial: "1",
      maintained: "yes",
      sort: "stars",
      page: "-3",
    });
    expect(query).toEqual({
      q: "ros",
      categories: ["SIMULATORS", "NAVIGATION_MAPPING"],
      difficulties: ["REFERENCE_STACK"],
      commercial: true,
      maintained: false,
      sort: "updated",
      page: 1,
    });
  });

  it("gives one tidy address, read back as the same filters", () => {
    const query = parseSoftwareQuery({
      category: ["navigation-mapping"],
      difficulty: "beginner",
      maintained: "1",
      sort: "name",
      page: "2",
    });
    const href = softwareHref("AI_MODEL", query);
    expect(href).toBe(
      "/ai-models?category=navigation-mapping&difficulty=beginner&maintained=1&sort=name&page=2",
    );
    const params = Object.fromEntries(
      [...new URL(href, "https://x").searchParams.keys()].map((k) => [
        k,
        new URL(href, "https://x").searchParams.getAll(k),
      ]),
    );
    expect(softwareHref("AI_MODEL", parseSoftwareQuery(params))).toBe(href);
    expect(softwareHref("SOFTWARE", parseSoftwareQuery({}))).toBe("/software");
  });

  it("names each filter in use with the address that removes it", () => {
    const query = parseSoftwareQuery({
      q: "slam",
      category: "perception",
      commercial: "1",
      page: "3",
    });
    expect(activeSoftwareFilters("SOFTWARE", query)).toEqual([
      {
        label: "“slam”",
        href: "/software?category=perception&commercial=1",
      },
      { label: "Perception", href: "/software?q=slam&commercial=1" },
      {
        label: "Allows commercial use",
        href: "/software?q=slam&category=perception",
      },
    ]);
  });

  it("indexes only the plain tab and its pages", () => {
    const plain = softwareListMetadata("SOFTWARE", parseSoftwareQuery({}), 30);
    expect(plain.robots).toBeUndefined();
    expect(plain.alternates?.canonical).toBe("/software");
    const second = softwareListMetadata(
      "SOFTWARE",
      parseSoftwareQuery({ page: "2" }),
      30,
    );
    expect(second.title).toBe("Software, page 2");
    expect(second.alternates?.canonical).toBe("/software?page=2");
    const filtered = softwareListMetadata(
      "AI_MODEL",
      parseSoftwareQuery({ commercial: "1" }),
      3,
    );
    expect(filtered.robots).toEqual({ index: false, follow: true });
    expect(filtered.alternates?.canonical).toBe("/ai-models");
    const beyond = softwareListMetadata(
      "SOFTWARE",
      parseSoftwareQuery({ page: "9" }),
      30,
    );
    expect(beyond.robots).toEqual({ index: false, follow: true });
  });
});

describe("the list", () => {
  const entries = [
    summary({
      slug: "ros-2",
      name: "ROS 2",
      lastCommitAt: daysAgo(2),
      difficulty: "INTERMEDIATE",
    }),
    summary({
      slug: "gazebo",
      name: "Gazebo",
      category: "SIMULATORS",
      lastCommitAt: daysAgo(20),
      status: "active",
      difficulty: "BEGINNER",
    }),
    summary({
      slug: "cartographer",
      name: "Cartographer",
      category: "NAVIGATION_MAPPING",
      organisation: "Cartographer project",
      lastCommitAt: daysAgo(500),
      status: "stale",
    }),
    summary({
      slug: "awsim",
      name: "AWSIM",
      category: "CARS",
      summary: "A digital-twin simulator for Autoware, made in Unity.",
      commercialUse: "NO",
      lastCommitAt: null,
      status: null,
    }),
    summary({
      slug: "smolvla",
      name: "SmolVLA",
      kind: "AI_MODEL",
      organisation: "Hugging Face",
    }),
    summary({
      slug: "rtab",
      name: "RTAB-Map",
      originalName: "Réseau",
      lastCommitAt: daysAgo(200),
      status: "maintained",
      commercialUse: null,
    }),
  ];
  const slugs = (query: Record<string, string | string[]>, kind = "SOFTWARE") =>
    filterSoftware(
      entries,
      kind as "SOFTWARE" | "AI_MODEL",
      parseSoftwareQuery(query),
    ).map((e) => e.slug);

  it("holds one tab's entries, newest commit first, never-checked last", () => {
    expect(slugs({})).toEqual([
      "ros-2",
      "gazebo",
      "rtab",
      "cartographer",
      "awsim",
    ]);
    expect(slugs({}, "AI_MODEL")).toEqual(["smolvla"]);
  });

  it("sorts by name when asked", () => {
    expect(slugs({ sort: "name" })).toEqual([
      "awsim",
      "cartographer",
      "gazebo",
      "ros-2",
      "rtab",
    ]);
  });

  it("filters by category, difficulty, commercial use and maintenance", () => {
    expect(slugs({ category: ["simulators", "cars"] })).toEqual([
      "gazebo",
      "awsim",
    ]);
    expect(slugs({ difficulty: "beginner" })).toEqual(["gazebo"]);
    // Not read yet is not "yes".
    expect(slugs({ commercial: "1" })).toEqual([
      "ros-2",
      "gazebo",
      "cartographer",
    ]);
    // Active or maintained; stale and never checked are left out.
    expect(slugs({ maintained: "1" })).toEqual(["ros-2", "gazebo", "rtab"]);
  });

  it("searches names, makers and summaries, every word, without accents", () => {
    expect(slugs({ q: "ros" })).toEqual(["ros-2"]);
    expect(slugs({ q: "CARTOGRAPHER project" })).toEqual(["cartographer"]);
    expect(slugs({ q: "unity twin" })).toEqual(["awsim"]);
    expect(slugs({ q: "reseau" })).toEqual(["rtab"]);
    expect(slugs({ q: "hugging" }, "AI_MODEL")).toEqual(["smolvla"]);
    expect(slugs({ q: "nothing like it" })).toEqual([]);
  });
});

describe("licenses as shown", () => {
  it("links each listed license and names custom terms", () => {
    expect(licenseParts("EPL-2.0 OR Apache-2.0")).toEqual([
      {
        text: "EPL-2.0",
        license: true,
        href: "https://spdx.org/licenses/EPL-2.0.html",
        custom: false,
      },
      { text: " OR ", license: false, href: null, custom: false },
      {
        text: "Apache-2.0",
        license: true,
        href: "https://spdx.org/licenses/Apache-2.0.html",
        custom: false,
      },
    ]);
    expect(licenseText("(MIT or Apache-2.0) AND BSD-3-Clause")).toBe(
      "(MIT OR Apache-2.0) AND BSD-3-Clause",
    );
    expect(licenseParts("LicenseRef-Gemma-Terms-of-Use")).toEqual([
      { text: "Gemma Terms of Use", license: true, href: null, custom: true },
    ]);
  });

  it("says when there is no license, a license per package, or none read yet", () => {
    expect(licenseText("NONE")).toBe("No license");
    expect(licenseText("NONE", true)).toBe("Licensed per package");
    expect(licenseText(null)).toBe("Not read yet");
  });

  it("finds copyleft that cannot be avoided", () => {
    expect(copyleftOf("GPL-3.0-only")).toBe("gpl");
    expect(copyleftOf("GPL-2.0")).toBe("gpl");
    expect(copyleftOf("LGPL-2.1-only")).toBe("gpl");
    expect(copyleftOf("AGPL-3.0-or-later")).toBe("agpl");
    expect(copyleftOf("MIT AND GPL-2.0-only")).toBe("gpl");
    // A choice of a permissive license: no obligation.
    expect(copyleftOf("MIT OR GPL-2.0-only")).toBeNull();
    expect(copyleftOf("GPL-3.0-only OR AGPL-3.0-only")).toBe("gpl");
    expect(copyleftOf("Apache-2.0")).toBeNull();
    expect(copyleftOf("NONE")).toBeNull();
    expect(copyleftOf(null)).toBeNull();
    expect(copyleftNote("GPL-3.0-only")).toBe(
      "Modified source must be published.",
    );
    expect(copyleftNote("AGPL-3.0-only")).toBe(
      "Modified source must be published, also when it runs as a service.",
    );
  });
});

const labelEntry = (fields: Record<string, unknown> = {}) => ({
  codeLicense: "Apache-2.0" as string | null,
  weightsLicense: null as string | null,
  assetsLicense: null as string | null,
  closedParts: null as unknown,
  commercialUseOverride: null as "YES" | "NO" | "UNKNOWN" | null,
  licenseSources: null as unknown,
  review: null as unknown,
  archived: false,
  discontinued: null as unknown,
  lastCommitAt: daysAgo(10) as Date | null,
  movedTo: null as string | null,
  platform: "GITHUB" as const,
  ...fields,
});

describe("labels with their reasons", () => {
  const reasons = (fields: Record<string, unknown>, successor = null) =>
    Object.fromEntries(
      labelReasons(labelEntry(fields), NOW, successor).map((l) => [
        l.name,
        l.reason,
      ]),
    );

  it("explains license labels from the licenses themselves", () => {
    expect(reasons({ codeLicense: "NONE" })).toEqual({
      "No license":
        "No license file at the repository's root: the source is available, but all rights are reserved.",
    });
    expect(
      reasons({ codeLicense: "NONE", review: { perPackage: true } }),
    ).toEqual({
      "Licensed per package":
        "No license at the repository's root: each of its packages carries its own license.",
    });
    // AWSIM: open code, non-commercial assets, and Unity.
    expect(
      reasons({
        assetsLicense: "CC-BY-NC-4.0",
        closedParts: [{ name: "Unity", note: "The Unity Editor." }],
      }),
    ).toEqual({
      "Non-commercial":
        "The assets license (CC-BY-NC-4.0) does not allow commercial use.",
      "Closed core": "It needs closed parts: Unity.",
    });
    expect(
      reasons({ weightsLicense: "CC-BY-NC-SA-4.0" })["Non-commercial weights"],
    ).toBe(
      "The weights license (CC-BY-NC-SA-4.0) does not allow commercial use.",
    );
    expect(
      reasons({ weightsLicense: "LicenseRef-Gemma-Terms-of-Use" })[
        "Custom weights terms"
      ],
    ).toBe(
      "The weights come under their maker's own terms (Gemma Terms of Use), not a standard license: read their conditions before any use.",
    );
    expect(
      reasons({
        licenseSources: { conflict: ["EPL-2.0", "CC-BY-4.0"] },
        review: { dismissedConflicts: ["CC-BY-4.0"] },
      }),
    ).toEqual({
      "Conflicting license statements":
        "The README names EPL-2.0, which the license files do not.",
    });
  });

  it("explains maintenance labels with their dates and sources", () => {
    expect(reasons({ archived: true, lastCommitAt: daysAgo(30) })).toEqual({
      Archived:
        "The repository is archived on GitHub: read-only, no more changes.",
    });
    expect(
      reasons({
        discontinued: {
          note: "Noetic reached its end of life.",
          source: "https://example.org/eol",
          date: "2025-05-31",
        },
      }),
    ).toEqual({
      Discontinued: "Ended on 31 May 2025: Noetic reached its end of life.",
    });
    expect(reasons({ lastCommitAt: new Date("2025-01-02T10:00:00Z") })).toEqual(
      { Stale: "No commit in 12 months: the newest is from 2 Jan 2025." },
    );
  });

  it("names the successor of a moved entry", () => {
    const moved = (successor: never) =>
      labelReasons(labelEntry({ movedTo: "ros-2" }), NOW, successor)[0].reason;
    expect(
      moved({ kind: "entry", slug: "ros-2", name: "ROS 2" } as never),
    ).toBe("Moved to ROS 2.");
    expect(
      moved({ kind: "url", url: "https://github.com/new/home" } as never),
    ).toBe("Moved to github.com/new/home.");
  });
});

describe("commercial use", () => {
  const reason = (fields: Record<string, unknown>) =>
    commercialUseReason({
      ...labelEntry(),
      commercialUse: "UNKNOWN",
      ...fields,
    });

  it("gives no reason when it is allowed or not read yet", () => {
    expect(reason({ commercialUse: "YES" })).toBeNull();
    expect(reason({ commercialUse: null })).toBeNull();
  });

  it("says why it is not allowed or not known, from the licenses", () => {
    expect(reason({ codeLicense: "NONE" })).toBe(
      "No license: all rights are reserved by its authors.",
    );
    expect(reason({ codeLicense: "NONE", review: { perPackage: true } })).toBe(
      "Each package has its own license: read the license of each package you use.",
    );
    expect(
      reason({
        commercialUse: "NO",
        weightsLicense: "CC-BY-NC-4.0",
        assetsLicense: "CC-BY-NC-4.0",
      }),
    ).toBe("The weights and assets licenses do not allow commercial use.");
    expect(reason({ closedParts: [{ name: "Isaac Sim", note: "" }] })).toBe(
      "It needs closed parts under their own terms: read them before any commercial use.",
    );
    expect(
      reason({ weightsLicense: "LicenseRef-NVIDIA-Open-Model-License" }),
    ).toBe(
      "A license Robotheca cannot classify by itself: read it before any commercial use.",
    );
  });
});

describe("where the code license was read", () => {
  const repo = {
    sourceUrl: "https://github.com/eclipse-zenoh/zenoh",
    platform: "GITHUB" as const,
    checkedByHandAt: null,
  };

  it("links each file and the README at the commit", () => {
    const source = codeLicenseSource({
      ...repo,
      licenseSources: {
        commit: SHA,
        readAt: "2026-10-16T08:00:00Z",
        files: [
          { path: "LICENSE", id: "EPL-2.0" },
          { path: "docs/LICENSE APACHE", id: "Apache-2.0" },
        ],
        problem: "several_licenses",
        readme: { path: "README.md", named: ["EPL-2.0", "Apache-2.0"] },
        conflict: ["MIT"],
      },
      review: { at: "2026-10-16T10:00:00Z", dismissedConflicts: [] },
    });
    expect(source.files).toEqual([
      {
        path: "LICENSE",
        href: `https://github.com/eclipse-zenoh/zenoh/blob/${SHA}/LICENSE`,
        license: "EPL-2.0",
      },
      {
        path: "docs/LICENSE APACHE",
        href: `https://github.com/eclipse-zenoh/zenoh/blob/${SHA}/docs/LICENSE%20APACHE`,
        license: "Apache-2.0",
      },
    ]);
    expect(source.commitHref).toBe(
      `https://github.com/eclipse-zenoh/zenoh/tree/${SHA}`,
    );
    expect(source.problem).toBe("several_licenses");
    expect(source.reviewedAt).toBe("2026-10-16T10:00:00Z");
    expect(source.conflicts).toEqual(["MIT"]);
    expect(source.readme).toEqual({
      path: "README.md",
      href: `https://github.com/eclipse-zenoh/zenoh/blob/${SHA}/README.md`,
    });
  });

  it("never links what it cannot vouch for", () => {
    const source = codeLicenseSource({
      ...repo,
      licenseSources: {
        commit: "not-a-commit",
        files: [{ path: "LICENSE", id: "MIT" }],
      },
      review: null,
    });
    expect(source.files[0].href).toBeNull();
    expect(source.commitHref).toBeNull();
    expect(
      fileHref({ sourceUrl: repo.sourceUrl, platform: "GITHUB" }, SHA, "../x"),
    ).toBeNull();
    expect(
      fileHref(
        { sourceUrl: "https://atomgit.com/a/b", platform: "ATOMGIT" },
        SHA,
        "LICENSE",
      ),
    ).toBeNull();
    expect(
      fileHref(
        { sourceUrl: "https://gitlab.com/a/b", platform: "GITLAB" },
        SHA,
        "LICENSE",
      ),
    ).toBe(`https://gitlab.com/a/b/-/blob/${SHA}/LICENSE`);
  });
});

describe("what it does", () => {
  it("keeps Robotheca's points, the hardware and a safe link, with the README", () => {
    expect(
      readAbout({
        points: ["Plans motions for arms.", "", 4],
        hardware: "1 GPU with 16 GB+ VRAM",
        howToStart: { url: "https://moveit.ai/install", label: "Install" },
        from: { path: "README.md", commit: SHA },
      }),
    ).toEqual({
      points: ["Plans motions for arms."],
      hardware: "1 GPU with 16 GB+ VRAM",
      howToStart: { url: "https://moveit.ai/install", label: "Install" },
      from: { path: "README.md", commit: SHA },
    });
  });

  it("drops links that are not https and sources it cannot pin", () => {
    expect(
      readAbout({
        points: ["Plans motions."],
        hardware: "",
        howToStart: { url: "javascript:alert(1)", label: "Start" },
        from: { path: "README.md", commit: "main" },
      }),
    ).toEqual({
      points: ["Plans motions."],
      hardware: null,
      howToStart: null,
      from: null,
    });
    expect(readAbout({ points: [], hardware: null })).toBeNull();
    expect(readAbout("text")).toBeNull();
  });
});

describe("robots linked to an entry", () => {
  const robot = {
    slug: "so-101",
    name: "SO-101",
    sourceRepo: "https://github.com/TheRobotStudio/SO-ARM100",
  };

  it("says how each link was found", () => {
    expect(linkHow("CREATOR", null)).toBe(
      "Stated by the creator in robot.yaml",
    );
    expect(linkHow("FOUND", "ros2_ws/src/arm/package.xml")).toBe(
      "Found by Robotheca in ros2_ws/src/arm/package.xml",
    );
    expect(linkHow("EDITORIAL", null)).toBe("Linked by Robotheca");
  });

  it("links the file it was found in, at the robot's commit", () => {
    expect(
      toRobotLink({
        relation: "USES",
        source: "FOUND",
        reason: null,
        evidence: {
          path: "software/requirements.txt",
          line: 3,
          commitSha: SHA,
        },
        robot,
      }),
    ).toEqual({
      slug: "so-101",
      name: "SO-101",
      relation: "USES",
      how: "Found by Robotheca in software/requirements.txt",
      evidence: {
        path: "software/requirements.txt",
        href: `https://github.com/TheRobotStudio/SO-ARM100/blob/${SHA}/software/requirements.txt#L3`,
      },
      reason: null,
    });
  });

  it("keeps the editor's reason for robots that can run it", () => {
    const link = toRobotLink({
      relation: "CAN_RUN",
      source: "EDITORIAL",
      reason: "SmolVLA runs on the LeRobot arms.",
      evidence: null,
      robot,
    });
    expect(link).toMatchObject({
      relation: "CAN_RUN",
      how: "Linked by Robotheca",
      evidence: null,
      reason: "SmolVLA runs on the LeRobot arms.",
    });
  });
});

describe("dates", () => {
  it("shows a day as written and a moment in Paris time", () => {
    expect(formatDate("2025-05-31")).toBe("31 May 2025");
    expect(formatDate(new Date("2026-10-15T23:30:00Z"))).toBe("16 Oct 2026");
  });
});
