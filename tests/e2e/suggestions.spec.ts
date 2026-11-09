import { expect, test } from "@playwright/test";
import { pool, signInAs } from "./support/session";

// "Suggest a correction" (track A, B12, the owner's yes of 2026-11-08):
// from the "Before you build" card, a signed-in person suggests a new cost,
// tools, level or time with a source; an admin reads it on /admin/reports.
// Open since the owner's yes to its /privacy lines (2026-11-08,
// /privacy#suggestions). LeKiwi is a seed robot others use: the admin declines,
// never accepts.

const SLOW = { timeout: 30_000 };
const MARK = "E2E suggestion:";
const sources: string[] = [];

test.afterAll(async () => {
  await pool.query(
    `DELETE FROM "CorrectionSuggestion" WHERE source = ANY($1)`,
    [sources],
  );
});

test("signed out: no link, and the page asks to sign in", async ({ page }) => {
  await page.goto("/robots/lekiwi");
  const card = page.getByRole("region", { name: "Before you build" });
  await expect(card).toBeVisible();
  await expect(
    card.getByRole("link", { name: /Suggest a correction/ }),
  ).toHaveCount(0);
  await page.goto("/robots/lekiwi/suggest?field=level");
  await expect(page.getByRole("link", { name: "Sign in" })).toHaveAttribute(
    "href",
    `/login?next=${encodeURIComponent("/robots/lekiwi/suggest?field=level")}`,
  );
});

test("a member suggests a level; an admin reads and declines it", async ({
  page,
  context,
  browser,
}, info) => {
  test.setTimeout(60_000);
  const source = `${MARK} ${info.project.name}, the creator's README says advanced`;
  sources.push(source);

  await signInAs(context, "alice");
  await page.goto("/robots/lekiwi");
  const card = page.getByRole("region", { name: "Before you build" });
  await card.getByRole("link", { name: "Suggest a correction: level" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Suggest a correction",
    SLOW,
  );
  // The page's level is chosen to start with (the seed's intermediate).
  await expect(page.getByRole("radio", { name: "Intermediate" })).toBeChecked();
  await expect(
    page.getByRole("checkbox", { name: /Credit me by my name/ }),
  ).not.toBeChecked();

  // No source: the form says what is missing.
  await page.getByRole("radio", { name: "Advanced" }).check();
  await page.getByRole("button", { name: "Send the suggestion" }).click();
  await expect(page.getByText(/Say where you read it/)).toBeVisible(SLOW);

  await page.getByRole("radio", { name: "Advanced" }).check();
  await page.getByLabel("Where did you read it?").fill(source);
  await page.getByRole("checkbox", { name: /Credit me by my name/ }).check();
  await page.getByRole("button", { name: "Send the suggestion" }).click();
  await expect(
    page.getByRole("heading", { name: "Thank you: it was sent" }),
  ).toBeVisible(SLOW);

  const admin = await browser.newContext();
  await signInAs(admin, "admin");
  const queue = await admin.newPage();
  await queue.goto("/admin/reports");
  await expect(
    queue.getByRole("heading", { name: "Suggested corrections" }),
  ).toBeVisible(SLOW);
  const item = queue.getByRole("listitem").filter({ hasText: source });
  await expect(item).toContainText("New");
  await expect(item).toContainText("LeKiwi");
  await expect(item).toContainText("Advanced");
  await expect(item).toContainText("@alice");
  await expect(item).toContainText("credit by name: yes");
  await item.getByRole("button", { name: "Decline" }).click();
  await expect(item).toContainText("Declined", SLOW);
  await expect(item.getByRole("button", { name: "Decline" })).toHaveCount(0);
  await admin.close();

  // Declined: the page is as it was, and credits no one.
  await page.goto("/robots/lekiwi");
  await expect(
    page.getByRole("region", { name: "Before you build" }),
  ).toContainText("Intermediate");
});

test("only admins see the suggestions", async ({ page }) => {
  await page.goto("/admin/reports");
  await expect(
    page.getByRole("heading", { name: "Suggested corrections" }),
  ).toHaveCount(0);
});
