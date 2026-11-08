import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GitHubError } from "@/lib/github/types";
import {
  CODE_QUERIES,
  mergeFinds,
  rankFinds,
  repositoryQueries,
  ROBOT_TOPICS,
  searchGitHub,
} from "@/lib/scout/github";
import { scoutArxivOn } from "@/lib/scout/job";
import { scoutNotes } from "@/lib/scout/run";
import {
  CODE_SEARCH_SPACING_MS,
  fixtureSearch,
  type GitHubSearch,
  SEARCH_SPACING_MS,
} from "@/lib/scout/search";

// The scout's GitHub source (BUILD_PLAN 2c): which searches it makes, how
// it merges and orders what they find. Fixtures only, never GitHub.

const NOW = new Date("2026-11-08T06:00:00Z");
const repo = (fullName: string, over = {}) => ({
  fullName,
  description: null,
  topics: [],
  stars: 1,
  fork: false,
  archived: false,
  createdAt: null,
  pushedAt: null,
  ...over,
});

describe("the searches", () => {
  it("asks for each robot topic, pushed in the last three days", () => {
    const queries = repositoryQueries(NOW);
    expect(queries).toHaveLength(ROBOT_TOPICS.length);
    expect(queries[0]).toBe(
      "topic:robot pushed:>=2026-11-05 fork:false archived:false",
    );
  });

  it("looks for robotheca.yaml, URDF and MuJoCo files", () => {
    expect(CODE_QUERIES.map((c) => c.kind)).toEqual([
      "robotheca_yaml",
      "urdf",
      "mjcf",
    ]);
  });
});

describe("merging and ordering", () => {
  it("merges a repository found twice (letter case aside), without forks or archives", () => {
    const finds = mergeFinds(
      [
        {
          query: "topic:robot pushed:>=x",
          items: [
            repo("a/arm", { stars: 5 }),
            repo("a/fork", { fork: true }),
            repo("a/old", { archived: true }),
          ],
        },
        { query: "topic:robot-arm pushed:>=x", items: [repo("A/Arm")] },
      ],
      [{ kind: "urdf", items: [{ fullName: "a/arm", path: "arm.urdf" }] }],
    );
    expect(finds).toHaveLength(1);
    expect(finds[0]).toMatchObject({
      url: "https://github.com/a/arm",
      via: ["topic:robot", "topic:robot-arm", "urdf"],
      files: [{ path: "arm.urdf", kind: "urdf" }],
    });
  });

  it("puts a robotheca.yaml first, then robot files, then topics alone; stars within", () => {
    const finds = mergeFinds(
      [
        {
          query: "topic:robot pushed:>=x",
          items: [
            repo("a/popular", { stars: 900 }),
            repo("a/arm", { stars: 2 }),
          ],
        },
      ],
      [
        { kind: "urdf", items: [{ fullName: "a/arm", path: "arm.urdf" }] },
        {
          kind: "robotheca_yaml",
          items: [{ fullName: "a/yaml", path: "robotheca.yaml" }],
        },
      ],
    );
    expect(rankFinds(finds).map((f) => f.fullName)).toEqual([
      "a/yaml",
      "a/arm",
      "a/popular",
    ]);
  });

  it("writes where and when it found a repository", () => {
    const [find] = mergeFinds(
      [{ query: "topic:robot pushed:>=x", items: [repo("a/arm")] }],
      [{ kind: "urdf", items: [{ fullName: "a/arm", path: "arm.urdf" }] }],
    );
    expect(scoutNotes(find, "2026-11-08")).toBe(
      "Found by the scout on 2026-11-08 (topic:robot, urdf). Files: arm.urdf.",
    );
  });
});

describe("searchGitHub", () => {
  it("runs every search, spaced, on the fixture", async () => {
    const waits: number[] = [];
    const report = await searchGitHub(fixtureSearch(), NOW, async (ms) => {
      waits.push(ms);
    });
    expect(report.failed).toEqual([]);
    expect(report.finds.map((f) => f.fullName)).toEqual([
      "scout-org/with-yaml",
      "scout-org/new-arm",
      "scout-org/in-queue",
      "scout-org/turned-down",
      "scout-org/topic-only",
      "scout-org/known-robot",
    ]);
    // A wait before every search but the first.
    expect(waits).toHaveLength(ROBOT_TOPICS.length - 1 + CODE_QUERIES.length);
  });

  it("goes on after a search GitHub refuses, and says which", async () => {
    const search: GitHubSearch = {
      async repositories(q) {
        if (q.startsWith("topic:robot "))
          throw new GitHubError("rate_limited", "limit");
        return [];
      },
      async code() {
        return [];
      },
    };
    const report = await searchGitHub(search, NOW, async () => {});
    expect(report.failed).toEqual([repositoryQueries(NOW)[0]]);
  });
});

describe("what /bot promises", () => {
  it("keeps GitHub's searches inside its published limits (30 a minute, 10 for code)", () => {
    expect(60_000 / SEARCH_SPACING_MS).toBeLessThanOrEqual(30);
    expect(60_000 / CODE_SEARCH_SPACING_MS).toBeLessThanOrEqual(10);
  });
});

describe("arXiv stays off (its robots.txt, 2026-11-08)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("runs only with SCOUT_ARXIV=on, and /bot names it only then", () => {
    vi.stubEnv("SCOUT_ARXIV", "");
    expect(scoutArxivOn()).toBe(false);
    vi.stubEnv("SCOUT_ARXIV", "on");
    expect(scoutArxivOn()).toBe(true);
    // The page's own text, without its code comments.
    const page = readFileSync(
      path.join(process.cwd(), "src/app/bot/page.tsx"),
      "utf8",
    )
      .split("\n")
      .filter((l) => !l.trim().startsWith("//"))
      .join("\n");
    expect(page).not.toMatch(/arxiv/i);
  });
});
