import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COLLECTIONS } from "@/lib/robots/collections";
import { CATEGORY_SLUGS } from "@/lib/robots/explore";
import {
  CATEGORY_PAGE_NAMES,
  COLLECTION_PAGE_NAMES,
  EXPLORE_QUERY_KEYS,
  READY_ROOT,
  readyCopyOf,
  readyCopyRewrites,
  SOFTWARE_QUERY_KEYS,
} from "@/lib/ready-copies";

// The catalogue pages' ready copies (track C item 3). next.config.ts reads
// src/lib/ready-copies.ts, which therefore imports nothing and keeps its
// own lists: these tests fail as soon as they drift from the site's.

const source = (file: string) =>
  readFileSync(path.join(process.cwd(), file), "utf8");

/** The `params.<key>` read inside one function of a source file. */
function keysRead(file: string, fn: string): string[] {
  const text = source(file);
  const start = text.indexOf(`export function ${fn}(`);
  expect(start, `${fn} in ${file}`).toBeGreaterThan(-1);
  const body = text.slice(start, text.indexOf("\n}\n", start));
  return [...new Set([...body.matchAll(/params\.(\w+)/g)].map((m) => m[1]))];
}

describe("ready copies", () => {
  it("know every type page and every collection", () => {
    expect([...CATEGORY_PAGE_NAMES].sort()).toEqual(
      Object.values(CATEGORY_SLUGS).sort(),
    );
    expect([...COLLECTION_PAGE_NAMES].sort()).toEqual(
      COLLECTIONS.map((c) => c.name).sort(),
    );
    // Plain names only: they go into a path pattern as they are.
    for (const name of [...CATEGORY_PAGE_NAMES, ...COLLECTION_PAGE_NAMES]) {
      expect(name).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it("know every query key the catalogues read", () => {
    expect([...EXPLORE_QUERY_KEYS].sort()).toEqual(
      keysRead("src/lib/robots/explore.ts", "parseExploreQuery").sort(),
    );
    expect([...SOFTWARE_QUERY_KEYS].sort()).toEqual(
      keysRead("src/lib/software/public.ts", "parseSoftwareQuery").sort(),
    );
  });

  it("send only plain addresses to a copy", () => {
    const rewrites = readyCopyRewrites();
    const explore = rewrites.find((r) => r.source === "/explore")!;
    expect(explore.destination).toBe(`${READY_ROOT}/explore`);
    // Any filter, search, sort, view or page number: made at each visit.
    expect(explore.missing?.map((m) => m.key)).toEqual([...EXPLORE_QUERY_KEYS]);
    const software = rewrites.find((r) => r.source === "/software")!;
    expect(software.missing?.map((m) => m.key)).toEqual([
      ...SOFTWARE_QUERY_KEYS,
    ]);
    // Type and collection pages: only their real names, so a mistyped
    // address never makes a copy.
    const types = rewrites.find((r) => r.source.startsWith("/explore/:"))!;
    expect(types.source).toContain("robot-arms|wheeled");
    expect(types.destination).toBe(`${READY_ROOT}/explore/:category`);
    const collections = rewrites.find((r) =>
      r.source.startsWith("/collections/:"),
    )!;
    expect(collections.source).toContain("ready-to-build");
    // Pages without a query of their own always use their copy.
    for (const page of ["/collections", "/whats-new", "/press", "/numbers"]) {
      const rewrite = rewrites.find((r) => r.source === page)!;
      expect(rewrite.destination).toBe(`${READY_ROOT}${page}`);
      expect(rewrite.missing).toBeUndefined();
    }
  });

  it("name the copy behind a public address", () => {
    expect(readyCopyOf("/press")).toBe(`${READY_ROOT}/press`);
    expect(readyCopyOf("/explore")).toBe(`${READY_ROOT}/explore`);
    expect(readyCopyOf("/ai-models")).toBe(`${READY_ROOT}/ai-models`);
    expect(readyCopyOf("/explore/robot-arms")).toBe(
      `${READY_ROOT}/explore/robot-arms`,
    );
    expect(readyCopyOf("/collections/under-200")).toBe(
      `${READY_ROOT}/collections/under-200`,
    );
    for (const none of [
      "/about",
      "/robots/so-101",
      "/explore/not-a-type",
      "/collections/moonshots",
      "/software/lerobot",
      "/explore/robot-arms/x",
      "/admin/software",
    ]) {
      expect(readyCopyOf(none), none).toBeNull();
    }
  });

  it("are left to search engines' real addresses", () => {
    expect(source("src/app/robots.ts")).toContain("`${READY_ROOT}/`");
  });
});
