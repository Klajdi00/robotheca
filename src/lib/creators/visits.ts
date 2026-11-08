// A robot's page views per week, for its creator (track A, item 4; the
// owner, 2026-11-08: counts only, no personal data, no new cookie). Counted
// each night from the access log with the day's totals (scripts/visits.ts):
// RobotViewDay holds one row per robot page viewed that day, and a row with
// slug "" marks each day that was counted. A day never counted is never
// shown as 0.

/** The slug of the row that marks a counted day. */
export const COUNTED_DAY = "";
/** Weeks shown on the manage page, the current one included. */
export const WEEKS_SHOWN = 8;

const DAY = 24 * 60 * 60 * 1000;

/** The rows one night's count writes: each robot page, and the day's mark. */
export function robotViewRows(
  day: Date,
  robotPages: Record<string, number>,
): Array<{ day: Date; slug: string; views: number }> {
  const rows = Object.entries(robotPages)
    .filter(([slug, views]) => slug !== COUNTED_DAY && views > 0)
    .map(([slug, views]) => ({ day, slug, views }));
  const all = rows.reduce((sum, r) => sum + r.views, 0);
  return [...rows, { day, slug: COUNTED_DAY, views: all }];
}

/** Monday 00:00 UTC of the week holding `date`. */
export function mondayOf(date: Date): Date {
  const day = Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
  const weekday = (new Date(day).getUTCDay() + 6) % 7; // Monday = 0
  return new Date(day - weekday * DAY);
}

export interface WeekViews {
  /** Monday of the week (UTC). */
  start: Date;
  /** Views on the counted days of that week. */
  views: number;
  /** Days of the week that were counted (1 to 7). */
  countedDays: number;
  /** The current week, still being counted. */
  current: boolean;
}

/**
 * The last WEEKS_SHOWN weeks with at least one counted day, newest first.
 * `views`: this robot's rows; `counted`: the days marked as counted.
 */
export function weeklyViews(
  views: Array<{ day: Date; views: number }>,
  counted: Date[],
  today: Date,
): WeekViews[] {
  const thisMonday = mondayOf(today).getTime();
  const weeks = new Map<number, WeekViews>();
  for (const day of counted) {
    const start = mondayOf(day).getTime();
    if (start > thisMonday || start <= thisMonday - WEEKS_SHOWN * 7 * DAY) {
      continue;
    }
    const week = weeks.get(start) ?? {
      start: new Date(start),
      views: 0,
      countedDays: 0,
      current: start === thisMonday,
    };
    week.countedDays++;
    weeks.set(start, week);
  }
  const countedSet = new Set(counted.map((d) => d.getTime()));
  for (const row of views) {
    // Only views of a counted day (always so, unless rows were edited).
    if (!countedSet.has(row.day.getTime())) continue;
    const week = weeks.get(mondayOf(row.day).getTime());
    if (week) week.views += row.views;
  }
  return [...weeks.values()].sort(
    (a, b) => b.start.getTime() - a.start.getTime(),
  );
}
