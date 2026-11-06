import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fixtureReader } from "@/lib/github/fixtures";
import { createPrismaClient } from "@/lib/prisma-client";
import {
  addUseItBlock,
  approveUseItBlock,
  pendingUseIt,
  removeUseItBlock,
} from "@/lib/software/use-it-save";
import { readUseIt, shownUseIt } from "@/lib/software/use-it";
import { TEST_DATABASE_URL } from "./setup";

// Saving "Use it" blocks (layouts step 4): only code that is word for word
// in the creator's file at a pinned commit; a batch's block waits for the
// owner's approval, 20 at a time (the owner's decision 6, 2026-11-04). The
// file is the fixture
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

const add = (
  label: string,
  code: string,
  sourceUrl = DOC,
  status: "pending" | "approved" = "pending",
) =>
  addUseItBlock(db, reader, {
    softwareId: id,
    label,
    code,
    sourceUrl,
    by: "review-agent",
    status,
    now: NOW,
  });
const stored = async () =>
  readUseIt((await db.software.findUniqueOrThrow({ where: { id } })).useIt);

describe("Use it blocks", () => {
  it("saves the creator's code with its file, commit and lines, pending", async () => {
    const saved = await add(
      "From source",
      "git clone https://github.com/docs-org/robot-lib.git\ncd robot-lib",
    );
    expect(saved).toMatchObject({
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
        status: "pending",
      },
    });
    // Indented under a list item in the docs.
    expect((await add("From PyPI", "pip install robot-lib")).ok).toBe(true);
    const blocks = await stored();
    expect(blocks.map((b) => [b.label, b.source.lines, b.status])).toEqual([
      ["From source", [8, 9], "pending"],
      ["From PyPI", [27, 27], "pending"],
    ]);
    // Nothing shows before the owner approves it.
    expect(shownUseIt(blocks)).toEqual([]);
  });

  it("refuses code that is not in the file, a branch, a missing file or a copy", async () => {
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
    if (!missing.ok) {
      expect(missing.reason).toMatch(/is not in docs-org\/robot-lib/);
    }
    expect((await add("", "pip install robot-lib")).ok).toBe(false);
    const again = await add("From PyPI", "pip install robot-lib");
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.reason).toMatch(/already on the entry/);
    expect(await stored()).toHaveLength(2);
  });

  it("lists the pending blocks for the owner, and shows a block once approved", async () => {
    const queue = await pendingUseIt(db, 20);
    const ours = queue.blocks.filter((b) => b.slug === SLUG);
    expect(ours.map((b) => b.block.label)).toEqual([
      "From source",
      "From PyPI",
    ]);
    expect(queue.total).toBeGreaterThanOrEqual(2);
    const [first] = ours;
    expect(await approveUseItBlock(db, id, first.block.id, "owner", NOW)).toBe(
      true,
    );
    // Approving twice changes nothing.
    expect(await approveUseItBlock(db, id, first.block.id, "owner")).toBe(
      false,
    );
    const blocks = await stored();
    expect(shownUseIt(blocks).map((b) => [b.label, b.approvedBy])).toEqual([
      ["From source", "owner"],
    ]);
    expect(
      (await pendingUseIt(db, 20)).blocks
        .filter((b) => b.slug === SLUG)
        .map((b) => b.block.label),
    ).toEqual(["From PyPI"]);
  });

  it("an admin's own block is approved at once", async () => {
    const own = await add(
      "Install it in editable mode",
      'pip install -e ".[core_scripts]"  # For robot workflows',
      DOC,
      "approved",
    );
    expect(own).toMatchObject({
      ok: true,
      block: { status: "approved", approvedBy: "review-agent" },
    });
  });

  it("a block left for the owner keeps its reason", async () => {
    const left = await addUseItBlock(db, reader, {
      softwareId: id,
      label: "Then install it",
      code: "Then install it in editable mode:",
      sourceUrl: DOC,
      by: "review-agent",
      status: "pending",
      note: "Pipes a download into a shell.",
      now: NOW,
    });
    expect(left).toMatchObject({
      ok: true,
      block: { status: "pending", note: "Pipes a download into a shell." },
    });
    const stored2 = (await stored()).find(
      (b) => b.label === "Then install it",
    )!;
    expect(stored2.note).toBe("Pipes a download into a shell.");
    expect(await removeUseItBlock(db, id, stored2.id)).toBe(true);
  });

  it("rejecting removes a block by its id", async () => {
    const pyPi = (await stored()).find((b) => b.label === "From PyPI")!;
    expect(await removeUseItBlock(db, id, pyPi.id)).toBe(true);
    expect(await removeUseItBlock(db, id, "nothing")).toBe(false);
    expect((await stored()).map((b) => b.label)).toEqual([
      "From source",
      "Install it in editable mode",
    ]);
  });
});
