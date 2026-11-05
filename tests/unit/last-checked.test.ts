import { describe, expect, it } from "vitest";
import { lastChecked } from "@/lib/robots/last-checked";

// "Last checked" on robot pages (item 22.16): the daily reading of the
// repository on GitHub, as read.
describe("Last checked", () => {
  it("says the day it was read, and the repository's last change", () => {
    expect(
      lastChecked({
        day: new Date("2026-11-05T00:00:00Z"),
        pushedAt: new Date("2026-11-04T19:30:00Z"),
      }),
    ).toBe(
      "Last checked on GitHub on 5 November 2026; its last change there was on 4 November 2026.",
    );
  });

  it("without a change date, the day only; never read, nothing", () => {
    expect(
      lastChecked({ day: new Date("2026-11-05T00:00:00Z"), pushedAt: null }),
    ).toBe("Last checked on GitHub on 5 November 2026.");
    expect(lastChecked(undefined)).toBeNull();
  });
});
