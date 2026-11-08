import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import { readyCopyRewrites } from "@/lib/ready-copies";
import { HOME_COPY_PATH } from "@/lib/site";

// The home page's ready copy (the redesign's step 3): "/" is rewritten to
// HOME_COPY_PATH, where src/app/home/[copy] makes the page on its first
// visit. The two must name the same address.

describe("the home page's ready copy", () => {
  it("rewrites / to HOME_COPY_PATH before any page is looked up", async () => {
    const rewrites = await nextConfig.rewrites!();
    expect(Array.isArray(rewrites)).toBe(false);
    const { beforeFiles } = rewrites as { beforeFiles: unknown[] };
    // Then the catalogue pages' ready copies (track C item 3).
    expect(beforeFiles).toEqual([
      { source: "/", destination: HOME_COPY_PATH },
      ...readyCopyRewrites(),
    ]);
  });

  it("lives under a part of the address that changes (no copy at build time)", () => {
    expect(HOME_COPY_PATH).toMatch(/^\/home\/[a-z]+$/);
  });
});
