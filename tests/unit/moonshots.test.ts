import { describe, expect, it } from "vitest";
import { type MoonshotPick, moonshots } from "@/lib/moonshots";
import type { RobotSummary } from "@/lib/robots/explore";
import type { SoftwareSummary } from "@/lib/software/public";

// The Moonshots (the owner, 2026-11-05): chosen by hand; a pick shows only
// once published (the lists hold published entries only) and with a real
// description, never "Description coming soon".

const robot = (slug: string, summary = "A real summary.") =>
  ({ slug, name: slug, summary }) as RobotSummary;
const software = (slug: string, summary: string | null = "A real summary.") =>
  ({ slug, name: slug, summary }) as SoftwareSummary;

describe("the Moonshots", () => {
  const picks: MoonshotPick[] = [
    { kind: "robot", slug: "doggo" },
    { kind: "software", slug: "planner", experimental: true },
    { kind: "software", slug: "draft-model" },
    { kind: "software", slug: "no-words" },
    { kind: "robot", slug: "not-listed" },
  ];

  it("shows published picks with a description, in the list's order", () => {
    const shown = moonshots(
      picks,
      [robot("doggo"), robot("other")],
      [software("planner"), software("no-words", null), software("other")],
    );
    expect(
      shown.map((m) => (m.kind === "robot" ? m.robot.slug : m.entry.slug)),
    ).toEqual(["doggo", "planner"]);
    expect(shown[1].experimental).toBe(true);
    expect(shown[0].experimental).toBe(false);
  });

  it("never shows an entry whose description is empty", () => {
    expect(
      moonshots(picks, [robot("doggo", " ")], [software("planner", "")]),
    ).toEqual([]);
  });
});
