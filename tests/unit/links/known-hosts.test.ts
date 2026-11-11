import { describe, expect, it } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import { readKnownHosts } from "@/lib/links/known-hosts";

// The click counter counts only sites Robotheca's pages link to (clicks.ts).
// The makers' kits and parts-list documents are in code, not the database
// (the owner, 2026-11-10: "Order the kit from Menlo Research", its clicks
// counted).

const empty = { findMany: async () => [] };
const db = {
  robot: empty,
  affiliateCode: empty,
  software: empty,
} as unknown as PrismaClient;

describe("readKnownHosts", () => {
  it("counts the makers' kit pages with the shops", async () => {
    const hosts = await readKnownHosts(db);
    expect(hosts.shops.has("menlo.ai")).toBe(true);
    expect(hosts.others.has("menlo.ai")).toBe(false);
  });

  // A parts-list document is counted only when linked (bom-sources.ts):
  // Asimov 1's has no public address (the owner, 2026-11-11).
  it("leaves out a parts-list document the page does not link", async () => {
    const hosts = await readKnownHosts(db);
    expect(hosts.others.has("docs.google.com")).toBe(false);
  });
});
