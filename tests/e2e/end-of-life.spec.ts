import { expect, test } from "@playwright/test";
import { pool } from "./support/session";
import { refreshPages } from "./support/refresh";

// An archived project the review agent published (label "end_of_life")
// says so under its licences (the owner, 2026-10-30, ExoMy: "show that its
// repository is archived and no longer updated"). The label is added to a
// seed robot for this test, then removed. One row for both projects:
// desktop only.

const SLUG = "open-duck-mini-v2";
const NOTE = "End of life: its repository is archived on GitHub";

test.describe.configure({ mode: "default" });

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "one shared database row");
  await pool.query(
    `UPDATE "Robot" SET labels = array_append(labels, 'end_of_life')
     WHERE slug = $1 AND NOT ('end_of_life' = ANY(labels))`,
    [SLUG],
  );
  await refreshPages();
});
test.afterEach(async ({}, testInfo) => {
  if (testInfo.project.name !== "desktop") return;
  await pool.query(
    `UPDATE "Robot" SET labels = array_remove(labels, 'end_of_life') WHERE slug = $1`,
    [SLUG],
  );
  await refreshPages();
});

test("an archived robot's page says its repository is no longer updated", async ({
  page,
}) => {
  await page.goto(`/robots/${SLUG}`);
  await expect(page.getByRole("note").filter({ hasText: NOTE })).toBeVisible();
});

test("a robot without the label shows no such note", async ({ page }) => {
  await page.goto("/robots/so-101");
  await expect(page.getByText(NOTE)).toHaveCount(0);
});
