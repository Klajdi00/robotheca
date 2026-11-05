import { describe, expect, it } from "vitest";
import { LICENCE_NOTES, licenceNote } from "@/lib/robots/licence-notes";

// A creator's own terms beside the licenses (the owner, 2026-11-05: Aero
// Hand Open's sales permission in plain words, linked to its file).

describe("licence notes", () => {
  it("finds Aero Hand Open's note by its repository, in the owner's words", () => {
    const note = licenceNote(
      "https://github.com/Chestnut-Robotics/Aero-Hand-Open/",
    );
    expect(note?.text).toBe(
      "Selling products that use Aero Hand units bought from Chestnut Robotics is allowed. Making or selling hands or parts from the design files is not.",
    );
    expect(note?.path).toBe("LICENSE.md");
  });

  it("has none for another robot", () => {
    expect(licenceNote("https://github.com/TheRobotStudio/SO-ARM100")).toBe(
      null,
    );
  });

  it("names a file and a link label for every note", () => {
    for (const n of LICENCE_NOTES) {
      expect(n.repo).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+$/);
      expect(n.path).toBeTruthy();
      expect(n.label).toBeTruthy();
    }
  });
});
