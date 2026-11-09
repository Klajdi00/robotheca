import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MOONSHOTS_PUBLISHED, moonshotsShown } from "@/lib/moonshots";

// /collections/moonshots in the sitemap while the collection is shown (the
// owner, 2026-11-09); the collection is on (MOONSHOTS_PUBLISHED).

const sitemap = readFileSync(
  path.join(process.cwd(), "src/app/sitemap.ts"),
  "utf8",
);

describe("the Moonshots collection in the sitemap", () => {
  it("is on", () => {
    expect(MOONSHOTS_PUBLISHED).toBe(true);
    expect(moonshotsShown()).toBe(true);
  });

  it("is listed only while the collection is shown", () => {
    const entry = sitemap.indexOf("/collections/moonshots");
    expect(entry).toBeGreaterThan(-1);
    const guard = sitemap.lastIndexOf("moonshotsShown()", entry);
    expect(guard).toBeGreaterThan(-1);
    expect(entry - guard).toBeLessThan(200);
  });
});
