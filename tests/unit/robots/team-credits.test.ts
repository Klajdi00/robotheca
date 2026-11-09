import { describe, expect, it } from "vitest";
import { teamCredit } from "@/lib/robots/team-credits";

describe("team credits", () => {
  // The owner, 2026-11-09: Thing Tendon Hand credits the C103 Team and both
  // members, the repository's owner first.
  it("credits Thing Tendon Hand's team, matched by repository", () => {
    expect(teamCredit("https://github.com/s0415j/THING")).toEqual({
      repo: "https://github.com/s0415j/THING",
      team: "C103 Team",
      members: ["s0415j", "SeMinKong"],
    });
    expect(teamCredit("https://github.com/S0415J/thing/")?.team).toBe(
      "C103 Team",
    );
  });

  it("credits no team for any other repository", () => {
    expect(teamCredit("https://github.com/SeMinKong/THING")).toBeNull();
    expect(teamCredit("https://github.com/s0415j/THING-fork")).toBeNull();
  });
});
