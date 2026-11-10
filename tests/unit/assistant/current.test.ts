import { describe, expect, it } from "vitest";
import { withCurrentFacts } from "@/lib/assistant/current";

// A robot page's facts piece takes the cost as the page shows it now (the
// owner, 2026-11-10: LeKiwi's assistant gave the €537.65 of its 25 October
// piece, the page €545.80).

const FACTS = [
  "LeKiwi: A low-cost mobile manipulator.",
  "Type: rover. Level: intermediate.",
  "Cost: €537.65 (total of its parts list).",
  "Source: https://github.com/SIGRobotics-UIUC/LeKiwi at commit efa608d.",
].join("\n");

const CURRENT = {
  cost: "Cost: €545.80, excluding 3D-printing filament. As the creator totals it in BOM.md, for the 12V version.",
  parts: "Parts list: 31 lines.",
};

describe("withCurrentFacts", () => {
  it("puts today's cost line and the parts count in the facts piece", () => {
    const [piece] = withCurrentFacts([{ kind: "facts", text: FACTS }], CURRENT);
    expect(piece.text.split("\n")).toEqual([
      "LeKiwi: A low-cost mobile manipulator.",
      "Type: rover. Level: intermediate.",
      CURRENT.cost,
      "Parts list: 31 lines.",
      "Source: https://github.com/SIGRobotics-UIUC/LeKiwi at commit efa608d.",
    ]);
  });

  it("replaces a parts count already there, never doubles it", () => {
    const text = FACTS.replace(
      "Cost: €537.65 (total of its parts list).",
      "Cost: €537.65 (total of its parts list).\nParts list: 30 lines.",
    );
    const [piece] = withCurrentFacts([{ kind: "facts", text }], CURRENT);
    expect(piece.text.match(/^Parts list: /gm)).toHaveLength(1);
    expect(piece.text).toContain("Parts list: 31 lines.");
    expect(piece.text).not.toContain("537.65");
  });

  it("leaves other pieces, and facts without a cost line, as they are", () => {
    const parts = { kind: "parts", text: "Cost: written by the creator" };
    const steps = { kind: "facts", text: "Build steps of LeKiwi\n1. Print." };
    expect(withCurrentFacts([parts, steps], CURRENT)).toEqual([parts, steps]);
  });

  it("drops the count when the robot has no parts list now", () => {
    const [piece] = withCurrentFacts([{ kind: "facts", text: FACTS }], {
      cost: "Cost: not stated.",
      parts: null,
    });
    expect(piece.text).toContain("Cost: not stated.");
    expect(piece.text).not.toContain("Parts list:");
  });
});
