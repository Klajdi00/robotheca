import { describe, expect, it } from "vitest";
import { mergePartLinks, partLinkProblems } from "@/lib/robots/part-links";

const names = new Set(["base_link", "assets/sts3215.stl", "sts3215.stl"]);

describe("part_links checks", () => {
  it("accepts links to existing lines and model names", () => {
    expect(
      partLinkProblems(
        "part_links",
        { base_link: 2, "sts3215.stl": 1 },
        8,
        names,
      ),
    ).toEqual([]);
  });

  it("refuses lines outside the parts list and names not in the model", () => {
    expect(
      partLinkProblems(
        "part_links",
        { base_link: 9, "motor.stl": 0 },
        8,
        names,
      ),
    ).toEqual([
      "part_links: base_link points to line 9, but the parts list has 8 lines",
      "part_links: motor.stl points to line 0, but the parts list has 8 lines",
      "part_links: motor.stl is not a link or mesh of the 3D model",
    ]);
    expect(
      partLinkProblems("part_links", { base_link: 1 }, 0, names),
    ).toHaveLength(1);
  });

  it("merges both sets, the creator's winning", () => {
    expect(
      mergePartLinks(
        { a: 1 },
        { links: { a: 2, b: 3 }, evidence: "README table" },
      ),
    ).toEqual({
      a: { line: 1, addedBy: "creator" },
      b: { line: 3, addedBy: "robotheca" },
    });
    expect(mergePartLinks(null, null)).toEqual({});
  });
});
