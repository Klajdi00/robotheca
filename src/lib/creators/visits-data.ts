import type { PrismaClient } from "@/generated/prisma/client";
import {
  COUNTED_DAY,
  mondayOf,
  type WeekViews,
  WEEKS_SHOWN,
  weeklyViews,
} from "./visits";

// The manage page's "Visits" (src/lib/creators/visits.ts): a robot's
// counted days and views of the last WEEKS_SHOWN weeks.

const DAY = 24 * 60 * 60 * 1000;

export async function robotWeeklyViews(
  db: PrismaClient,
  slug: string,
  today = new Date(),
): Promise<WeekViews[]> {
  const since = new Date(
    mondayOf(today).getTime() - (WEEKS_SHOWN - 1) * 7 * DAY,
  );
  const [views, counted] = await Promise.all([
    db.robotViewDay.findMany({
      where: { slug, day: { gte: since } },
      select: { day: true, views: true },
    }),
    db.robotViewDay.findMany({
      where: { slug: COUNTED_DAY, day: { gte: since } },
      select: { day: true },
    }),
  ]);
  return weeklyViews(
    views,
    counted.map((c) => c.day),
    today,
  );
}
