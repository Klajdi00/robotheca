import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import {
  ARXIV_QUERY,
  githubRepos,
  parseArxivFeed,
  searchArxiv,
} from "@/lib/scout/arxiv";
import { combineFinds } from "@/lib/scout/github";
import { scoutNotes } from "@/lib/scout/run";

// The scout's arXiv source (BUILD_PLAN 2c): one cs.RO request, the GitHub
// links of recent papers, kept only when the repository holds hardware.
// Fixtures only: tests/fixtures/arxiv/cs-ro.xml and the GitHub fixtures.

const FEED = readFileSync(
  path.join(process.cwd(), "tests/fixtures/arxiv/cs-ro.xml"),
  "utf8",
);
const NOW = new Date("2026-11-08T06:00:00Z");

describe("reading arXiv's answer", () => {
  it("asks once for the newest cs.RO papers, on the official API", () => {
    expect(ARXIV_QUERY).toBe(
      "https://export.arxiv.org/api/query?search_query=cat:cs.RO&sortBy=submittedDate&sortOrder=descending&start=0&max_results=200",
    );
  });

  it("finds each paper's GitHub repositories, once each, without GitHub's own pages", () => {
    const papers = parseArxivFeed(FEED);
    expect(papers.map((p) => [p.url, p.repos])).toEqual([
      ["https://arxiv.org/abs/2611.00001v1", ["scout-org/new-arm"]],
      [
        "https://arxiv.org/abs/2611.00002v1",
        ["docs-org/robot-lib", "scout-org/not-there"],
      ],
      ["https://arxiv.org/abs/2601.00003v2", ["robot-org/urdf-package"]],
      ["https://arxiv.org/abs/2611.00004v1", []],
    ]);
    expect(papers[0].title).toBe("A Low-Cost Robot Arm (test fixture)");
  });

  it("refuses an answer that declares entities", () => {
    expect(() =>
      parseArxivFeed('<!DOCTYPE x [<!ENTITY a "b">]><feed></feed>'),
    ).toThrow();
  });

  it("reads links the way people write them", () => {
    expect(
      githubRepos(
        "see https://www.github.com/a-b/c_d.e. and http://github.com/x/y.git, https://github.com/orgs/z",
      ),
    ).toEqual(["a-b/c_d.e", "x/y"]);
  });
});

describe("searchArxiv", () => {
  it("keeps recent papers whose repository holds hardware", async () => {
    const report = await searchArxiv(async () => FEED, fixtureReader(), NOW);
    expect(report).toMatchObject({ papers: 3, withRepo: 2, failed: [] });
    expect(report.finds).toHaveLength(1);
    const [arm] = report.finds;
    expect(arm).toMatchObject({
      url: "https://github.com/scout-org/new-arm",
      description: "Paper: A Low-Cost Robot Arm (test fixture)",
      via: ["arxiv:2611.00001v1"],
      papers: ["https://arxiv.org/abs/2611.00001v1"],
      files: [
        { path: "urdf/new_arm.urdf", kind: "urdf" },
        { path: "bom.csv", kind: "parts" },
      ],
    });
    expect(scoutNotes(arm, "2026-11-08")).toBe(
      "Found by the scout on 2026-11-08 (arxiv:2611.00001v1). Files: urdf/new_arm.urdf, bom.csv. Paper: https://arxiv.org/abs/2611.00001v1.",
    );
  });

  it("reports arXiv not answering, and finds nothing", async () => {
    const report = await searchArxiv(
      async () => {
        throw new Error("arXiv answered 503");
      },
      fixtureReader(),
      NOW,
    );
    expect(report).toEqual({
      finds: [],
      failed: ["arXiv: arXiv answered 503"],
      papers: 0,
      withRepo: 0,
    });
  });

  it("merges a repository found on GitHub and on arXiv", async () => {
    const { finds } = await searchArxiv(async () => FEED, fixtureReader(), NOW);
    const merged = combineFinds(
      [
        {
          url: "https://github.com/scout-org/new-arm",
          fullName: "scout-org/new-arm",
          description: "A robot arm",
          stars: 40,
          topics: ["robot"],
          files: [],
          via: ["topic:robot"],
          fork: false,
          archived: false,
        },
      ],
      finds,
    );
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({
      description: "A robot arm",
      stars: 40,
      via: ["topic:robot", "arxiv:2611.00001v1"],
      papers: ["https://arxiv.org/abs/2611.00001v1"],
    });
  });
});
