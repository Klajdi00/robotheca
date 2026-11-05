import { expect, test } from "@playwright/test";
import { refreshPages } from "./support/refresh";
import { pool, signInAs } from "./support/session";

// The featured robot (the owner, 2026-10-25), picked on /admin/featured:
// the first of the home page's six photos since the redesign (2026-10-28).
// The seed robot LeKiwi stands in for Roboto Origin; the row is this
// spec's own, added and removed here.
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

test("the featured robot is the first of the six home photos (the owner, 2026-10-28)", async ({
  page,
}, testInfo) => {
  // The home page is a ready copy: make it again with this spec's pick. A
  // copy another test's visit was already making can land just after the
  // refresh, made before this spec's row (a full run, 2026-10-29): refresh
  // again until the pick shows. On the site an admin's pick goes through
  // its own action, which makes the copy again at once.
  const photos = page.getByRole("list", { name: "Robots in the catalogue" });
  const first = photos.getByRole("listitem").first();
  await expect
    .poll(
      async () => {
        await refreshPages();
        await page.goto("/");
        return first.getByRole("link").getAttribute("href");
      },
      { timeout: 30_000 },
    )
    .toBe("/robots/lekiwi");
  await expect(first).toContainText("LeKiwi");
  await expect(first).toContainText("Wheeled");

  // The chosen photo: described, loaded at once, the only image asked first.
  const photo = first.getByRole("img", { name: ALT });
  await expect(photo).toHaveAttribute("loading", "eager");
  await expect(photo).toHaveAttribute("fetchpriority", "high");
  await expect(page.locator('img[fetchpriority="high"]')).toHaveCount(1);
  // Its credit under the photos, and LeKiwi only once among the six.
  await expect(page.locator("figure").filter({ has: photos })).toContainText(
    "First photo: @SIGRobotics-UIUC · Apache-2.0 · source file",
  );
  await expect(photos.getByRole("link", { name: /^LeKiwi/ })).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);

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

test("no featured robot: the six photos are the best documented", async ({
  page,
}) => {
  await pool.query(`DELETE FROM "FeaturedRobot" WHERE id = $1`, [ROW]);
  // Refreshed until the change shows (lessons.md, 2026-10-29): the first
  // visit after a refresh may still get the old copy.
  await expect
    .poll(
      async () => {
        await refreshPages();
        await page.goto("/");
        return page.getByRole("img", { name: ALT }).count();
      },
      { timeout: 30_000 },
    )
    .toBe(0);
  await expect(page.getByText(/First photo:/)).toHaveCount(0);
  // The first photo still loads first.
  await expect(page.locator('img[fetchpriority="high"]')).toHaveCount(1);
});
