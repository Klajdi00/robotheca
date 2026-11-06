import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { signInAs } from "./support/session";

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
