// The home page's "New" line (the owner, 2026-11-08): robotheca.yaml 1.0,
// announced on Monday 9 November 2026, shown through 23 November (Paris
// time) and gone by itself after. The home page's ready copy is made again
// every 5 minutes, so the line goes within 5 minutes of midnight.

/** 24 November 2026, 00:00 in Paris (UTC+1 in November). */
export const YAML_NEWS_UNTIL = new Date("2026-11-23T23:00:00Z");

export function yamlNewsShown(now: Date): boolean {
  return now < YAML_NEWS_UNTIL;
}
