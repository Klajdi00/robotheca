import type { PrismaClient } from "@/generated/prisma/client";
import type { FavouriteChange } from "@/lib/favourite-change";
import { publicRobots } from "@/lib/robots/visibility";
import { publicSoftware } from "@/lib/software/visibility";

// Favourites (docs/ACCOUNTS_PLAN.md a, the owner's yes of 2026-10-30): the
// robots, software and AI models a signed-in person marked with the heart.
// Private: read and changed only for the person signed in, and never
// counted in public. What a heart sends is read in favourite-change.ts.

/** Per person: plenty for a list of favourites, and a bound on what one account stores. */
export const MAX_FAVOURITES = 1_000;

/** The slugs a person saved, newest first (the hearts fill from these). */
export interface FavouriteSlugs {
  robots: string[];
  software: string[];
}

export async function favouriteSlugs(
  db: PrismaClient,
  userId: string,
): Promise<FavouriteSlugs> {
  const rows = await db.favourite.findMany({
    where: { userId },
    select: {
      robot: { select: { slug: true } },
      software: { select: { slug: true } },
    },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
  });
  return {
    robots: rows.flatMap((r) => (r.robot ? [r.robot.slug] : [])),
    software: rows.flatMap((r) => (r.software ? [r.software.slug] : [])),
  };
}

export type SetFavouriteResult = "ok" | "not_found" | "full";

/**
 * Adds (on) or removes a favourite. Only a page anyone can see can be
 * added; removing works whatever happened to the page since. Adding twice
 * (a double tap, two tabs) keeps one row.
 */
export async function setFavourite(
  db: PrismaClient,
  userId: string,
  { kind, slug, on }: FavouriteChange,
  max = MAX_FAVOURITES,
): Promise<SetFavouriteResult> {
  const target =
    kind === "robot"
      ? await db.robot.findFirst({
          where: on ? publicRobots({ slug }) : { slug },
          select: { id: true },
        })
      : await db.software.findFirst({
          where: on ? publicSoftware({ slug }) : { slug },
          select: { id: true },
        });
  if (!target) return "not_found";
  const key =
    kind === "robot" ? { robotId: target.id } : { softwareId: target.id };
  if (!on) {
    await db.favourite.deleteMany({ where: { userId, ...key } });
    return "ok";
  }
  const [count, existing] = await Promise.all([
    db.favourite.count({ where: { userId } }),
    db.favourite.findFirst({ where: { userId, ...key }, select: { id: true } }),
  ]);
  if (existing) return "ok";
  if (count >= max) return "full";
  await db.favourite.createMany({
    data: [{ userId, ...key }],
    skipDuplicates: true,
  });
  return "ok";
}
