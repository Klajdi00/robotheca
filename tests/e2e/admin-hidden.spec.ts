import { expect, test } from "@playwright/test";
import { signInAs } from "./support/session";

// A signed-in person who is not an admin (like the owner's test account,
// Nexoryx-business, 2026-10-23) sees no admin page and no admin link:
// every admin page answers "not found", as if it did not exist.

const ADMIN_PAGES = [
  "/admin/stats",
  "/admin/survey",
  "/admin/reports",
  "/admin/suggestions",
  "/admin/software",
  "/admin/featured",
];

test("admin pages stay hidden from a signed-in non-admin", async ({
  page,
  context,
}) => {
  await signInAs(context, "bob");
  for (const path of ADMIN_PAGES) {
    expect((await page.request.get(path)).status(), path).toBe(404);
  }
  await page.goto("/");
  const account = page.locator("header details");
  await account.locator("summary").click();
  await expect(
    account.getByRole("link", { name: "Your account" }),
  ).toBeVisible();
  for (const name of [
    "Review suggestions",
    "Import from surveys",
    "Reports",
    "Dashboard",
    "Featured robots",
  ]) {
    await expect(account.getByRole("link", { name })).toHaveCount(0);
  }
});
