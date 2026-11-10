import { describe, expect, it } from "vitest";
import { makerKit } from "@/lib/robots/maker-kits";

// A kit sold by the robot's own makers (the owner, 2026-11-06): a link and
// the day it was read, only when the licenses allow selling the robot.

describe("makerKit", () => {
  it("finds Asimov 1's kit by its repository", () => {
    expect(
      makerKit("https://github.com/menloresearch/asimov-1", "YES"),
    ).toMatchObject({
      seller: "Menlo Research",
      what: "a DIY kit",
      url: "https://menlo.ai/order",
      readOn: "2026-11-10",
    });
    expect(
      makerKit("https://github.com/MenloResearch/asimov-1/", "YES"),
    ).not.toBeNull();
  });

  it("never offers a kit when commercial use is not allowed or unknown", () => {
    expect(
      makerKit("https://github.com/menloresearch/asimov-1", "NO"),
    ).toBeNull();
    expect(
      makerKit("https://github.com/menloresearch/asimov-1", "UNKNOWN"),
    ).toBeNull();
  });

  // The owner, 2026-11-10: their words, the price with its currency, and a
  // button to the order page with no code.
  it("gives Asimov 1's line and button in the owner's words", () => {
    const kit = makerKit("https://github.com/menloresearch/asimov-1", "YES");
    expect(`${kit?.line?.linked}${kit?.line?.rest}`).toBe(
      "DIY kit from Menlo Research: USD 20,000, with shipping, tariffs and customs included for some countries",
    );
    expect(kit?.button).toBe("Order the kit from Menlo Research");
    expect(new URL(kit?.url ?? "").search).toBe("");
  });

  it("has no kit for other robots", () => {
    expect(
      makerKit("https://github.com/TheRobotStudio/SO-ARM100", "YES"),
    ).toBeNull();
  });
});
