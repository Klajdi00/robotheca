import { describe, expect, it } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import type { Analysis } from "@/lib/import/analyse";
import {
  type BatchReport,
  agentDecision,
  decideJob,
  type DecisionJob,
  drawSample,
  md,
  renderReport,
  sampleSize,
  waitForImports,
  withBatchCard,
} from "@/lib/import/batch";
import { classifyTree } from "@/lib/import/classify";
import type { Draft } from "@/lib/import/draft";
import {
  licensesNamed,
  readmeClaims,
  readmeConflicts,
} from "@/lib/import/readme-claims";

// The batch's decision rules (the /import-batch skill §3): what Robotheca
// publishes by itself, and the reasons it gives a person for the rest.

describe("what a README says", () => {
  it("finds the title: Markdown, underlined, or an HTML heading with a logo", () => {
    expect(readmeClaims("<!-- x -->\n# Desk *Arm*\n\nText").title).toBe(
      "Desk Arm",
    );
    expect(readmeClaims("Sawppy the Rover\n================\n").title).toBe(
      "Sawppy the Rover",
    );
    expect(
      readmeClaims(
        '<h1 align="center">\n  <img src="logo.png" alt="Stack-chan" width="80">\n</h1>\n\n## Features',
      ).title,
    ).toBe("Stack-chan");
    expect(
      readmeClaims("```\n# not a heading\n```\n## Build guide").title,
    ).toBe("Build guide");
    expect(readmeClaims("No heading at all.").title).toBeNull();
  });

  it.each([
    ["This project is licensed under the MIT License.", ["MIT"]],
    [
      "[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)]",
      ["MIT"],
    ],
    ["Licensed under GPLv3", ["GPL-3.0"]],
    ["GNU General Public License v3.0", ["GPL-3.0"]],
    ["GNU Lesser General Public License version 2.1", ["LGPL-2.1"]],
    ["License: LGPL-3.0", ["LGPL-3.0"]],
    ["Apache License, Version 2.0", ["Apache-2.0"]],
    [
      "Hardware: CERN-OHL-S-2.0, software: GPL-3.0",
      ["CERN-OHL-S-2.0", "GPL-3.0"],
    ],
    [
      "CERN Open Hardware Licence Version 2 - Weakly Reciprocal",
      ["CERN-OHL-W-2.0"],
    ],
    ["Licensed CERN OHL v1.2", ["CERN-OHL-1.2"]],
    ["License: CC BY-NC-SA 4.0", ["CC-BY-NC-SA-4.0"]],
    [
      "Creative Commons Attribution-ShareAlike 4.0 International License",
      ["CC-BY-SA-4.0"],
    ],
    ["https://creativecommons.org/licenses/by/4.0/ license", ["CC-BY-4.0"]],
    ["License: BSD 3-Clause", ["BSD-3-Clause"]],
    ["Lizenz: Dieses Projekt steht mit Freude unter keiner Lizenz", []],
    ["本项目采用 MIT 许可证", ["MIT"]],
  ])("names in %j", (line, names) => {
    expect(licensesNamed(line)).toEqual(names);
  });

  it("reads the license section, not code blocks, libraries or the documentation's license", () => {
    const text = [
      "# Robot",
      "```",
      "license = 'GPL-2.0'",
      "```",
      "Uses the Foo library (Apache 2.0 license).",
      "The documentation is licensed under CC BY 4.0.",
      "## License",
      "",
      "MIT",
      "## Build",
      // Out of the license section: a name alone is not a license line.
      "MPL is mentioned here in passing.",
    ].join("\n");
    expect(readmeClaims(text)).toEqual({ title: "Robot", licenses: ["MIT"] });
  });
});

describe("README against the license files", () => {
  it.each([
    [["MIT"], ["CERN-OHL-S-2.0"], ["MIT"]],
    [["GPL"], ["GPL-3.0-only"], []],
    [["GPL-2.0"], ["GPL-3.0-only"], ["GPL-2.0"]],
    [["CERN-OHL"], ["CERN-OHL-S-2.0"], []],
    [["CERN-OHL-1.2"], ["CERN-OHL-S-2.0"], ["CERN-OHL-1.2"]],
    [["BSD"], ["BSD-3-Clause"], []],
    [["CC-BY"], ["CC-BY-SA-4.0"], ["CC-BY"]],
    [["Apache"], ["MIT OR Apache-2.0"], []],
    [["LGPL-3.0"], ["GPL-3.0-only"], ["LGPL-3.0"]],
  ])("README %j, files %j: %j differ", (named, files, conflicts) => {
    expect(readmeConflicts(named, files)).toEqual(conflicts);
  });
});

// An analysis that passes every check; each test changes one thing.
function analysis(over: Partial<Analysis> = {}): Analysis {
  const files = [
    "README.md",
    "LICENSE",
    "stl/base.stl",
    "stl/link.stl",
    "cad/arm.step",
    "media/arm.jpg",
  ];
  const { urdfs: _urdfs, ...found } = classifyTree(
    new Map(files.map((f) => [f, 50_000])),
  );
  return {
    repo: {
      owner: "maker",
      ownerId: 1,
      ownerType: "User",
      name: "desk-arm",
      url: "https://github.com/maker/desk-arm",
      description: null,
      defaultBranch: "main",
      fork: false,
      archived: false,
    },
    ref: "main",
    commitSha: "a".repeat(40),
    fileCount: files.length,
    found,
    urdfs: [],
    licenses: {
      hardware: { expression: "MIT", files: ["LICENSE"] },
      software: { expression: "MIT", files: ["LICENSE"] },
      problems: [],
      files: [{ path: "LICENSE", id: "MIT" }],
    },
    robotYaml: null,
    bom: null,
    bomTried: [],
    readme: { path: "README.md", chars: 2000 },
    executables: null,
    readmeClaims: { title: "Desk Arm", licenses: ["MIT"] },
    ...over,
  };
}

const card: Draft = {
  name: "Desk Arm",
  summary: "A small desk arm you print and assemble yourself.",
  category: "arm",
  difficulty: "beginner",
  license: { hardware: "MIT", software: "MIT" },
};

function job(over: Partial<DecisionJob> = {}, a = analysis()): DecisionJob {
  return {
    status: "SUBMITTED",
    localOnly: false,
    labels: [],
    detectedFiles: a,
    prefill: card,
    errors: { from: "llm", dropped: [], llmNote: null },
    ...over,
  };
}

const licenses = (expression: string): Analysis["licenses"] => ({
  hardware: { expression, files: ["LICENSE"] },
  software: { expression, files: ["LICENSE"] },
  problems: [],
  files: [{ path: "LICENSE", id: expression }],
});

describe("the batch's decision", () => {
  it("publishes a robot that passes every check", () => {
    expect(decideJob(job())).toEqual({
      outcome: "publish",
      reasons: [],
      module: false,
      commercialUse: "YES",
    });
  });

  it("publishes a non-commercial robot, labelled by its commercial use", () => {
    const nc = analysis({
      licenses: licenses("CC-BY-NC-SA-4.0"),
      readmeClaims: { title: "Desk Arm", licenses: ["CC-BY-NC-SA-4.0"] },
    });
    expect(
      decideJob(
        job(
          {
            prefill: {
              ...card,
              license: {
                hardware: "CC-BY-NC-SA-4.0",
                software: "CC-BY-NC-SA-4.0",
              },
            },
          },
          nc,
        ),
      ),
    ).toMatchObject({ outcome: "publish", commercialUse: "NO" });
  });

  const review = (j: DecisionJob) => {
    const d = decideJob(j);
    expect(d.outcome).toBe("review");
    return d.reasons;
  };

  // MABEL (448a2af, 2026-11-05): the README names its three licenses, the
  // documentation's CC-BY-4.0 included, each in its own root file.
  it("a documentation license in a root file is no README conflict", () => {
    const mabel = analysis({
      licenses: {
        hardware: {
          expression: "CERN-OHL-S-2.0",
          files: ["LICENSE-HARDWARE.txt"],
        },
        software: { expression: "Apache-2.0", files: ["LICENSE"] },
        problems: [],
        files: [
          { path: "LICENSE", id: "Apache-2.0" },
          { path: "LICENSE-DOCS.txt", id: "CC-BY-4.0" },
          { path: "LICENSE-HARDWARE.txt", id: "CERN-OHL-S-2.0" },
        ],
      },
      readmeClaims: {
        title: "MABEL",
        licenses: ["Apache-2.0", "CERN-OHL-S-2.0", "CC-BY-4.0"],
      },
    });
    const prefill = {
      ...card,
      license: { hardware: "CERN-OHL-S-2.0", software: "Apache-2.0" },
    };
    expect(decideJob(job({ prefill }, mabel)).reasons).toEqual([]);
    // A license no file names is still one.
    const other = analysis({
      ...mabel,
      readmeClaims: { title: "MABEL", licenses: ["MIT"] },
    });
    expect(review(job({ prefill }, other))[0]).toMatch(/^README says MIT/);
  });

  it("the review agent publishes what only waits for being unfinished or archived", () => {
    const archived = analysis({ repo: { ...analysis().repo, archived: true } });
    const wip = job({ labels: ["work_in_progress"] }, archived);
    const decision = agentDecision(wip, decideJob(wip));
    expect(decision).toMatchObject({
      outcome: "publish",
      reasons: [],
      addLabels: ["end_of_life", "work_in_progress"].filter((l) =>
        decision.addLabels?.includes(l),
      ),
    });
    expect([...(decision.addLabels ?? [])].sort()).toEqual([
      "end_of_life",
      "work_in_progress",
    ]);
  });

  it("the review agent leaves every other reason to a person", () => {
    const held = job({
      batchReview: "built on a Thingiverse design",
      labels: ["work_in_progress"],
    });
    expect(agentDecision(held, decideJob(held)).outcome).toBe("review");
    const ready = job();
    expect(agentDecision(ready, decideJob(ready)).outcome).toBe("publish");
    expect(agentDecision(ready, decideJob(ready)).addLabels).toBeUndefined();
  });

  it("holds a robot the batch file sends to review, whatever its checks", () => {
    // Batch 2: HRVL-Gbot passes every check but has SolidWorks files only.
    expect(
      review(job({ batchReview: "SolidWorks files only, no parts list" })),
    ).toEqual([
      "held for review by the batch file: SolidWorks files only, no parts list",
    ]);
    expect(decideJob(job({ batchReview: null })).outcome).toBe("publish");
  });

  it("no license file", () => {
    const none = analysis({
      licenses: {
        hardware: null,
        software: null,
        problems: [{ code: "no_license_file" }],
        files: [],
      },
      readmeClaims: { title: "Desk Arm", licenses: [] },
    });
    expect(
      review(
        job(
          {
            prefill: {
              ...card,
              license: { hardware: "NONE", software: "NONE" },
            },
          },
          none,
        ),
      ),
    ).toEqual(["no license file"]);
  });

  it("a license text not recognised, and a license only in the README", () => {
    const unread = analysis({
      licenses: {
        hardware: null,
        software: null,
        problems: [{ code: "unrecognised", path: "LICENSE" }],
        files: [{ path: "LICENSE", id: null }],
      },
    });
    expect(review(job({ status: "ANALYSED" }, unread))).toEqual([
      "license text not recognised: LICENSE",
      "license stated only in the README (MIT)",
    ]);
  });

  it("a README that names another license than the files (Faze4)", () => {
    const faze = analysis({
      licenses: licenses("CERN-OHL-S-2.0"),
      readmeClaims: { title: "Faze4", licenses: ["MIT"] },
    });
    expect(
      review(
        job(
          {
            prefill: {
              ...card,
              license: {
                hardware: "CERN-OHL-S-2.0",
                software: "CERN-OHL-S-2.0",
              },
            },
          },
          faze,
        ),
      ),
    ).toEqual(["README says MIT, the license file says CERN-OHL-S-2.0"]);
  });

  it("several licenses for one part", () => {
    const several = analysis({
      licenses: {
        hardware: null,
        software: { expression: "MIT", files: ["LICENSE"] },
        problems: [
          { code: "several", role: "hardware", ids: ["CERN-OHL-S-2.0", "MIT"] },
        ],
        files: [],
      },
    });
    expect(review(job({ status: "ANALYSED" }, several))).toEqual([
      "several licenses for the hardware: CERN-OHL-S-2.0, MIT",
    ]);
  });

  it("no derivatives: commercial use unclear", () => {
    const nd = analysis({
      licenses: licenses("CC-BY-ND-4.0"),
      readmeClaims: { title: "Desk Arm", licenses: [] },
    });
    expect(
      review(
        job(
          {
            prefill: {
              ...card,
              license: { hardware: "CC-BY-ND-4.0", software: "CC-BY-ND-4.0" },
            },
          },
          nd,
        ),
      ),
    ).toEqual(["CC-BY-ND-4.0 allows no derivatives: commercial use unclear"]);
  });

  it("a board or module: review with the label", () => {
    const { urdfs: _u, ...found } = classifyTree(
      new Map([
        ["pcb/esc.kicad_pcb", 1000],
        ["pcb/esc.kicad_sch", 1000],
      ]),
    );
    const board = analysis({
      found,
      repo: { ...analysis().repo, name: "esc-board" },
    });
    const d = decideJob(job({}, board));
    expect(d).toMatchObject({ outcome: "review", module: true });
    expect(d.reasons[0]).toMatch(/^looks like a board or module/);
  });

  it("a fork, an archived repository", () => {
    const a = analysis({
      repo: { ...analysis().repo, fork: true, archived: true },
    });
    expect(review(job({}, a))).toEqual([
      "a fork of another repository: check it is the maker's own work",
      "archived on GitHub",
    ]);
  });

  it("an incomplete card", () => {
    expect(
      review(
        job({ status: "ANALYSED", prefill: { ...card, summary: undefined } }),
      ),
    ).toEqual(["card incomplete: no summary"]);
  });

  it("an empty card because the AI fill-in did not run says so (2026-10-15)", () => {
    const note =
      "Automatic fill-in did not work this time. Please fill in the card yourself.";
    expect(
      review(
        job({
          status: "ANALYSED",
          prefill: { license: card.license },
          errors: { from: "files", dropped: [], llmNote: note },
        }),
      ),
    ).toEqual([
      "card incomplete: no name, no summary, no category, no level",
      `the AI fill-in did not run: ${note}`,
    ]);
  });

  it("a card the admin's Publish would refuse", () => {
    expect(
      review(
        job({ prefill: { ...card, summary: "A very long one. ".repeat(20) } }),
      ),
    ).toEqual(["card not accepted: summary: At most 200 characters."]);
  });

  it("local only, a work in progress, an analysis made before the README checks", () => {
    expect(review(job({ localOnly: true }))).toEqual([
      "local only (read with IMPORT_ANY_OWNER)",
    ]);
    expect(review(job({ labels: ["work_in_progress"] }))).toEqual([
      "a work in progress (the survey or robot.yaml says so)",
    ]);
    expect(review(job({}, analysis({ readmeClaims: undefined })))).toEqual([
      "the README's license lines were not read (read before 2026-10-15): read it again",
    ]);
  });

  it("programs to install send it to review; scripts and firmware do not", () => {
    const programs = analysis({
      executables: {
        count: 2,
        byKind: { program: 1, script: 1 },
        paths: ["tools/flash.sh", "tools/setup.exe"],
      },
    });
    expect(review(job({}, programs))).toEqual([
      "programs to install or run in the repository (1): tools/setup.exe",
    ]);
    const scripts = analysis({
      executables: {
        count: 1,
        byKind: { firmware: 1 },
        paths: ["fw/main.hex"],
      },
    });
    expect(decideJob(job({}, scripts)).outcome).toBe("publish");
  });

  it("a robot.yaml license that differs from the files", () => {
    const yaml = analysis({
      robotYaml: {
        ok: true,
        robot: {
          format_version: "0.1",
          name: "Desk Arm",
          slug: "desk-arm",
          summary: card.summary!,
          category: "arm",
          difficulty: "beginner",
          license: { hardware: "CERN-OHL-S-2.0", software: "MIT" },
          source: { repository: "https://github.com/maker/desk-arm" },
        } as never,
      },
    });
    expect(review(job({}, yaml))).toEqual([
      "robot.yaml says CERN-OHL-S-2.0 for the hardware, the license files say MIT",
    ]);
  });

  it("a publish that did not work last time", () => {
    expect(
      review(
        job({
          errors: {
            from: "llm",
            dropped: [],
            llmNote: null,
            problems: ["The URDF could not be read."],
          },
        }),
      ),
    ).toEqual([
      "the last attempt to publish did not work: The URDF could not be read.",
    ]);
  });

  it("failures, known repositories, imports still running", () => {
    expect(
      decideJob(job({ status: "FAILED", errors: { error: "not_found" } })),
    ).toMatchObject({ outcome: "failed", error: "not_found" });
    expect(
      decideJob(
        job({ status: "FAILED", errors: { error: "already_on_robotheca" } }),
      ),
    ).toMatchObject({ outcome: "known" });
    expect(decideJob(job({ status: "PENDING" })).outcome).toBe("waiting");
    expect(decideJob(job({ status: "PUBLISHED" })).outcome).toBe("published");
    expect(decideJob(job({ status: "REJECTED" })).outcome).toBe("skipped");
  });
});

describe("the batch file's type and tidied name", () => {
  const job = { id: "j", prefill: { name: "pib-stls", category: "arm" } };

  it("win over the AI's", () => {
    expect(withBatchCard(job, { category: "humanoid" }).prefill).toEqual({
      name: "pib-stls",
      category: "humanoid",
    });
    expect(
      withBatchCard(job, { category: "humanoid", name: "  pib " }).prefill,
    ).toEqual({ name: "pib", category: "humanoid" });
    // The stored job is not changed.
    expect(job.prefill).toEqual({ name: "pib-stls", category: "arm" });
  });

  it("are ignored when missing, unknown, or when there is no card", () => {
    expect(withBatchCard(job, { category: null })).toBe(job);
    // ("hexapod" became a type on 2026-11-04: an unknown one is needed here.)
    expect(withBatchCard(job, { category: "spaceship", name: " " })).toBe(job);
    const failed = { id: "f", prefill: null };
    expect(withBatchCard(failed, { category: "arm", name: "X" })).toBe(failed);
  });
});

describe("the owner's sample", () => {
  const slugs = Array.from({ length: 89 }, (_, i) => `robot-${i}`);

  it("is 10% of the published robots, at least 5", () => {
    expect(sampleSize(0)).toBe(0);
    expect(sampleSize(3)).toBe(3);
    expect(sampleSize(30)).toBe(5);
    expect(sampleSize(89)).toBe(9);
    expect(sampleSize(100)).toBe(10);
  });

  it("draws the same robots for the same seed, whatever the order", () => {
    const a = drawSample(slugs, 42, (s) => s);
    const b = drawSample([...slugs].reverse(), 42, (s) => s);
    expect(a).toHaveLength(9);
    expect(new Set(a).size).toBe(9);
    expect(b).toEqual(a);
    expect(drawSample(slugs, 43, (s) => s)).not.toEqual(a);
  });
});

describe("the report", () => {
  const base: BatchReport = {
    id: "batch-test",
    publish: true,
    seed: 42,
    startedAt: new Date("2026-10-15T08:00:00Z"),
    finishedAt: new Date("2026-10-15T09:00:00Z"),
    candidates: 3,
    otherPlatforms: 0,
    queued: 3,
    published: [
      {
        slug: "desk-arm",
        name: "Desk Arm",
        repo: "maker/desk-arm",
        url: "http://localhost:3100/robots/desk-arm",
        hardware: "MIT",
        software: "MIT",
        commercialUse: "YES",
        score: 72,
        scoreLabel: "Buildable with some effort",
        photo: "shown",
        automatic: true,
      },
    ],
    wouldPublish: [],
    review: [
      {
        repo: "maker/esc",
        name: "ESC | board",
        reasons: ["looks like a board or module: x", "archived on GitHub"],
        module: true,
      },
    ],
    failed: [
      { repo: "maker/gone", name: "Gone", reasons: [], error: "not_found" },
    ],
    known: [],
    waiting: [],
    skipped: [],
    sample: [
      {
        name: "Desk Arm",
        url: "http://localhost:3100/robots/desk-arm",
        repo: "maker/desk-arm",
      },
    ],
    cost: {
      usd: 0.0123,
      calls: 3,
      byKind: { "import.prefill": 0.0123 },
      spentSoFar: 0.7,
      budget: 5,
    },
    notes: [],
  };

  it("gives the counts, the reasons, the cost and the seeded sample", () => {
    const text = renderReport(base, {
      file: "docs/batches/batch-test.json",
      github: { calls: 15, note: "GitHub's counter" },
    });
    expect(text).toContain(
      "| Published | 1 (1 by Robotheca's checks, 0 by an admin) |",
    );
    expect(text).toContain(
      "| [desk-arm](http://localhost:3100/robots/desk-arm) | [maker/desk-arm](https://github.com/maker/desk-arm) | MIT / MIT | yes | 72, Buildable with some effort | shown | Robotheca |",
    );
    expect(text).toContain(
      "| ESC \\| board (`module`) | looks like a board or module: x; archived on GitHub |",
    );
    expect(text).toContain("`not_found`");
    expect(text).toContain("**$0.0123** in 3 call(s) (card fill-ins $0.0123)");
    expect(text).toContain("GitHub: 15 API calls during the run");
    expect(text).toContain("Seed **42**");
    expect(text).toContain("--publish --seed 42");
    // 2 of 3 decided went to review or failed.
    expect(text).toContain("Sent to review or failed: 2 of 3 (67%).");
    expect(text).toContain("More than 20%");
  });

  it("a dry run lists what would be published", () => {
    const text = renderReport(
      {
        ...base,
        publish: false,
        published: [],
        wouldPublish: [
          {
            repo: "maker/desk-arm",
            name: "Desk Arm",
            reasons: [],
            commercialUse: "NO",
            category: "arm",
            level: "beginner",
          },
        ],
        review: [],
        failed: [],
      },
      {
        file: "docs/batches/batch-test.json",
        github: { calls: null, note: "not measured" },
      },
    );
    expect(text).toContain("Mode: **dry run**");
    expect(text).toContain("| Would be published | 1 |");
    expect(text).toContain(
      "| Desk Arm | arm | beginner | [maker/desk-arm](https://github.com/maker/desk-arm) | no (non-commercial) |",
    );
    expect(text).toContain("GitHub: not measured.");
    expect(text).not.toContain("More than 20%");
  });

  it("escapes text from repositories", () => {
    expect(md("![x](http://e.vil/p.png) <b>|</b>")).toBe(
      "\\!\\[x\\]\\(http://e.vil/p.png\\) \\<b\\>\\|\\</b\\>",
    );
  });
});

describe("waiting for the worker", () => {
  // The imports still busy, one number per look at the database.
  const fakeDb = (counts: number[]) =>
    ({
      importJob: { count: async () => counts.shift() ?? 0 },
    }) as unknown as PrismaClient;
  const options = (alive = true, timeoutMs = 60_000) => ({
    timeoutMs,
    pollMs: 1,
    alive: async () => alive,
    log: () => {},
    sleep: async () => {},
  });

  it("returns once every import is done", async () => {
    expect(
      await waitForImports(
        fakeDb([3, 2, 0]),
        ["a", "b", "c"],
        "reading",
        options(),
      ),
    ).toEqual({ done: true });
  });

  it("stops after the timeout, saying how to carry on", async () => {
    const result = await waitForImports(
      fakeDb([2, 2, 2]),
      ["a", "b"],
      "reading",
      options(true, 0),
    );
    expect(result.done).toBe(false);
    expect(result.message).toContain("2 import(s) still reading");
    expect(result.message).toContain("run the same command again later");
  });

  it("stops when the worker no longer answers", async () => {
    const result = await waitForImports(
      fakeDb([1, 1]),
      ["a"],
      "publishing",
      options(false),
    );
    expect(result).toMatchObject({ done: false });
    expect(result.message).toContain("The worker stopped answering");
  });
});
