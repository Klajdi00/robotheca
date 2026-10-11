// A limit per key (an IP address, an email) over a sliding window, kept in
// this process's memory only: nothing is stored, and a restart forgets it.
// Robotheca runs one server process (deploy/README.md), so one memory is
// enough.

export interface RateLimiter {
  /** Counts one attempt; false when the key has used up its limit. */
  allow(key: string, now?: number): boolean;
}

export function rateLimiter(limit: number, windowMs: number): RateLimiter {
  const hits = new Map<string, number[]>();
  return {
    allow(key, now = Date.now()) {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      // Forget keys that have gone quiet, so the map never grows unbounded.
      if (hits.size > 10_000) {
        for (const [k, times] of hits) {
          if (times.every((t) => now - t >= windowMs)) hits.delete(k);
        }
      }
      return true;
    },
  };
}
