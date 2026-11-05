import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createPrismaClient } from "@/lib/prisma-client";
import { generateRobotYaml } from "@/lib/robot-yaml";
import { mayBeBroken, PER_SITE_GAP_MS, runLinkChecks } from "@/lib/links/run";
import { TEST_DATABASE_URL } from "./setup";

// The weekly link check (item 22.16c): only allow-listed sites, robots.txt
// first, at most one request per site every 10 seconds, "may be broken"
// after two failures in a row. A fake network and clock: no real request.

const db = createPrismaClient(TEST_DATABASE_URL);
const SLUG = "links-test";
const LINKS = {
  ok: "https://www.pololu.com/product/5188",
  gone: "https://www.pololu.com/product/old",
  disallowed: "https://www.teknic.com/wp-admin/x",
  marketplace: "https://www.amazon.com/dp/B07",
  unread: "https://www.example-shop.com/servo",
};

async function robot() {
  return db.robot.create({
    data: {
      slug: SLUG,
      robotYaml: generateRobotYaml({
        format_version: "0.1",
        name: "Arm",
        summary: "A desktop arm.",
        category: "arm",
        difficulty: "intermediate",
        license: { hardware: "MIT", software: "MIT" },
        source: { repository: "https://github.com/links-org/arm" },
      }),
      name: "Arm",
      summary: "A desktop arm.",
      category: "arm",
      difficulty: "intermediate",
      hardwareLicense: "MIT",
      softwareLicense: "MIT",
      commercialUse: "YES",
      sourceRepo: "https://github.com/links-org/arm",
      sourceRef: "a".repeat(40),
      status: "PUBLISHED",
      externalLinks: [{ type: "docs", url: LINKS.disallowed }],
      bomItems: {
        create: [LINKS.ok, LINKS.gone, LINKS.marketplace, LINKS.unread].map(
          (supplierUrl, position) => ({
            name: `Part ${position}`,
            position,
            quantity: 1,
            supplierUrl,
          }),
        ),
      },
    },
  });
}

function network() {
  const asked: Array<{ url: string; at: number; method?: string }> = [];
  let clock = 1_000_000;
  const fetchFn = async (url: string, init: RequestInit) => {
    asked.push({ url, at: clock, method: init.method });
    if (url.endsWith("/robots.txt")) {
      return new Response(
        url.includes("teknic")
          ? "User-agent: *\nDisallow: /wp-admin/\n"
          : // The site asks for a minute between requests: kept.
            "User-agent: *\nCrawl-delay: 60\n",
        { status: 200 },
      );
    }
    return new Response(null, { status: url === LINKS.gone ? 404 : 200 });
  };
  return {
    asked,
    deps: {
      db,
      fetchFn,
      now: () => clock,
      sleep: async (ms: number) => {
        clock += ms;
      },
      advance: (ms: number) => {
        clock += ms;
      },
    },
  };
}

async function clean() {
  await db.linkCheck.deleteMany({
    where: { url: { in: Object.values(LINKS) } },
  });
  await db.robot.deleteMany({ where: { slug: SLUG } });
}
beforeEach(clean);
afterAll(async () => {
  await clean();
  await db.$disconnect();
});

describe("the weekly link check", () => {
  it("asks only allow-listed sites, robots.txt first, 10 seconds apart", async () => {
    await robot();
    const { asked, deps } = network();
    const result = await runLinkChecks(deps, { max: 1000 });
    const ours = asked.filter((a) => /pololu|teknic/.test(a.url));
    // Never the marketplace, nor a site whose terms were not read.
    expect(asked.some((a) => /amazon|example-shop/.test(a.url))).toBe(false);
    const pololu = ours.filter((a) => a.url.includes("pololu"));
    expect(pololu.map((a) => a.url)).toEqual([
      "https://www.pololu.com/robots.txt",
      expect.stringContaining("pololu.com/product/"),
      expect.stringContaining("pololu.com/product/"),
    ]);
    for (let i = 1; i < pololu.length; i++) {
      expect(pololu[i].at - pololu[i - 1].at).toBeGreaterThanOrEqual(
        Math.max(PER_SITE_GAP_MS, 60_000),
      );
    }
    // robots.txt disallows it: not asked.
    expect(ours.some((a) => a.url === LINKS.disallowed)).toBe(false);
    expect(result.checked).toBeGreaterThanOrEqual(2);

    const rows = await db.linkCheck.findMany({
      where: { url: { in: Object.values(LINKS) } },
    });
    const byUrl = Object.fromEntries(rows.map((r) => [r.url, r]));
    expect(byUrl[LINKS.ok]).toMatchObject({
      lastResult: "ok",
      failuresInRow: 0,
    });
    expect(byUrl[LINKS.gone]).toMatchObject({
      lastResult: "broken",
      lastStatus: 404,
      failuresInRow: 1,
    });
    expect(byUrl[LINKS.disallowed]).toMatchObject({
      lastResult: "not_checked",
      note: "robots.txt disallows it",
    });
    expect(byUrl[LINKS.marketplace]).toBeUndefined();
    expect(mayBeBroken(byUrl[LINKS.gone])).toBe(false);
  });

  it("checks each link once a week; two failures in a row: may be broken", async () => {
    await robot();
    const { asked, deps } = network();
    await runLinkChecks(deps, { max: 1000 });
    const first = asked.length;
    // The same day: nothing is due.
    await runLinkChecks(deps, { max: 1000 });
    expect(asked.length).toBe(first);
    // A week later: again.
    deps.advance(7 * 24 * 60 * 60 * 1000 + 1);
    await runLinkChecks(deps, { max: 1000 });
    const gone = await db.linkCheck.findUniqueOrThrow({
      where: { url: LINKS.gone },
    });
    expect(gone.failuresInRow).toBe(2);
    expect(mayBeBroken(gone)).toBe(true);
  });
});
