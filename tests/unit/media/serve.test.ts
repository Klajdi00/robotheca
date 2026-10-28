import { describe, expect, it } from "vitest";
import { keptFiles, parseRange } from "@/lib/media/serve";

describe("parseRange", () => {
  it("reads the ranges browsers ask for", () => {
    expect(parseRange("bytes=0-1", 100)).toEqual({ start: 0, end: 1 });
    expect(parseRange("bytes=10-", 100)).toEqual({ start: 10, end: 99 });
    expect(parseRange("bytes=-20", 100)).toEqual({ start: 80, end: 99 });
    // Past the end: up to the last byte.
    expect(parseRange("bytes=90-500", 100)).toEqual({ start: 90, end: 99 });
    expect(parseRange("bytes=-500", 100)).toEqual({ start: 0, end: 99 });
  });

  it("gives the whole file when none or several are asked", () => {
    expect(parseRange(null, 100)).toBe(null);
    expect(parseRange("bytes=0-1,5-6", 100)).toBe(null);
    expect(parseRange("items=0-1", 100)).toBe(null);
    expect(parseRange("bytes=-", 100)).toBe(null);
  });

  it("refuses a range outside the file", () => {
    expect(parseRange("bytes=100-", 100)).toBe("unsatisfiable");
    expect(parseRange("bytes=50-10", 100)).toBe("unsatisfiable");
    expect(parseRange("bytes=-0", 100)).toBe("unsatisfiable");
  });
});

describe("keptFiles", () => {
  const file = (size: number) => new Uint8Array(size);

  it("keeps files up to its limit, forgetting the least recent", () => {
    const kept = keptFiles(10);
    kept.set("a", file(4));
    kept.set("b", file(4));
    expect(kept.get("a")).toBeDefined(); // a is now the most recent.
    kept.set("c", file(4));
    expect(kept.get("b")).toBeUndefined();
    expect(kept.get("a")).toBeDefined();
    expect(kept.get("c")).toBeDefined();
    expect(kept.bytes).toBe(8);
  });

  it("never keeps a file larger than the limit, and counts a replaced one once", () => {
    const kept = keptFiles(10);
    kept.set("big", file(11));
    expect(kept.get("big")).toBeUndefined();
    kept.set("a", file(3));
    kept.set("a", file(5));
    expect(kept.bytes).toBe(5);
  });
});
