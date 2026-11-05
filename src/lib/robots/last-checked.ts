// "Last checked" on every robot page (item 22.16, the forum, 2026-11-05):
// the day Robotheca last read the robot's repository on GitHub (the daily
// reading, src/lib/robots/repo-stats.ts) and, when GitHub gives it, the
// repository's last change. Facts read, never inferred: a newer change does
// not say the page is out of date, only that the repository moved.

const LONG_DAY = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** A day as the robot page writes it: "19 October 2026". */
export function longDate(day: Date | string): string {
  return LONG_DAY.format(typeof day === "string" ? new Date(day) : day);
}

export function lastChecked(
  snapshot: { day: Date; pushedAt: Date | null } | undefined,
): string | null {
  if (!snapshot) return null;
  const changed = snapshot.pushedAt
    ? `; its last change there was on ${LONG_DAY.format(snapshot.pushedAt)}`
    : "";
  return `Last checked on GitHub on ${LONG_DAY.format(snapshot.day)}${changed}.`;
}
