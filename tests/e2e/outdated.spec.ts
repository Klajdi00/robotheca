import { expect, test } from "@playwright/test";
import { pool, signInAs } from "./support/session";

// "Report outdated info" (item 22.16b): anyone tells Robotheca something on
// a robot page has changed; the admins read it on /admin/reports, apart
// from the legal reports, and mark it done. Hidden on the site until the
// owner's yes to the /privacy words (on here: CORRECTIONS_PREVIEW=1).

const SLOW = { timeout: 30_000 };
const MARK = "E2E outdated:";
const texts: string[] = [];

test.afterAll(async () => {
  await pool.query(`DELETE FROM "Correction" WHERE text = ANY($1)`, [texts]);
});

test("anyone can report outdated info; an admin reads it and marks it done", async ({
  page,
  browser,
}, info) => {
  test.setTimeout(60_000);
  const text = `${MARK} ${info.project.name}: the servo is now $14.90 at the shop linked.`;
  texts.push(text);

  await page.goto("/robots/lekiwi");
  await page.getByRole("link", { name: "Report outdated info" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Report outdated info",
    SLOW,
  );

  // Nothing filled in: what is missing is named.
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText("Choose what it is about.")).toBeVisible(SLOW);
  await expect(page.getByText(/Say what is out of date/)).toBeVisible();

  await page.getByRole("radio", { name: "Cost" }).check();
  await page.getByLabel("What has changed?").fill(text);
  await page.getByRole("button", { name: "Send" }).click();
  await expect(
    page.getByRole("heading", { name: "Thank you: it was sent" }),
  ).toBeVisible(SLOW);

  // The admins' list, apart from the legal reports.
  const admin = await browser.newContext();
  await signInAs(admin, "admin");
  const queue = await admin.newPage();
  await queue.goto("/admin/reports");
  await expect(
    queue.getByRole("heading", { name: "Outdated info" }),
  ).toBeVisible(SLOW);
  const card = queue.getByRole("listitem").filter({ hasText: text });
  await expect(card).toContainText("New");
  await expect(card).toContainText("Cost");
  await expect(card).toContainText("LeKiwi");
  await expect(card).toContainText("no email");
  await card.getByRole("button", { name: "Done" }).click();
  await expect(card).toContainText(/ · done /, SLOW);
  await expect(card.getByRole("button", { name: "Done" })).toHaveCount(0);
  await admin.close();
});

test("only admins see the list", async ({ page }) => {
  await page.goto("/admin/reports");
  await expect(
    page.getByRole("heading", { name: "Outdated info" }),
  ).toHaveCount(0);
});
