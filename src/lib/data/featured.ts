import "server-only";
import { db } from "@/lib/db";
import { freshCache } from "@/lib/data/fresh-cache";
import { weekIndex } from "@/lib/robots/featured";
import { type FeaturedCard, featuredCard } from "@/lib/robots/featured-store";
import { testMode } from "@/lib/test-mode";

// This week's featured robot, kept between requests (the owner's capacity
// fix, 2026-10-28: its rules read the robots' whole file lists on every
// home page view). Read again when a pick or its robot changes, when the
// week changes, and at least every minute; the admin's actions clear it at
// once. Not in test mode: browser tests change rows with SQL.

const kept = freshCache<FeaturedCard | null>({
  version: async () => {
    const rows = await db.featuredRobot.findMany({
      orderBy: { position: "asc" },
      select: {
        id: true,
        position: true,
        updatedAt: true,
        robot: { select: { updatedAt: true, status: true } },
      },
    });
    return [
      weekIndex(new Date()),
      ...rows.map(
        (r) =>
          `${r.id}:${r.position}:${r.updatedAt.toISOString()}:${r.robot.updatedAt.toISOString()}:${r.robot.status}`,
      ),
    ].join("|");
  },
  load: () => featuredCard(db, new Date()),
  maxAgeMs: 60_000,
});

export function getFeaturedCard(): Promise<FeaturedCard | null> {
  return testMode() ? featuredCard(db, new Date()) : kept.get();
}

/** After an admin's change: the next home page reads the picks again. */
export function forgetFeaturedCard(): void {
  kept.clear();
}
