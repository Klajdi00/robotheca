import { describe, expect, it } from "vitest";
import { noteLabel } from "@/lib/guides/note-label";

// The creator's own label on a step's note (the JPL rover and Sawppy,
// 2026-11-04): "Tip", "NOTE" as written, never "Note: Tip: …".
describe("a step note's label", () => {
  it("keeps the creator's label, as written", () => {
    expect(
      noteLabel(
        "Tip: There are many great resources online to learn how to crimp effectively.",
      ),
    ).toEqual({
      label: "Tip",
      text: "There are many great resources online to learn how to crimp effectively.",
    });
    expect(
      noteLabel(
        'NOTE: SGVHAK rover software menu has a "Steering Trim" menu item',
      ),
    ).toEqual({
      label: "NOTE",
      text: 'SGVHAK rover software menu has a "Steering Trim" menu item',
    });
  });

  it("any other line is a note", () => {
    expect(noteLabel("Loose crimps will backfire later!")).toEqual({
      label: "Note",
      text: "Loose crimps will backfire later!",
    });
    // A label inside the sentence is not one.
    expect(
      noteLabel("Important Note if you are using a Raspberry Pi 5: read this.")
        .label,
    ).toBe("Note");
  });
});
