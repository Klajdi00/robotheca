import { describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { GitHubError } from "@/lib/github/types";
import { type Evidence, readEvidence } from "@/lib/scout/evidence";
import type { Find } from "@/lib/scout/github";
import { SCOUT_EVIDENCE_READS, withEvidence } from "@/lib/scout/run";

// The scout's ranking after the lead's trial run (2026-11-08): 19 of 20
// finds turned down, filled alphabetically. A find needs hardware evidence
// (print, CAD, board, parts list), a URDF or MuJoCo scene alone is left
// out, and the best come first: robotheca.yaml, more kinds, more stars.

const find = (fullName: string, over: Partial<Find> = {}): Find => ({
  url: `https://github.com/${fullName}`,
  fullName,
  description: null,
  stars: null,
  topics: [],
  files: [],
  via: ["urdf"],
  fork: false,
  archived: false,
  ...over,
});
const ev = (over: Partial<Evidence> = {}): Evidence => ({
  stars: 0,
  description: null,
  fork: false,
  archived: false,
  files: [],
  kinds: [],
  notABuild: null,
  readFirst: false,
  licence: "MIT",
  group: "buildable",
  ...over,
});

describe("readEvidence", () => {
  it("finds a parts list and a URDF, with the repository's stars", async () => {
    const arm = await readEvidence(fixtureReader(), "scout-org/new-arm");
    expect(arm).toMatchObject({ stars: 40, kinds: ["parts"] });
    expect(arm.files.map((f) => f.kind)).toEqual(["urdf", "parts"]);
  });

  it("finds no build files in a repository with a URDF alone", async () => {
    const urdf = await readEvidence(fixtureReader(), "scout-org/urdf-only");
    expect(urdf).toMatchObject({ stars: 900, kinds: [] });
  });
});

describe("withEvidence", () => {
  it("leaves out a URDF alone, keeps a robotheca.yaml, and ranks by kinds then stars, not by name", async () => {
    const evidence: Record<string, Evidence> = {
      "a/aaa-urdf-only": ev({
        stars: 900,
        files: [{ path: "x.urdf", kind: "urdf" }],
      }),
      "a/bbb-printed": ev({ stars: 5, kinds: ["print"] }),
      "a/ccc-printed-popular": ev({ stars: 300, kinds: ["print"] }),
      "a/ddd-full": ev({ stars: 1, kinds: ["print", "cad", "parts"] }),
      "a/zzz-yaml": ev({ stars: 0 }),
      "a/fork": ev({ fork: true, kinds: ["print"] }),
    };
    const { kept, leftOut, stopped } = await withEvidence(
      [
        find("a/aaa-urdf-only"),
        find("a/bbb-printed"),
        find("a/ccc-printed-popular"),
        find("a/ddd-full"),
        find("a/zzz-yaml", {
          files: [{ path: "robotheca.yaml", kind: "robotheca_yaml" }],
        }),
        find("a/fork"),
        find("a/missing"),
      ],
      async (name) => {
        const found = evidence[name];
        if (!found) throw new GitHubError("not_found", "gone");
        return found;
      },
    );
    expect(kept.map((f) => f.fullName)).toEqual([
      "a/zzz-yaml",
      "a/ddd-full",
      "a/ccc-printed-popular",
      "a/bbb-printed",
    ]);
    expect(kept[2].stars).toBe(300);
    expect(leftOut).toEqual({ noHardware: 2, notBuilds: 0, unread: 1 });
    expect(stopped).toBe(null);
  });

  it("stops reading at GitHub's limit, and reads at most 60 finds", async () => {
    let reads = 0;
    const many = Array.from({ length: SCOUT_EVIDENCE_READS + 10 }, (_, i) =>
      find(`a/r${i}`),
    );
    const all = await withEvidence(many, async () => {
      reads++;
      return ev({ kinds: ["print"] });
    });
    expect(reads).toBe(SCOUT_EVIDENCE_READS);
    expect(all.kept).toHaveLength(SCOUT_EVIDENCE_READS);

    const limited = await withEvidence(many, async (name) => {
      if (name === "a/r2") throw new GitHubError("rate_limited", "limit");
      return ev({ kinds: ["print"] });
    });
    expect(limited.kept).toHaveLength(2);
    expect(limited.stopped).toBe("files: GitHub's limit reached");
  });
});
