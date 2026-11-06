import { describe, expect, it } from "vitest";
import { readVersions } from "@/lib/software/versions";

const day = (d: string) => new Date(`${d}T12:00:00Z`);

describe("readVersions", () => {
  it("groups LeRobot's three commits in the page's order", () => {
    expect(
      readVersions([
        { what: "the summary", commit: "146d847aaa", at: null },
        { what: "the facts", commit: "d490e47bbb", at: day("2026-11-06") },
        { what: "the README", commit: "d490e47bbb", at: day("2026-11-05") },
        {
          what: "the install commands",
          commit: "410c095ccc",
          at: day("2026-11-06"),
        },
      ]),
    ).toEqual([
      { what: "the summary", commit: "146d847aaa", at: null },
      {
        what: "the facts and the README",
        commit: "d490e47bbb",
        at: day("2026-11-06"),
      },
      {
        what: "the install commands",
        commit: "410c095ccc",
        at: day("2026-11-06"),
      },
    ]);
  });

  it("says nothing when every part was read at one commit", () => {
    expect(
      readVersions([
        { what: "the summary", commit: "abc", at: null },
        { what: "the facts", commit: "abc", at: day("2026-11-06") },
        { what: "the README", commit: null, at: null },
      ]),
    ).toBeNull();
  });

  it("names several install blocks at one commit once", () => {
    expect(
      readVersions([
        { what: "the facts", commit: "a", at: null },
        { what: "the install commands", commit: "b", at: null },
        { what: "the install commands", commit: "b", at: day("2026-11-06") },
      ])?.[1],
    ).toEqual({
      what: "the install commands",
      commit: "b",
      at: day("2026-11-06"),
    });
  });

  it("joins three parts with commas", () => {
    const groups = readVersions([
      { what: "the summary", commit: "a", at: null },
      { what: "the facts", commit: "a", at: null },
      { what: "the README", commit: "a", at: null },
      { what: "the install commands", commit: "b", at: null },
    ]);
    expect(groups?.[0].what).toBe("the summary, the facts and the README");
  });
});
