import { describe, expect, it } from "vitest";
import {
  byPage,
  percentile,
  type Sample,
  strained,
  summarize,
  tableRow,
} from "../../scripts/load-test-lib";

// The load test's arithmetic (scripts/load-test.ts, track C item 3).

const sample = (
  page: string,
  ms: number,
  status = 200,
  cache = "",
): Sample => ({
  page,
  ms,
  status,
  cache,
});

describe("load test", () => {
  it("reads the typical time and the slowest 5%", () => {
    const ms = Array.from({ length: 100 }, (_, i) => i + 1); // 1..100
    expect(percentile(ms, 50)).toBe(50);
    expect(percentile(ms, 95)).toBe(95);
    expect(percentile([7], 95)).toBe(7);
    expect(percentile([], 95)).toBe(0);
  });

  it("counts errors, pages a second and ready copies", () => {
    const s = summarize(
      [
        sample("/", 100, 200, "HIT"),
        sample("/", 300, 200, "STALE"),
        sample("/explore?q=arm", 200, 200),
        sample("/explore", 50, 500),
        sample("/press", 900, 0),
      ],
      10,
    );
    expect(s.pages).toBe(5);
    expect(s.perSecond).toBe(0.5);
    expect(s.errors).toBe(2); // a 500 and a failed request
    expect(s.fromCopy).toBe(2);
    expect(s.typicalMs).toBe(200);
    expect(s.maxMs).toBe(900);
  });

  it("stops at the first sign of strain", () => {
    const fine = summarize([sample("/", 100)], 1);
    expect(strained(fine)).toBeNull();
    const errors = summarize(
      [
        ...Array(97).fill(sample("/", 100)),
        ...Array(3).fill(sample("/", 1, 502)),
      ],
      1,
    );
    expect(strained(errors)).toMatch(/3\.0% errors/);
    const slow = summarize(Array(20).fill(sample("/", 9_000)), 1);
    expect(strained(slow)).toMatch(/slowest 5% at 9\.0 s/);
  });

  it("writes rows by page in the 28 October table's shape", () => {
    const rows = byPage([sample("/", 100), sample("/press", 200)], 1);
    expect(rows.map(([page]) => page)).toEqual(["/", "/press"]);
    expect(tableRow(2, rows[0][1])).toBe(
      "| 2 | 1 | 1.0 | 0.10 s | 0.10 s | 0.10 s | 0 | 0 |",
    );
  });
});
