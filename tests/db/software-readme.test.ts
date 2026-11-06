import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { repoTree } from "@/lib/robots/executables";
import { checkSoftware } from "@/lib/software/check";
import { readStoredReadme } from "@/lib/software/readme";
import type { SoftwareSource } from "@/lib/software/source";
import { TEST_DATABASE_URL } from "./setup";

// The creator's README on the page (layouts step 5; the owner's decision of
// 2026-11-04): the weekly check keeps it only while the code's licence
// allows copying and commercial use, and drops it when that changes.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "readme-test-tool";
const NOW = new Date("2026-11-06T12:00:00Z");
const README = "# Tool\n\nInstall it with `pip install tool`.\n";

/** An in-memory GitHub: one repository, counting the file reads. */
function fakeSource(repo: { sha: string; files: Record<string, string> }) {
  const reads: string[] = [];
  const source: SoftwareSource = {
    async repo() {
      return {
        archived: false,
        defaultBranch: "main",
        stars: 1,
        homepage: null,
      };
    },
    async head() {
      return { sha: repo.sha, date: "2026-11-01T10:00:00Z" };
    },
    async latestRelease() {
      return null;
    },
    async tree() {
      return repoTree(
        Object.entries(repo.files).map(([path, text]) => ({
          path,
          size: text.length,
          mode: "100644",
        })),
      );
    },
    async file(_owner, _name, _sha, path) {
      reads.push(path);
      return new TextEncoder().encode(repo.files[path]);
    },
  };
  return { source, reads };
}

let id = "";
const clean = () => db.software.deleteMany({ where: { slug: SLUG } });
beforeAll(async () => {
  await clean();
  id = (
    await db.software.create({
      data: {
        slug: SLUG,
        name: "README test tool",
        category: "PERCEPTION",
        type: "LIBRARY",
        sourceUrl: "https://github.com/example/readme-test-tool",
        platform: "GITHUB",
      },
    })
  ).id;
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

const stored = async () =>
  readStoredReadme(
    (await db.software.findUniqueOrThrow({ where: { id } })).readme,
  );

describe("the creator's README", () => {
  it("is kept under a licence that allows copying, with its commit", async () => {
    const { source } = fakeSource({
      sha: "a".repeat(40),
      files: { LICENSE: "SPDX-License-Identifier: MIT\n", "README.md": README },
    });
    expect(await checkSoftware(db, source, id, NOW)).toBe("checked");
    expect(await stored()).toEqual({
      path: "README.md",
      commit: "a".repeat(40),
      text: README,
      readAt: NOW.toISOString(),
    });
    // The same commit again: nothing more is read.
    const again = fakeSource({
      sha: "a".repeat(40),
      files: { LICENSE: "SPDX-License-Identifier: MIT\n", "README.md": README },
    });
    expect(await checkSoftware(db, again.source, id, NOW)).toBe("unchanged");
    expect(again.reads).toEqual([]);
  });

  it("is dropped when the licence becomes non-commercial", async () => {
    const { source } = fakeSource({
      sha: "b".repeat(40),
      files: {
        LICENSE: "SPDX-License-Identifier: CC-BY-NC-4.0\n",
        "README.md": README,
      },
    });
    expect(await checkSoftware(db, source, id, NOW)).toBe("checked");
    expect(await stored()).toBeNull();
  });

  it("is never kept without a licence file", async () => {
    const { source } = fakeSource({
      sha: "c".repeat(40),
      files: { "README.md": README },
    });
    await checkSoftware(db, source, id, NOW);
    expect(await stored()).toBeNull();
  });
});
