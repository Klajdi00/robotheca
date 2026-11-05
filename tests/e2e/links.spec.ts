import { expect, test } from "@playwright/test";
import { signInAs } from "./support/session";

// The weekly link check's page for admins (item 22.16c): each site robot
// pages link to, whether it is checked and why. The check itself never
// runs in test mode (no request leaves the computer).

test("an admin reads which sites are checked, and why", async ({ browser }) => {
  const admin = await browser.newContext();
  await signInAs(admin, "admin");
  const page = await admin.newPage();
  await page.goto("/admin/links");
  await expect(
    page.getByRole("heading", { level: 1, name: "Link check" }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(
    page.getByRole("heading", { name: /^May be broken \(\d+\)$/ }),
  ).toBeVisible();
  const sites = page.getByRole("table");
  await expect(sites).toContainText("Why");
  await expect(sites.getByRole("row").nth(1)).toBeVisible();
  await admin.close();
});

test("only admins see it", async ({ page }) => {
  expect((await page.goto("/admin/links"))?.status()).toBe(404);
});
