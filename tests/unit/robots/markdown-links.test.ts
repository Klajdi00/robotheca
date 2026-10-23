import { describe, expect, it } from "vitest";
import { shortLinkText } from "@/components/robots/files/markdown";

// A link written as its full address shows only its site, so a table cell
// with a shop address no longer squeezes the other columns (2026-10-23).

describe("shortLinkText", () => {
  it("shows a full address as its site", () => {
    expect(
      shortLinkText(
        "https://www.amazon.fr/CABLEPELADO-Support-pour-piles-MR18650/dp/B08YDTSML8?crid=1FQ",
      ),
    ).toBe("amazon.fr");
    expect(
      shortLinkText("https://fr.aliexpress.com/item/1005006164610609.html"),
    ).toBe("fr.aliexpress.com");
    expect(shortLinkText("www.robotis.us/dynamixel-xl330-m077-t/")).toBe(
      "robotis.us",
    );
  });

  it("keeps the creator's own words", () => {
    expect(shortLinkText("Buy on Amazon")).toBeNull();
    expect(shortLinkText("hardware/wiring.md")).toBeNull();
    expect(shortLinkText("see https://example.com")).toBeNull();
  });
});
