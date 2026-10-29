import { expect, type Page, test } from "@playwright/test";
import { PEOPLE, pool, signInAs } from "./support/session";

test.afterAll(async () => {
  await pool.query(`DELETE FROM "user" WHERE id = $1`, [PEOPLE.alice.id]);
});

// The header of a signed-in user with a GitHub profile picture. Missed before:
// the picture's address was refused by the image config and the whole page
// crashed after sign-in (2026-10-05).

/** The browser's request for the avatar, through the image optimizer. */
const AVATAR =
  /\/_next\/image\?url=https%3A%2F%2Favatars\.githubusercontent\.com/;

// A 1×1 PNG, so the test does not depend on GitHub serving the picture.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
);

async function home(page: Page) {
  await page.goto("/");
  // The page itself rendered, not an error screen.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Open-source robots you can actually build",
  );
  return page.locator("summary").filter({ hasText: "Account menu for" });
}

test("a signed-in user with a GitHub avatar sees it in the header", async ({
  page,
  context,
}) => {
  await signInAs(context, "alice");
  await page.route(AVATAR, (route) =>
    route.fulfill({ body: PNG, contentType: "image/png" }),
  );
  const menu = await home(page);
  const picture = menu.locator('[data-avatar="picture"]');
  await expect(picture).toBeVisible();
  await expect(menu).toContainText("@alice");

  // The image optimizer accepts the address (400 = refused by next.config).
  const src = await picture.getAttribute("src");
  expect(src).toMatch(AVATAR);
  expect((await page.request.get(src!)).status()).not.toBe(400);
});

test("an avatar that cannot load falls back to the initial", async ({
  page,
  context,
}) => {
  await signInAs(context, "alice");
  await page.route(AVATAR, (route) =>
    route.fulfill({ status: 404, body: "Not found" }),
  );
  const menu = await home(page);
  await expect(menu.locator('[data-avatar="initial"]')).toHaveText("A");
  await expect(menu.locator('[data-avatar="picture"]')).toHaveCount(0);
});
