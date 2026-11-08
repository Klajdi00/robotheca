import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";

// The catalogues' parent addresses (the owner, 2026-11-08: /robots was a
// 404 while every robot page lives under /robots/). Each one is a page, or
// a permanent redirect to one.

const app = path.join(import.meta.dirname, "../../src/app");
const hasPage = (address: string) =>
  existsSync(path.join(app, address, "page.tsx"));

describe("the catalogues' parent addresses", () => {
  it.each(["/robots", "/software", "/ai-models", "/collections"])(
    "%s leads to a page",
    async (address) => {
      const redirects = await nextConfig.redirects!();
      const moved = redirects.find((r) => r.source === address);
      if (moved) {
        expect(moved).toMatchObject({ permanent: true });
        expect(hasPage(moved.destination)).toBe(true);
      } else {
        expect(hasPage(address)).toBe(true);
      }
    },
  );

  it("/robots leads to the robot list", async () => {
    expect(await nextConfig.redirects!()).toContainEqual({
      source: "/robots",
      destination: "/explore",
      permanent: true,
    });
  });
});
