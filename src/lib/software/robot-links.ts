import type { PrismaClient } from "@/generated/prisma/client";
import type { GitHubReader } from "@/lib/github/types";
import {
  aliasIndex,
  type FoundLink,
  isDependencyFile,
  matchLinks,
} from "./found-links";

// Finds the catalogue entries a published robot uses in its dependency
// files at its pinned commit (src/lib/software/found-links.ts) and adds
// the links Robotheca found. It only adds: a link already there, stated by
// the creator or set by an editor, is never changed, and nothing is
// removed. Files are read through the GitHub reader, as text, never run.

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+)\/([^/]+)$/;
/** At most this many dependency files per robot, each at most this big. */
const MAX_FILES = 60;
const MAX_BYTES = 256 * 1024;

const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
const depth = (path: string) => path.split("/").length;

/** Every catalogue entry's aliases, normalized (once per run). */
export async function catalogueAliases(db: PrismaClient) {
  const entries = await db.software.findMany({
    select: { id: true, aliases: true, sourceUrl: true },
  });
  return {
    index: aliasIndex(entries),
    sourceUrls: new Map(entries.map((e) => [e.id, e.sourceUrl.toLowerCase()])),
  };
}

export type RobotLinksOutcome =
  | { outcome: "not_github" | "no_files" }
  | { outcome: "read"; files: number; found: FoundLink[]; added: FoundLink[] };

export async function findRobotLinks(
  db: PrismaClient,
  reader: GitHubReader,
  robotId: string,
  catalogue: Awaited<ReturnType<typeof catalogueAliases>>,
  { dryRun = false } = {},
): Promise<RobotLinksOutcome> {
  const robot = await db.robot.findUnique({
    where: { id: robotId },
    select: { sourceRepo: true, sourceRef: true, repoTree: true },
  });
  const match = robot && GITHUB_REPO.exec(robot.sourceRepo);
  if (!robot || !match) return { outcome: "not_github" };
  const tree = (robot.repoTree as Array<[string, number]> | null) ?? [];
  const paths = tree
    .filter(([path, size]) => isDependencyFile(path) && size <= MAX_BYTES)
    .map(([path]) => path)
    .sort((a, b) => depth(a) - depth(b) || a.localeCompare(b))
    .slice(0, MAX_FILES);
  if (paths.length === 0) return { outcome: "no_files" };

  const files: Array<{ path: string; text: string }> = [];
  for (const path of paths) {
    try {
      const bytes = await reader.file(
        match[1],
        match[2],
        robot.sourceRef,
        path,
        MAX_BYTES,
      );
      files.push({ path, text: decode(bytes) });
    } catch {
      // A file that cannot be read is skipped; the others still count.
    }
  }
  const own = robot.sourceRepo.toLowerCase();
  // The robot's own repository listed as software is not a dependency.
  const found = matchLinks(files, catalogue.index).filter(
    (l) => catalogue.sourceUrls.get(l.softwareId) !== own,
  );
  const existing = new Set(
    (
      await db.robotSoftware.findMany({
        where: { robotId },
        select: { softwareId: true },
      })
    ).map((l) => l.softwareId),
  );
  const added = found.filter((l) => !existing.has(l.softwareId));
  if (!dryRun && added.length > 0) {
    await db.robotSoftware.createMany({
      data: added.map((l) => ({
        robotId,
        softwareId: l.softwareId,
        source: "FOUND" as const,
        relation: "USES" as const,
        evidence: { path: l.path, line: l.line, commitSha: robot.sourceRef },
      })),
      skipDuplicates: true,
    });
  }
  return { outcome: "read", files: files.length, found, added };
}
