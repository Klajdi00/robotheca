import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { GitHubError } from "@/lib/github/types";
import { createPrismaClient } from "@/lib/prisma-client";
import { repoTree } from "@/lib/robots/executables";
import { checkSoftware, dueSoftwareIds } from "@/lib/software/check";
import type { SoftwareSource } from "@/lib/software/source";
import { TEST_DATABASE_URL } from "./setup";

// Phase 10, steps 2 and 3: the weekly check reads a repository's facts and,
// when its newest commit changed, the code license from its files; a failed
// check keeps the last good facts; an editor's settled license is kept.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "check-test-tool";
const NOW = new Date("2026-10-16T12:00:00Z");

interface FakeRepo {
  sha: string;
  files: Record<string, string>;
  archived?: boolean;
  fail?: boolean;
}

/** An in-memory GitHub: one repository, counting the file reads. */
function fakeSource(repo: FakeRepo) {
  const reads: string[] = [];
  const source: SoftwareSource = {
    async repo() {
      if (repo.fail) throw new GitHubError("rate_limited", "GitHub refused");
      return {
        archived: repo.archived ?? false,
        defaultBranch: "main",
        stars: 1234,
        homepage: null,
      };
    },
    async head() {
      return { sha: repo.sha, date: "2026-09-30T10:00:00Z" };
    },
    async latestRelease() {
      return { name: "v2.1.0", date: "2026-09-01T00:00:00Z" };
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
        name: "Check test tool",
        category: "PERCEPTION",
        type: "LIBRARY",
        sourceUrl: "https://github.com/example/check-test-tool",
        platform: "GITHUB",
      },
    })
  ).id;
});
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

const row = () => db.software.findUniqueOrThrow({ where: { id } });

describe("checking a catalogue entry", () => {
  it("reads the facts and the code license from the files, not GitHub's badge", async () => {
    const { source, reads } = fakeSource({
      sha: "a".repeat(40),
      files: {
        LICENSE: "SPDX-License-Identifier: Apache-2.0\n",
        "README.md": "# Tool\n\n## License\n\nApache-2.0, see LICENSE.\n",
        "docs/LICENSE": "SPDX-License-Identifier: CC-BY-4.0\n",
      },
    });
    expect(await checkSoftware(db, source, id, NOW)).toBe("checked");
    // The root license file and the README; a folder's license is not the code's.
    expect(reads).toEqual(["LICENSE", "README.md"]);
    expect(await row()).toMatchObject({
      codeLicense: "Apache-2.0",
      commercialUse: "YES",
      sourceRef: "a".repeat(40),
      stars: 1234,
      starsAt: NOW,
      lastCommitAt: new Date("2026-09-30T10:00:00Z"),
      latestRelease: { name: "v2.1.0", date: "2026-09-01T00:00:00Z" },
      archived: false,
      checkedAt: NOW,
      checkError: null,
      licenseSources: {
        commit: "a".repeat(40),
        files: [{ path: "LICENSE", id: "Apache-2.0" }],
        problem: null,
        readme: { path: "README.md", named: ["Apache-2.0"] },
        conflict: null,
      },
    });
  });

  it("an unchanged commit costs no file read", async () => {
    const { source, reads } = fakeSource({
      sha: "a".repeat(40),
      files: { LICENSE: "SPDX-License-Identifier: Apache-2.0\n" },
    });
    expect(await checkSoftware(db, source, id, NOW)).toBe("unchanged");
    expect(reads).toEqual([]);
  });

  it("a failed check keeps the last good facts and records the error", async () => {
    const { source } = fakeSource({
      sha: "b".repeat(40),
      files: {},
      fail: true,
    });
    expect(await checkSoftware(db, source, id, NOW)).toBe("failed");
    expect(await row()).toMatchObject({
      codeLicense: "Apache-2.0",
      sourceRef: "a".repeat(40),
      checkError: "rate_limited: GitHub refused",
    });
  });

  it("several licenses are left for an editor, whose choice is kept", async () => {
    await db.software.update({
      where: { id },
      data: { codeLicense: "MIT OR Apache-2.0" },
    });
    const { source } = fakeSource({
      sha: "c".repeat(40),
      files: {
        "LICENSE-MIT": "SPDX-License-Identifier: MIT\n",
        "LICENSE-APACHE": "SPDX-License-Identifier: Apache-2.0\n",
      },
    });
    expect(await checkSoftware(db, source, id, NOW)).toBe("checked");
    expect(await row()).toMatchObject({
      codeLicense: "MIT OR Apache-2.0",
      commercialUse: "YES",
      checkError: null,
      licenseSources: { problem: "several_licenses" },
    });
  });

  it("flags a README that names another license than the files", async () => {
    const { source } = fakeSource({
      sha: "d".repeat(40),
      files: {
        LICENSE: "SPDX-License-Identifier: GPL-3.0-only\n",
        "README.md": "# Tool\n\nReleased under the MIT license.\n",
      },
    });
    expect(await checkSoftware(db, source, id, NOW)).toBe("checked");
    expect(await row()).toMatchObject({
      codeLicense: "GPL-3.0-only",
      licenseSources: { conflict: ["MIT"] },
    });
  });

  it("queues entries never checked or checked over a week ago, once", async () => {
    await db.software.update({ where: { id }, data: { checkedAt: null } });
    expect(await dueSoftwareIds(db, NOW, 1000)).toContain(id);
    const job = await db.processingJob.create({
      data: { kind: "software.check", input: { softwareId: id } },
    });
    expect(await dueSoftwareIds(db, NOW, 1000)).not.toContain(id);
    await db.processingJob.delete({ where: { id: job.id } });
    await db.software.update({
      where: { id },
      data: { checkedAt: new Date(NOW.getTime() - 24 * 60 * 60 * 1000) },
    });
    expect(await dueSoftwareIds(db, NOW, 1000)).not.toContain(id);
  });
});
