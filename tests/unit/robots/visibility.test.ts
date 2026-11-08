import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { publicRobots } from "@/lib/robots/visibility";

// Robots from local tests (stand-in owner or admin) never show in
// production, even if a development database were copied there.

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("publicRobots", () => {
  it("shows published robots, local-only ones in development only", () => {
    vi.stubEnv("NODE_ENV", "development");
    // Outside test mode, whatever the environment says (the cloud sessions
    // keep ROBOTHECA_TEST_MODE on, 2026-11-08).
    vi.stubEnv("ROBOTHECA_TEST_MODE", "");
    expect(publicRobots({ slug: "x" })).toEqual({
      slug: "x",
      status: "PUBLISHED",
    });
    vi.stubEnv("NODE_ENV", "production");
    expect(publicRobots({ slug: "x" })).toEqual({
      slug: "x",
      status: "PUBLISHED",
      localOnly: false,
    });
  });

  it("leaves them out in test mode too (browser tests)", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("ROBOTHECA_TEST_MODE", "1");
    expect(publicRobots()).toMatchObject({ localOnly: false });
  });

  it("cannot be widened by the caller", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(
      publicRobots({ status: "DRAFT", localOnly: true } as never),
    ).toMatchObject({ status: "PUBLISHED", localOnly: false });
  });
});

// Every robot query of the public pages and files goes through it.
describe("public robot queries", () => {
  const root = path.join(import.meta.dirname, "../../../src");
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) return files(full);
      return /\.tsx?$/.test(name) ? [full] : [];
    });

  it("use publicRobots() in src/app and src/lib/data", () => {
    const sources = [
      ...files(path.join(root, "app")),
      ...files(path.join(root, "lib", "data")),
    ];
    const unfiltered: string[] = [];
    let queries = 0;
    for (const file of sources) {
      const text = readFileSync(file, "utf8");
      for (const m of text.matchAll(
        /\.robot\.(findMany|findFirst|findUnique|count)\(/g,
      )) {
        // The query's arguments (its first lines).
        const call = text.slice(m.index, m.index + 400);
        queries++;
        // listedRobots() is publicRobots() without the unlisted pages.
        if (!/(publicRobots|listedRobots)\(/.test(call)) {
          unfiltered.push(`${path.relative(root, file)}: ${m[0]}`);
        }
      }
    }
    expect(unfiltered).toEqual([]);
    // The pages, the three file routes, the sitemap and the manage page.
    expect(queries).toBeGreaterThanOrEqual(7);
  });
});
