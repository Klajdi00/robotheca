import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseRobotYaml } from "@/lib/robot-yaml";
import { root } from "./helpers";

// The adoption drafts (docs/adoption/, track A item 5): each file a
// creator would receive stays valid robotheca.yaml 1.0 as the spec and
// the parser change, unless its draft says it is not complete yet.

const dir = path.join(root, "docs/adoption");
const drafts = readdirSync(dir).filter(
  (f) => f.endsWith(".md") && f !== "README.md",
);

/** The draft's proposed file: its only ```yaml block. */
function fileOf(markdown: string): string {
  const blocks = [...markdown.matchAll(/```yaml\n([\s\S]*?)```/g)];
  expect(blocks).toHaveLength(1);
  return blocks[0][1];
}

describe("the adoption drafts", () => {
  // 20 from track A (2026-11-08) and Upkie (the owner, 2026-11-11).
  it("are 21, each listed in the README", () => {
    expect(drafts).toHaveLength(21);
    const readme = readFileSync(path.join(dir, "README.md"), "utf8");
    for (const f of drafts) expect(readme).toContain(`](${f})`);
  });

  it.each(drafts)("%s: its file is valid 1.0, or says what is missing", (f) => {
    const markdown = readFileSync(path.join(dir, f), "utf8");
    const text = fileOf(markdown);
    const result = parseRobotYaml(text);
    if (markdown.includes("Not valid yet:")) {
      expect(result.ok).toBe(false);
      if (!result.ok) {
        // Only the fields the draft names as missing are refused.
        for (const e of result.errors) {
          expect(markdown).toMatch(new RegExp(`hold ${e.path}\\b`));
        }
      }
      return;
    }
    expect(result.ok ? [] : result.errors).toEqual([]);
    if (!result.ok) return;
    expect(result.robot.format_version).toBe("1.0");
    // The creator's own repository: no pinned commit.
    expect(result.robot.source.ref).toBeUndefined();
  });

  // The owner's sending rules (2026-11-08, docs/adoption/README.md).
  const ISSUE_FIRST = [
    "asimov-1.md",
    "jetracer.md",
    "jpl-open-source-rover.md",
    "rebot-devarm.md",
    "yubi.md",
  ];
  const WAITING = ["asimov-1.md", "rebot-devarm.md"];

  it.each(drafts)(
    "%s: companies get an issue first, others the pull request",
    (f) => {
      const markdown = readFileSync(path.join(dir, f), "utf8");
      if (ISSUE_FIRST.includes(f)) {
        expect(markdown).toContain(
          "**First step: an issue, not a pull request**",
        );
        expect(markdown).toContain("## The issue (first)");
        expect(markdown).toContain(
          "## The pull request (only after they say yes in the issue)",
        );
      } else {
        expect(markdown).toContain(
          "**First step: the pull request as drafted**",
        );
        expect(markdown).not.toContain("## The issue (first)");
      }
      expect(markdown.includes("**Wait:**")).toBe(WAITING.includes(f));
    },
  );

  it("SO-101 is shown to the owner before the first send", () => {
    expect(readFileSync(path.join(dir, "so-101.md"), "utf8")).toContain(
      "**Shown to the owner before the first send of all**",
    );
  });

  it.each(drafts)("%s: nothing is sent: the draft says so", (f) => {
    expect(readFileSync(path.join(dir, f), "utf8")).toContain(
      "**Status: draft. Nothing is opened or sent.**",
    );
  });
});
