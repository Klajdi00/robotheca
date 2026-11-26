import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { type AddCheck, canAddRobot, type RepoRobot, repoKey } from "./folder";
import { publicRobots } from "./visibility";

// Where a robot's folder is kept (track A, robotheca.yaml 1.1; RobotFolder,
// a table of track A's own): one row for a robot that lives in a folder of
// its repository, none for a robot that is the whole repository. One
// folder of one repository is one robot.

type Db = PrismaClient | Prisma.TransactionClient;

/** A robot's folder, or null when it is the whole repository. */
export async function folderOf(
  db: Pick<Db, "robotFolder">,
  robotId: string,
): Promise<string | null> {
  const row = await db.robotFolder.findUnique({
    where: { robotId },
    select: { path: true },
  });
  return row?.path ?? null;
}

/**
 * Every robot of a repository, with its folder: the robots whose address
 * is this repository's (whatever its capitals), published or not, so a
 * draft holds its folder too.
 */
export async function robotsInRepo(
  db: Db,
  repository: string,
): Promise<Array<RepoRobot & { id: string }>> {
  const robots = await db.robot.findMany({
    where: {
      sourceRepo: { equals: repoKey(repository), mode: "insensitive" },
    },
    select: { id: true, slug: true, name: true },
    orderBy: { createdAt: "asc" },
  });
  if (robots.length === 0) return [];
  const folders = await db.robotFolder.findMany({
    where: { robotId: { in: robots.map((r) => r.id) } },
    select: { robotId: true, path: true },
  });
  const pathOf = new Map(folders.map((f) => [f.robotId, f.path]));
  return robots.map((r) => ({ ...r, folder: pathOf.get(r.id) ?? null }));
}

/** Whether a new robot may be added from this repository, in this folder. */
export async function checkAddRobot(
  db: Db,
  repository: string,
  folder: string | null,
): Promise<AddCheck> {
  return canAddRobot(await robotsInRepo(db, repository), folder);
}

/**
 * Writes a robot's folder (or takes it away, with null). Refused by the
 * database when another robot of the repository has that folder.
 */
export async function setFolder(
  db: Db,
  robot: { id: string; sourceRepo: string },
  folder: string | null,
): Promise<void> {
  if (folder === null) {
    await db.robotFolder.deleteMany({ where: { robotId: robot.id } });
    return;
  }
  const repo = repoKey(robot.sourceRepo);
  await db.robotFolder.upsert({
    where: { robotId: robot.id },
    create: { robotId: robot.id, repo, path: folder },
    update: { repo, path: folder },
  });
}

/** The other robots of a robot's repository, for "Also in this repository". */
export async function siblingsOf(
  db: Db,
  robot: { id: string; sourceRepo: string },
): Promise<Array<RepoRobot & { id: string }>> {
  return (await robotsInRepo(db, robot.sourceRepo)).filter(
    (r) => r.id !== robot.id,
  );
}

/** The folder an import was started for, or null. */
export async function importFolder(
  db: Db,
  importJobId: string,
): Promise<string | null> {
  const row = await db.importJobFolder.findUnique({
    where: { importJobId },
    select: { path: true },
  });
  return row?.path ?? null;
}

export async function setImportFolder(
  db: Db,
  importJobId: string,
  folder: string | null,
): Promise<void> {
  if (folder === null) {
    await db.importJobFolder.deleteMany({ where: { importJobId } });
    return;
  }
  await db.importJobFolder.upsert({
    where: { importJobId },
    create: { importJobId, path: folder },
    update: { path: folder },
  });
}

/** The folders of several robots at once: robot id to folder. */
export async function foldersOf(
  db: Pick<Db, "robotFolder">,
  robotIds: string[],
): Promise<Map<string, string>> {
  if (robotIds.length === 0) return new Map();
  const rows = await db.robotFolder.findMany({
    where: { robotId: { in: robotIds } },
    select: { robotId: true, path: true },
  });
  return new Map(rows.map((r) => [r.robotId, r.path]));
}

/** Each robot with its folder (null: the whole repository), for listKey. */
export async function withFolders<T extends { id: string }>(
  db: Pick<Db, "robotFolder">,
  robots: T[],
): Promise<Array<T & { folder: string | null }>> {
  const folders = await foldersOf(
    db,
    robots.map((r) => r.id),
  );
  return robots.map((r) => ({ ...r, folder: folders.get(r.id) ?? null }));
}

export interface RepoSibling {
  slug: string;
  name: string;
  category: string;
  /** Its folder, or null when it is the whole repository. */
  folder: string | null;
}

/**
 * The other robots of a robot's repository that everyone can see, for the
 * page's "Also in this repository": published ones only, by name. None for
 * a robot alone in its repository, as every robot before 1.1.
 */
export async function publicSiblingsOf(
  db: Pick<Db, "robot" | "robotFolder">,
  robot: { id: string; sourceRepo: string },
): Promise<RepoSibling[]> {
  const rows = await db.robot.findMany({
    where: publicRobots({
      id: { not: robot.id },
      sourceRepo: { equals: repoKey(robot.sourceRepo), mode: "insensitive" },
    }),
    select: { id: true, slug: true, name: true, category: true },
    orderBy: { name: "asc" },
  });
  return (await withFolders(db, rows)).map(
    ({ id: _id, ...sibling }) => sibling,
  );
}
