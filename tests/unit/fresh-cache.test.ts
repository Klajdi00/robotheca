import { describe, expect, it } from "vitest";
import { freshCache } from "@/lib/data/fresh-cache";

// The robot list kept between requests (2026-10-11): loaded again when its
// version moves, after maxAgeMs, or after a failure.

function setup(maxAgeMs = 60_000) {
  let version = "v1";
  let time = 0;
  let loads = 0;
  let fail = false;
  const cache = freshCache({
    version: async () => version,
    load: async () => {
      loads++;
      if (fail) throw new Error("database down");
      return `value ${loads}`;
    },
    maxAgeMs,
    now: () => time,
  });
  return {
    cache,
    loads: () => loads,
    setVersion: (v: string) => (version = v),
    advance: (ms: number) => (time += ms),
    setFail: (f: boolean) => (fail = f),
  };
}

describe("a fresh cache", () => {
  it("loads once while the version stays", async () => {
    const t = setup();
    expect(await t.cache.get()).toBe("value 1");
    expect(await t.cache.get()).toBe("value 1");
    expect(t.loads()).toBe(1);
  });

  it("loads again when the version moves (another process saved a robot)", async () => {
    const t = setup();
    await t.cache.get();
    t.setVersion("v2");
    expect(await t.cache.get()).toBe("value 2");
  });

  it("loads again after maxAgeMs, even with the same version", async () => {
    const t = setup(1000);
    await t.cache.get();
    t.advance(999);
    expect(await t.cache.get()).toBe("value 1");
    t.advance(1);
    expect(await t.cache.get()).toBe("value 2");
  });

  it("never keeps a failed load", async () => {
    const t = setup();
    t.setFail(true);
    await expect(t.cache.get()).rejects.toThrow("database down");
    t.setFail(false);
    expect(await t.cache.get()).toBe("value 2");
  });

  it("clear() forgets the value", async () => {
    const t = setup();
    await t.cache.get();
    t.cache.clear();
    expect(await t.cache.get()).toBe("value 2");
  });
});
