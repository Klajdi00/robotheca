import { describe, expect, it } from "vitest";
import {
  blockId,
  DOWNLOADED_SCRIPT_NOTE,
  findInSource,
  parseSourceUrl,
  readUseIt,
  shownUseIt,
  sourceHref,
} from "@/lib/software/use-it";

// "Use it" (layouts step 4): a command is shown only when it is word for
// word in the creator's file at a pinned commit.

const COMMIT = "410c095eacc0011d998a73383eb94abed2715af0";
const DOC = [
  "## From source",
  "",
  "```bash",
  "git clone https://github.com/huggingface/lerobot.git",
  "cd lerobot",
  "```",
  "",
  "1. Install it:",
  "",
  "   ```bash",
  '   pip install -e ".[core_scripts]"  # For robot workflows',
  "   ```",
].join("\n");

describe("Use it", () => {
  it("reads a file's address at a full commit, never a branch", () => {
    expect(
      parseSourceUrl(
        `https://github.com/huggingface/lerobot/blob/${COMMIT}/docs/source/installation.mdx#L132-L133`,
      ),
    ).toEqual({
      repo: "huggingface/lerobot",
      commit: COMMIT,
      path: "docs/source/installation.mdx",
    });
    expect(
      parseSourceUrl(
        "https://github.com/huggingface/lerobot/blob/main/docs/source/installation.mdx",
      ),
    ).toBeNull();
    expect(
      parseSourceUrl(
        `https://github.com/huggingface/lerobot/tree/${COMMIT}/docs`,
      ),
    ).toBeNull();
    expect(
      parseSourceUrl(`https://gitlab.com/a/b/blob/${COMMIT}/README.md`),
    ).toBeNull();
    expect(
      parseSourceUrl(`https://github.com/a/b/blob/${COMMIT}/../secret`),
    ).toBeNull();
  });

  it("finds the code word for word, with its lines", () => {
    expect(
      findInSource(
        "git clone https://github.com/huggingface/lerobot.git\ncd lerobot",
        DOC,
      ),
    ).toEqual([4, 5]);
    // Indented in a list in the docs, shown without the list's indent.
    expect(
      findInSource(
        'pip install -e ".[core_scripts]"  # For robot workflows',
        DOC,
      ),
    ).toEqual([11, 11]);
    // Spaces at line ends and blank lines around it do not count.
    expect(findInSource("\ncd lerobot   \n\n", DOC)).toEqual([5, 5]);
    expect(findInSource("cd lerobot\r\n", DOC)).toEqual([5, 5]);
  });

  it("refuses anything changed: a word, an extra, a composed command", () => {
    expect(findInSource("cd LeRobot", DOC)).toBeNull();
    expect(findInSource('pip install -e ".[core_scripts]"', DOC)).toBeNull();
    // The lesson of 2026-11-06: "pip install 'lerobot[remote]'" was
    // written, not copied.
    expect(findInSource("pip install 'lerobot[remote]'", DOC)).toBeNull();
    // Two lines that are in the file, but not next to each other.
    expect(findInSource("cd lerobot\n1. Install it:", DOC)).toBeNull();
    expect(findInSource("   \n  ", DOC)).toBeNull();
  });

  it("takes a one-line command from the creator's inline code, whole", () => {
    // Gymnasium's README, line 31 at c08564b.
    const readme =
      "## Installation\n\nTo install the base Gymnasium library, use `pip install gymnasium`\n";
    expect(findInSource("pip install gymnasium", readme)).toEqual([3, 3]);
    // Part of the inline code, or more than it, is not the creator's.
    expect(findInSource("pip install", readme)).toBeNull();
    expect(findInSource("pip install gymnasium[all]", readme)).toBeNull();
    expect(
      findInSource("install the base Gymnasium library", readme),
    ).toBeNull();
  });

  it("links the block to its lines at the commit", () => {
    expect(
      sourceHref({
        repo: "huggingface/lerobot",
        path: "docs/source/installation.mdx",
        commit: COMMIT,
        lines: [132, 133],
      }),
    ).toBe(
      `https://github.com/huggingface/lerobot/blob/${COMMIT}/docs/source/installation.mdx#L132-L133`,
    );
    expect(
      sourceHref({
        repo: "a/b",
        path: "README.md",
        commit: COMMIT,
        lines: [7, 7],
      }),
    ).toBe(`https://github.com/a/b/blob/${COMMIT}/README.md#L7`);
  });

  it("reads stored blocks, leaving out a malformed one", () => {
    const good = {
      label: "From source",
      code: "cd lerobot",
      source: { repo: "a/b", path: "x.md", commit: COMMIT, lines: [5, 5] },
      checkedBy: "review-agent",
      checkedAt: "2026-11-06T12:00:00.000Z",
    };
    expect(
      readUseIt([
        good,
        { ...good, source: { ...good.source, commit: "main" } },
        { ...good, code: "" },
        "nonsense",
      ]),
    ).toEqual([
      { ...good, id: blockId(good), status: "pending", show: "code" },
    ]);
    expect(readUseIt(null)).toEqual([]);
  });

  it("reads a block shown as a link to the creator's steps", () => {
    const [block] = readUseIt([
      {
        label: "Set Up the Environment",
        code: "curl -LsSf https://astral.sh/uv/install.sh | sh",
        source: {
          repo: "a/b",
          path: "README.md",
          commit: COMMIT,
          lines: [9, 9],
        },
        checkedBy: "review-agent",
        checkedAt: "2026-11-06T12:00:00.000Z",
        status: "approved",
        show: "link",
        linkNote: DOWNLOADED_SCRIPT_NOTE,
      },
    ]);
    expect(block).toMatchObject({
      show: "link",
      linkNote:
        "This install runs a script downloaded from the internet; read it on the creator's page first.",
    });
  });

  it("shows a block only once the owner approved it", () => {
    const block = {
      label: "From PyPI",
      code: "pip install lerobot",
      source: { repo: "a/b", path: "x.md", commit: COMMIT, lines: [3, 3] },
      checkedBy: "review-agent",
      checkedAt: "2026-11-06T12:00:00.000Z",
    };
    const approved = {
      ...block,
      label: "Quick Start",
      status: "approved",
      approvedBy: "owner",
      approvedAt: "2026-11-07T09:00:00.000Z",
    };
    const blocks = readUseIt([
      block,
      { ...block, label: "Odd", status: "shown" },
      approved,
    ]);
    expect(blocks.map((b) => b.status)).toEqual([
      "pending",
      "pending",
      "approved",
    ]);
    expect(shownUseIt(blocks).map((b) => b.label)).toEqual(["Quick Start"]);
    // The id comes from the content: the same block, the same id.
    expect(blockId(block)).toBe(blockId({ ...block }));
    expect(blockId(block)).not.toBe(
      blockId({ ...block, code: "pip install x" }),
    );
  });
});
