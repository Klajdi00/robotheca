import { describe, expect, it } from "vitest";
import { bomSource } from "@/lib/robots/bom-sources";

// A parts list taken from the maker's own document (the owner, 2026-11-10:
// Asimov 1's, from Menlo Research's bill of materials), credited above the
// list; linked only to an address the maker publishes itself (the owner,
// 2026-11-11).

describe("bomSource", () => {
  it("finds Asimov 1's list by its repository", () => {
    expect(
      bomSource("https://github.com/MenloResearch/asimov-1/"),
    ).toMatchObject({
      text: "Menlo Research's bill of materials",
      readOn: "2026-11-10",
    });
  });

  // Menlo sends its sheet by email after a form: no public address, so
  // the credit has no link (never the address the owner was emailed).
  it("has no link for Asimov 1's sheet", () => {
    expect(bomSource("https://github.com/menloresearch/asimov-1")?.url).toBe(
      undefined,
    );
  });

  // The owner, 2026-11-10: the sheet has no prices; the card says so.
  it("says why there is no cost, in the owner's words", () => {
    expect(bomSource("https://github.com/menloresearch/asimov-1")?.noCost).toBe(
      "Not stated: Menlo Research's parts list gives no prices",
    );
  });

  it("has none for a robot whose list is its repository's", () => {
    expect(bomSource("https://github.com/TheRobotStudio/SO-ARM100")).toBeNull();
  });
});
