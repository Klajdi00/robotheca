import { describe, expect, it } from "vitest";
import { SEARCH_LIMITS, searchLimits } from "@/lib/search/limits";

// Searches per connection (the owner's capacity fix, 2026-10-28).

describe("searchLimits", () => {
  const T = Date.UTC(2026, 9, 28, 10);

  it("allows 30 searches a minute per connection, then the next minute", () => {
    const limits = searchLimits();
    for (let i = 0; i < SEARCH_LIMITS.perMinute; i++) {
      expect(limits.allow("1.2.3.4", T + i)).toBe(true);
    }
    expect(limits.allow("1.2.3.4", T + 100)).toBe(false);
    expect(limits.allow("5.6.7.8", T + 100)).toBe(true);
    expect(limits.allow("1.2.3.4", T + 60_001)).toBe(true);
  });

  it("stops at 300 an hour, even spread over the minutes", () => {
    const limits = searchLimits();
    let allowed = 0;
    for (let i = 0; i < 400; i++) {
      // Ten a minute: never the minute's limit.
      if (limits.allow("9.9.9.9", T + i * 6_000)) allowed++;
    }
    expect(allowed).toBe(SEARCH_LIMITS.perHour);
  });
});
