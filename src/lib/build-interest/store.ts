import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { publicRobots } from "@/lib/robots/visibility";
import { type InterestChange, shownCount } from "./rules";

// "I'd build this" in the database (track A, B13): one row per person and
// robot (BuildInterest). What is stored: the person, the robot and when.
// Nothing else, and no list of who marked a robot ever leaves this file.

export type SetInterestResult =
  { status: "ok"; count: number | null } | { status: "not_found" };

/**
 * Marks a robot (on) or takes the mark back. Only a page anyone can see
 * can be marked; taking back works whatever happened to the page since.
 * Marking twice (a double tap, two tabs) keeps one row. `count` is the
 * robot's count as it may be shown afterwards.
 */
export async function setInterest(
  db: PrismaClient,
  userId: string,
  { slug, on }: InterestChange,
): Promise<SetInterestResult> {
  const robot = await db.robot.findFirst({
    where: on ? publicRobots({ slug }) : { slug },
    select: { id: true },
  });
  if (!robot) return { status: "not_found" };
  if (on) {
    await db.buildInterest.createMany({
      data: [{ robotId: robot.id, userId }],
      skipDuplicates: true,
    });
  } else {
    await db.buildInterest.deleteMany({ where: { robotId: robot.id, userId } });
  }
  return { status: "ok", count: await shownCountFor(db, robot.id) };
}

/** How many people marked a robot, as it may be shown (null below the minimum). */
export async function shownCountFor(
  db: PrismaClient,
  robotId: string,
): Promise<number | null> {
  return shownCount(await db.buildInterest.count({ where: { robotId } }));
}

/** Whether this person marked the robot, and its count as it may be shown. */
export async function interestOn(
  db: PrismaClient,
  userId: string | null,
  slug: string,
): Promise<{ marked: boolean; count: number | null } | null> {
  const robot = await db.robot.findFirst({
    where: publicRobots({ slug }),
    select: { id: true },
  });
  if (!robot) return null;
  const [mine, count] = await Promise.all([
    userId
      ? db.buildInterest.findUnique({
          where: { robotId_userId: { robotId: robot.id, userId } },
          select: { id: true },
        })
      : null,
    shownCountFor(db, robot.id),
  ]);
  return { marked: mine !== null, count };
}

/** "Download my data": the robots a person marked, oldest first. */
export async function interestsOf(db: PrismaClient, userId: string) {
  const rows = await db.buildInterest.findMany({
    where: { userId },
    select: { robotId: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
  const robots = await db.robot.findMany({
    where: publicRobots({ id: { in: rows.map((r) => r.robotId) } }),
    select: { id: true, slug: true },
  });
  const slugOf = new Map(robots.map((r) => [r.id, r.slug]));
  return rows.map((r) => ({
    robot: slugOf.get(r.robotId) ?? null,
    at: r.createdAt,
  }));
}

/** A deleted account (src/lib/auth.ts): its marks go with it. */
export async function forgetInterestsOf(
  db: Prisma.TransactionClient | PrismaClient,
  userId: string,
): Promise<void> {
  await db.buildInterest.deleteMany({ where: { userId } });
}
