import { describe, expect, it } from "vitest";
import { partsOnRequest } from "@/lib/robots/parts-on-request";

// A parts list the maker sends on request (the owner, 2026-11-08): the
// line and its link instead of "Not listed".

describe("partsOnRequest", () => {
  it("finds Asimov 1's line by its repository", () => {
    expect(
      partsOnRequest("https://github.com/MenloResearch/asimov-1/"),
    ).toEqual({
      repo: "https://github.com/menloresearch/asimov-1",
      text: "Full parts list with suppliers: available from Menlo Research by email",
      url: "https://docs.menlo.ai/asimov/1/overview",
    });
  });

  it("has nothing for other robots", () => {
    expect(
      partsOnRequest("https://github.com/TheRobotStudio/SO-ARM100"),
    ).toBeNull();
  });
});
