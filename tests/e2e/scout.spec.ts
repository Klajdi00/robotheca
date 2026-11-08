import { expect, test } from "@playwright/test";
import { signInAs } from "./support/session";

// The owner's scout page (track B item 2, 2026-11-08): admins only, as
// every admin page; a pasted x.com link is set aside with its note and
// never opened. Nothing is added to the queue, so nothing to clean up.

test("/admin/scout answers not found to a visitor and a non-admin", async ({
  page,
  context,
}) => {
  expect((await page.request.get("/admin/scout")).status()).toBe(404);
  await signInAs(context, "bob");
  expect((await page.request.get("/admin/scout")).status()).toBe(404);
});

test("an admin pastes an x.com link: set aside, not opened", async ({
  page,
  context,
}) => {
  await signInAs(context, "admin");
  await page.goto("/admin/scout");
  await expect(
    page.getByRole("heading", { level: 1, name: "Scout" }),
  ).toBeVisible();
  await page
    .getByLabel(/^Links to read/)
    .fill("Seen on https://x.com/someone/status/1234567890 today");
  await page.getByRole("button", { name: "Add to the survey queue" }).click();
  const outcome = page.getByRole("status").filter({ hasText: "added" });
  await expect(outcome).toContainText("Nothing new added.");
  await expect(
    outcome.getByRole("heading", { name: "Set aside, not opened" }),
  ).toBeVisible();
  await expect(outcome).toContainText(
    "https://x.com/someone/status/1234567890",
  );
  await expect(outcome).toContainText("never opened");
});
