import { describe, expect, it } from "vitest";
import { FIRST_ROBOTS, rbtOrder, rbtPlan } from "@/lib/robots/rbt";
import { rbtLabel } from "@/lib/robots/id-card";

// The RBT number's order (the owner's rule of 2026-11-11): the seven
// robots of 4 October in the owner's order, then strict creation order;
// published robots only, never a local test robot, never a number twice.

const day = (d: string) => new Date(`${d}T12:00:00Z`);
const robot = (
  id: string,
  sourceRepo: string,
  createdAt: Date,
  more: Partial<{
    published: boolean;
    localOnly: boolean;
    rbtNumber: number | null;
  }> = {},
) => ({
  id,
  sourceRepo,
  createdAt,
  published: true,
  localOnly: false,
  rbtNumber: null,
  ...more,
});

describe("rbtOrder", () => {
  it("puts the first seven in the owner's order, whatever their timestamps", () => {
    // All seven saved in one seed run on 4 October: their ids decide nothing.
    const seven = [...FIRST_ROBOTS]
      .reverse()
      .map((repo, i) => robot(`seed-${i}`, repo, day("2026-10-04")));
    const later = robot(
      "a-later",
      "https://github.com/x/later",
      day("2026-10-05"),
    );
    const order = rbtOrder([later, ...seven]).map((r) => r.sourceRepo);
    expect(order.slice(0, 7)).toEqual([...FIRST_ROBOTS]);
    expect(order[7]).toBe("https://github.com/x/later");
  });

  it("matches the seven by repository, case and trailing slash aside", () => {
    const so101 = robot(
      "z",
      "https://github.com/therobotstudio/so-arm100/",
      day("2026-10-09"),
    );
    const other = robot("a", "https://github.com/x/early", day("2026-10-01"));
    expect(rbtOrder([other, so101]).map((r) => r.id)).toEqual(["z", "a"]);
  });

  it("then strict creation order, ties broken by id", () => {
    const t = day("2026-10-20");
    const order = rbtOrder([
      robot("c", "https://github.com/x/c", day("2026-10-21")),
      robot("b", "https://github.com/x/b", t),
      robot("a", "https://github.com/x/a", t),
    ]).map((r) => r.id);
    expect(order).toEqual(["a", "b", "c"]);
  });

  it("numbers only published robots, never a local test robot or a numbered one", () => {
    const order = rbtOrder([
      robot("draft", "https://github.com/x/d", day("2026-10-10"), {
        published: false,
      }),
      robot("local", "https://github.com/x/l", day("2026-10-10"), {
        localOnly: true,
      }),
      robot("done", "https://github.com/x/n", day("2026-10-10"), {
        rbtNumber: 3,
      }),
      robot("new", "https://github.com/x/new", day("2026-10-11")),
    ]).map((r) => r.id);
    expect(order).toEqual(["new"]);
  });
});

describe("rbtPlan", () => {
  it("starts at 1, and after the highest number given, never reusing one", () => {
    const first = rbtPlan([
      robot("a", "https://github.com/x/a", day("2026-10-10")),
      robot("b", "https://github.com/x/b", day("2026-10-11")),
    ]);
    expect(first.map((p) => [p.robot.id, rbtLabel(p.number)])).toEqual([
      ["a", "RBT-000001"],
      ["b", "RBT-000002"],
    ]);
    // A robot numbered 7 was deleted later: the next number is still 8.
    const next = rbtPlan([
      robot("kept", "https://github.com/x/k", day("2026-10-10"), {
        rbtNumber: 7,
      }),
      robot("shown-again", "https://github.com/x/s", day("2026-10-12")),
    ]);
    expect(next.map((p) => p.number)).toEqual([8]);
  });
});
