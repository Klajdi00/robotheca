import { rateLimiter } from "@/lib/rate-limit";

// Searches per connection (the owner's capacity fix, 2026-10-28): a person
// searches a few times a minute; a scraper sending random words would keep
// the web process busy for everyone. Over the limit, /search answers with a
// short message and does no search. In memory, per web process.

export const SEARCH_LIMITS = { perMinute: 30, perHour: 300 } as const;

export function searchLimits(scale = 1) {
  const minute = rateLimiter(SEARCH_LIMITS.perMinute * scale, 60_000);
  const hour = rateLimiter(SEARCH_LIMITS.perHour * scale, 60 * 60_000);
  return {
    /** Counts one search; false when this connection asked too many. */
    allow(ip: string, now = Date.now()): boolean {
      return minute.allow(ip, now) && hour.allow(ip, now);
    },
  };
}
