import { expect, test } from "@playwright/test";
import { signInAs } from "./support/session";

// The Monday numbers are public; the admins' stats are not (the owner,
// 2026-10-21).

test("the Monday numbers are public at /numbers", async ({ page }) => {
  await page.goto("/numbers");
  await expect(
    page.getByRole("heading", { level: 1, name: "Robotheca in numbers" }),
  ).toBeVisible();
  const main = page.getByRole("main");
  await expect(main).toContainText("Ready to build");
  await expect(main).toContainText(/\d+% of robots show a photo/);
  await expect(main).toContainText(/\d+% show a cost/);
  await expect(main).toContainText("would start a build");
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "In numbers" }),
  ).toHaveAttribute("href", "/numbers");
});

test("the stats page is for admins only", async ({ page, browser }) => {
  const response = await page.goto("/admin/stats");
  expect(response?.status()).toBe(404);

  const admin = await browser.newContext();
  await signInAs(admin, "admin");
  const stats = await admin.newPage();
  await stats.goto("/admin/stats");
  await expect(
    stats.getByRole("heading", { level: 1, name: "Stats" }),
  ).toBeVisible();
  await expect(stats.getByRole("region", { name: "By week" })).toBeVisible();
  const signIns = stats.getByRole("region", {
    name: "Sign-ins and email links per day",
  });
  await expect(signIns).toContainText("Numbers only");
  // The day the link counts began (their migration); days before it show
  // "–", not 0.
  await expect(signIns).toContainText(
    /email links since \d{1,2} [A-Z][a-z]+ \d{4}\./,
  );
  // What happened to email sign-in links (the owner, 2026-10-30).
  for (const column of [
    "Links sent",
    "Held",
    "Refused",
    "Stopped",
    "Throwaway",
  ]) {
    await expect(
      signIns.getByRole("columnheader", { name: column, exact: true }),
    ).toBeVisible();
  }
  await expect(
    stats.getByRole("region", { name: "Waiting for review" }),
  ).toContainText("Open reports");

  // The account menu leads admins there; nobody else sees the link.
  await stats.goto("/");
  await stats
    .locator("summary")
    .filter({ hasText: "Account menu for" })
    .click();
  await expect(stats.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
    "href",
    "/admin/stats",
  );
  await admin.close();

  const member = await browser.newContext();
  await signInAs(member, "alice");
  const home = await member.newPage();
  await home.goto("/");
  await home.locator("summary").filter({ hasText: "Account menu for" }).click();
  await expect(home.getByRole("link", { name: "Your account" })).toBeVisible();
  await expect(home.getByRole("link", { name: "Dashboard" })).toHaveCount(0);
  await member.close();
});
