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

  it("counts the makers' parts-list documents with the other sites", async () => {
    const hosts = await readKnownHosts(db);
    expect(hosts.others.has("docs.google.com")).toBe(true);
  });
});
