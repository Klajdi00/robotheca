// A limit per key (an IP address, an email) over a sliding window, kept in
// this process's memory only: nothing is stored, and a restart forgets it.
// Each web process counts on its own. With two processes (capacity fix 5,
// 2026-10-28), Caddy sends each visitor's address to the same one, so a
// limit per connection holds; sign-in goes to the first one only, so the
// sign-in limits per inbox and for the whole site hold too (deploy/Caddyfile).

export interface RateLimiter {
  /** Counts one attempt; false when the key has used up its limit. */
  allow(key: string, now?: number): boolean;
}

/** The visitor's address: Caddy replaces any X-Forwarded-For a visitor sends. */
export function clientIp(headers: Headers | null | undefined): string {
  return headers?.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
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
