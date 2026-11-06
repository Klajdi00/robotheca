import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { createPrismaClient } from "@/lib/prisma-client";
import { addUseItBlock, removeUseItBlock } from "@/lib/software/use-it-save";
import { readUseIt } from "@/lib/software/use-it";
import { TEST_DATABASE_URL } from "./setup";

// Saving "Use it" blocks (layouts step 4): only code that is word for word
// in the creator's file at a pinned commit. The file is the fixture
// tests/fixtures/github/docs-org/robot-lib/docs/source/installation.mdx.

const db = createPrismaClient(TEST_DATABASE_URL);
const reader = fixtureReader();
const SLUG = "use-it-robot-lib";
const COMMIT = "7".repeat(40);
const DOC = `https://github.com/docs-org/robot-lib/blob/${COMMIT}/docs/source/installation.mdx`;
const NOW = new Date("2026-11-06T12:00:00Z");
let id = "";

const clean = () => db.software.deleteMany({ where: { slug: SLUG } });
beforeAll(async () => {
  await clean();
  id = (
    await db.software.create({
      data: {
        slug: SLUG,
        name: "Robot lib",
        category: "MIDDLEWARE",
        type: "LIBRARY",
        sourceUrl: "https://github.com/docs-org/robot-lib",
        platform: "GITHUB",
      },
    })
  ).id;
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

const add = (label: string, code: string, sourceUrl = DOC) =>
  addUseItBlock(db, reader, {
    softwareId: id,
    label,
    code,
    sourceUrl,
    by: "review-agent",
    now: NOW,
  });

describe("Use it blocks", () => {
  it("saves the creator's code with its file, commit and lines", async () => {
    const saved = await add(
      "From source",
      "git clone https://github.com/docs-org/robot-lib.git\ncd robot-lib",
    );
    expect(saved).toEqual({
      ok: true,
      block: {
        label: "From source",
        code: "git clone https://github.com/docs-org/robot-lib.git\ncd robot-lib",
        source: {
          repo: "docs-org/robot-lib",
          path: "docs/source/installation.mdx",
          commit: COMMIT,
          lines: [8, 9],
        },
        checkedBy: "review-agent",
        checkedAt: NOW.toISOString(),
      },
    });
    // Indented under a list item in the docs.
    expect((await add("From PyPI", "pip install robot-lib")).ok).toBe(true);
    const stored = readUseIt(
      (await db.software.findUniqueOrThrow({ where: { id } })).useIt,
    );
    expect(stored.map((b) => [b.label, b.source.lines])).toEqual([
      ["From source", [8, 9]],
      ["From PyPI", [27, 27]],
    ]);
  });

  it("refuses code that is not in the file, a branch, or a missing file", async () => {
    const composed = await add("Remote", "pip install 'robot-lib[remote]'");
    expect(composed.ok).toBe(false);
    if (!composed.ok) expect(composed.reason).toMatch(/not word for word/);
    const branch = await add(
      "From PyPI",
      "pip install robot-lib",
      "https://github.com/docs-org/robot-lib/blob/main/docs/source/installation.mdx",
    );
    expect(branch.ok).toBe(false);
    const missing = await add(
      "From PyPI",
      "pip install robot-lib",
      `https://github.com/docs-org/robot-lib/blob/${COMMIT}/docs/nothing.md`,
    );
    expect(missing.ok).toBe(false);
    if (!missing.ok)
      expect(missing.reason).toMatch(/is not in docs-org\/robot-lib/);
    expect((await add("", "pip install robot-lib")).ok).toBe(false);
    // Nothing was added by the refusals.
    expect(
      readUseIt((await db.software.findUniqueOrThrow({ where: { id } })).useIt),
    ).toHaveLength(2);
  });

  it("removes a block by its place", async () => {
    expect(await removeUseItBlock(db, id, 0)).toBe(true);
    expect(await removeUseItBlock(db, id, 5)).toBe(false);
    expect(
      readUseIt(
        (await db.software.findUniqueOrThrow({ where: { id } })).useIt,
      ).map((b) => b.label),
    ).toEqual(["From PyPI"]);
  });
});
