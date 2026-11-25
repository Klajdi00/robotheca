import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { refreshPages } from "./support/refresh";
import { pool, signInAs } from "./support/session";

// What is new on Robotheca (the owner, 2026-11-06, item 4a): the home
// page's "New on Robotheca" row under its top section, the "What's new"
// page by week with its RSS feed, and the admin's draft X posts (never
// posted by Robotheca). The 14-day rule and the drafts' words are unit
// tests (tests/unit/whats-new.test.ts).

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function expectNoAxeErrors(page: Page) {
  await page.addScriptTag({ content: AXE });
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import("axe-core") }).axe;
    const result = await axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
    });
    return result.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`);
  });
  expect(violations).toEqual([]);
}

test("the home page shows New on Robotheca right under its top section", async ({
  page,
}) => {
  await page.goto("/");
  const row = page.getByRole("region", { name: "New on Robotheca" });
  await expect(row).toBeVisible();
  const tiles = row.getByRole("listitem");
  expect(await tiles.count()).toBeGreaterThan(0);
  // Each tile says the day it was added.
  await expect(tiles.first()).toContainText(/Added \d{1,2} [A-Z][a-z]{2}/);
  await expect(
    row.getByRole("link", { name: "Everything added, week by week" }),
  ).toHaveAttribute("href", "/whats-new");
  // It comes before "How it works" (right under the top section).
  const order = await page.evaluate(() => {
    const at = (selector: string) =>
      document.querySelector(selector)?.getBoundingClientRect().top ?? -1;
    return [
      at('[aria-labelledby="home-new-on-robotheca"]'),
      at('[aria-label="How it works"]'),
    ];
  });
  expect(order[0]).toBeGreaterThan(0);
  expect(order[0]).toBeLessThan(order[1]);
});

test("What's new lists every addition by week, with its RSS feed", async ({
  page,
  request,
}) => {
  await page.goto("/whats-new");
  await expect(
    page.getByRole("heading", { level: 1, name: "What's new" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { level: 2, name: /^Week of / }).first(),
  ).toBeVisible();
  await expect(page.locator('link[rel="alternate"]')).toHaveAttribute(
    "href",
    /\/whats-new\/feed\.xml$/,
  );
  await expectNoAxeErrors(page);

  const feed = await request.get("/whats-new/feed.xml");
  expect(feed.status()).toBe(200);
  expect(feed.headers()["content-type"]).toContain("application/rss+xml");
  const xml = await feed.text();
  expect(xml).toContain('<rss version="2.0"');
  expect((xml.match(/<item>/g) ?? []).length).toBeGreaterThan(0);
  expect(xml).toMatch(/<pubDate>[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4}/);
});

// The last 4 weeks, then "Earlier weeks" 4 by 4 (the owner, 2026-11-11).
// Five robots of this test's own, each added in its own week of 2020, so
// the list has more than 4 weeks whatever the seed holds; the oldest is on
// the last page. Each is measured at its pinned commit, as every published
// GitHub robot is (/explore's order test reads every card).
test.describe("earlier weeks", () => {
  test.describe.configure({ mode: "default" });

  const slugs = (project: string) =>
    [1, 2, 3, 4, 5].map((n) => `e2e-weeks-${project}-${n}`);

  test.beforeAll(async ({}, info) => {
    const all = slugs(info.project.name);
    await pool.query(`DELETE FROM "Robot" WHERE slug = ANY($1)`, [all]);
    for (const [i, s] of all.entries()) {
      await pool.query(
        `INSERT INTO "Robot" (id, slug, status, "robotYaml", name, summary, category,
           difficulty, "hardwareLicense", "softwareLicense", "commercialUse",
           "sourceRepo", "sourceRef", "sourceOwner", buildability,
           "buildabilityScore", "createdAt", "updatedAt")
         VALUES ($1, $1, 'PUBLISHED', 'test', $2,
           'A test robot for the earlier weeks of What''s new.', 'other',
           'intermediate', 'MIT', 'MIT', 'YES', $3, $4, 'e2e-weeks', $5, 40,
           $6, now())`,
        [
          s,
          `Test week robot ${info.project.name} ${i + 1}`,
          `https://github.com/e2e-weeks/${s}`,
          "d".repeat(40),
          JSON.stringify({
            version: 2,
            total: 40,
            outOf: 100,
            commitSha: "d".repeat(40),
            components: [],
            closedParts: { names: [], points: 0, hint: null },
            measuredAt: "2026-11-25T00:00:00.000Z",
          }),
          // Wednesdays of five weeks in a row, the oldest last.
          new Date(Date.UTC(2020, 0, 29 - 7 * i, 12)),
        ],
      );
    }
    await refreshPages();
  });

  test.afterAll(async ({}, info) => {
    await pool.query(`DELETE FROM "Robot" WHERE slug = ANY($1)`, [
      slugs(info.project.name),
    ]);
  });

  test("4 weeks a page, Earlier weeks to the oldest, Newer weeks back", async ({
    page,
  }, info) => {
    const weeks = page.getByRole("heading", { level: 2, name: /^Week of / });
    const more = page.getByRole("navigation", { name: "More weeks" });

    await page.goto("/whats-new");
    expect(await weeks.count()).toBe(4);
    await expect(more.getByRole("link", { name: "Newer weeks" })).toHaveCount(
      0,
    );

    // Earlier weeks, page by page, to the last one.
    let n = 1;
    while (
      (await more.getByRole("link", { name: "Earlier weeks" }).count()) > 0
    ) {
      await more.getByRole("link", { name: "Earlier weeks" }).click();
      n += 1;
      await expect(page).toHaveURL(new RegExp(`/whats-new/earlier/${n}$`));
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: "What's new: earlier weeks",
        }),
      ).toBeVisible();
      const count = await weeks.count();
      expect(count).toBeGreaterThan(0);
      expect(count).toBeLessThanOrEqual(4);
      await expect(more).toContainText(`Page ${n} of `);
      expect(n).toBeLessThan(100);
    }
    // The oldest week is the last one shown; its robot is there.
    await expect(weeks.last()).toHaveText(/^Week of 30 December 2019/);
    await expect(
      page.getByRole("link", {
        name: `Test week robot ${info.project.name} 5`,
      }),
    ).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(`/whats-new/earlier/${n}$`),
    );
    await expectNoAxeErrors(page);

    // Newer weeks goes back one page; page 2's leads to /whats-new.
    await more.getByRole("link", { name: "Newer weeks" }).click();
    await expect(page).toHaveURL(
      n - 1 === 1 ? /\/whats-new$/ : new RegExp(`/whats-new/earlier/${n - 1}$`),
    );

    // The next page is coming, not "not found" (src/lib/whats-new.ts
    // PAGES_AHEAD): empty, out of search engines, a link to the oldest.
    const next = await page.goto(`/whats-new/earlier/${n + 1}`);
    expect(next?.status()).toBe(200);
    await expect(page.getByText("No earlier weeks here yet.")).toBeVisible();
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
      "content",
      /noindex/,
    );
    await expect(
      page.getByRole("link", { name: "The oldest weeks" }),
    ).toHaveAttribute("href", `/whats-new/earlier/${n}`);
  });

  test("a page that does not exist is not found", async ({ page }) => {
    for (const path of [
      "/whats-new/earlier/1",
      "/whats-new/earlier/02",
      "/whats-new/earlier/two",
      "/whats-new/earlier/9999",
    ]) {
      expect((await page.goto(path))?.status(), path).toBe(404);
    }
  });
});

test("the admin's draft X posts are only drafts", async ({ page, context }) => {
  await signInAs(context, "admin");
  await page.goto("/admin/x-posts");
  await expect(
    page.getByRole("heading", { level: 1, name: "Draft X posts" }),
  ).toBeVisible();
  await expect(page.getByText(/Robotheca never posts/)).toBeVisible();
  const open = page.getByRole("link", { name: /Open in X/ });
  // Robots of the last 14 days have a draft; none is the empty state.
  if ((await open.count()) > 0) {
    await expect(open.first()).toHaveAttribute(
      "href",
      /^https:\/\/x\.com\/intent\/post\?text=New%20on%20Robotheca/,
    );
  } else {
    await expect(
      page.getByText(/No robot was added in the last 14 days/),
    ).toBeVisible();
  }
});

test("someone who is not an admin gets no draft page", async ({ page }) => {
  const response = await page.goto("/admin/x-posts");
  expect(response?.status()).toBe(404);
});
