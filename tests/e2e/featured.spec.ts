import { expect, test } from "@playwright/test";
import { pool, signInAs } from "./support/session";

// The featured robot under the home page's headline (the owner,
// 2026-10-25), picked on /admin/featured. The seed robot LeKiwi stands in
// for Roboto Origin; the row is this spec's own, added and removed here.
test.describe.configure({ mode: "default" });

const ROW = "e2e-featured-lekiwi";
const ALT =
  "LeKiwi on a desk: a three-wheeled white base carrying a robot arm, its Raspberry Pi and cameras.";
const SHOTS = "test-results/featured";

test.beforeAll(async () => {
  await pool.query(
    `INSERT INTO "FeaturedRobot" (id, "robotId", position, "photoPath", "photoRef", "photoWidth", "photoHeight", "photoAlt", "photoLicense", "photoLicenseSource", "notWeaponAt", "updatedAt")
     SELECT $1, id, 1, 'media/lekiwi_real.jpg', "sourceRef", 4032, 3024, $2, 'Apache-2.0', 'The robot''s hardware license', now(), now()
     FROM "Robot" WHERE slug = 'lekiwi'
     ON CONFLICT DO NOTHING`,
    [ROW, ALT],
  );
});
test.afterAll(async () => {
  await pool.query(`DELETE FROM "FeaturedRobot" WHERE id = $1`, [ROW]);
});

test("the featured robot sits under the headline, its photo first", async ({
  page,
}, testInfo) => {
  await page.goto("/");
  const card = page.getByRole("region", { name: "LeKiwi" });
  await expect(card).toBeVisible();
  // Under the headline, before the subtitle and the search box.
  const h1 = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
  const box = (await card.boundingBox())!;
  const search = (await page.locator("#search-home").boundingBox())!;
  expect(box.y).toBeGreaterThan(h1.y + h1.height - 1);
  expect(search.y).toBeGreaterThan(box.y + box.height - 1);

  // The photo: described, loaded at once, the only image that is.
  const photo = card.getByRole("img", { name: ALT });
  await expect(photo).toHaveAttribute("loading", "eager");
  await expect(photo).toHaveAttribute("fetchpriority", "high");
  await expect(photo).toHaveAttribute("width", "4032");
  await expect(page.locator('img[fetchpriority="high"]')).toHaveCount(1);
  await expect(card.locator("figcaption")).toContainText(
    "Photo: @SIGRobotics-UIUC · Apache-2.0 · source file",
  );

  // A plain link search engines follow, and what the card says.
  const link = card.getByRole("link", { name: "See the build of LeKiwi" });
  await expect(link).toHaveAttribute("href", "/robots/lekiwi");
  await expect(card).toContainText("Featured robot");
  await expect(card).toContainText("Created by @SIGRobotics-UIUC");
  await expect(card).toContainText("Apache-2.0 (hardware)");
  await expect(card.getByRole("list", { name: "Tags" })).toContainText(
    "Wheeled",
  );
  // One "Featured" on the page: the automatic row is "Best documented".
  await expect(
    page.getByRole("region", { name: "Best documented", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);

  await link.focus();
  await expect(link).toBeFocused();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({
    path: `${SHOTS}/${testInfo.project.name}-home.png`,
  });
});

test("an admin sees the picks and why a robot cannot be featured", async ({
  page,
  context,
}, testInfo) => {
  await signInAs(context, "admin");
  await page.goto("/admin/featured");
  await expect(
    page.getByRole("heading", { name: "Featured robots", level: 1 }),
  ).toBeVisible();
  const picks = page.getByRole("region", { name: /The picks/ });
  await expect(picks).toContainText("LeKiwi");
  await expect(picks).toContainText("Passes every rule");
  await expect(
    page.getByRole("region", { name: "The next weeks" }),
  ).toContainText("This week: LeKiwi");

  // A robot whose license leaves commercial use unknown: refused, and why.
  await page.getByLabel("Its address or slug").fill("rebot-devarm-b601-dm");
  await page.getByRole("button", { name: "Check the rules" }).click();
  await expect(page.getByText("It cannot be featured:")).toBeVisible();
  await expect(page.getByText(/do not allow commercial use/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Feature this robot" }),
  ).toHaveCount(0);

  // A robot that passes: its photos, the description, the license, the tick.
  await page.getByLabel("Its address or slug").fill("so-101");
  await page.getByRole("button", { name: "Check the rules" }).click();
  await expect(page.getByText("The robot passes the rules")).toBeVisible();
  await expect(page.getByLabel("What the photo shows")).toBeVisible();
  await expect(page.getByLabel(/not designed to injure people/)).toBeVisible();
  await page.screenshot({
    path: `${SHOTS}/${testInfo.project.name}-admin.png`,
    fullPage: true,
  });
});

test("no featured robot: the home page has no card", async ({ page }) => {
  await pool.query(`DELETE FROM "FeaturedRobot" WHERE id = $1`, [ROW]);
  await page.goto("/");
  await expect(page.getByText("Featured robot", { exact: true })).toHaveCount(
    0,
  );
  // The first row's photos load first again.
  expect(
    await page.locator('img[fetchpriority="high"]').count(),
  ).toBeGreaterThan(0);
});
