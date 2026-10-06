import { expect, type Page, test } from "@playwright/test";
import { pool } from "./support/session";

// The build guide in English (Phase 7). A translation of Koch v1.1's README
// is written into the database for this test (the worker writes real ones),
// then removed. One row for both projects: desktop only.

const SLUG = "koch-v1-1";
const ID = "e2e-guide-translation";
const TRANSLATION = [
  "# Koch arm in English",
  "Print the parts, then [read the wiring notes](docs/wiring.md).",
  "## 组装",
  "这部分没有翻译。",
].join("\n\n");

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "one shared database row");
  await pool.query(
    `INSERT INTO "Translation" (id, "robotId", path, "commitSha", "fromLanguage", text, untranslated, usage)
     SELECT $1, id, 'README.md', "sourceRef", 'zh', $2, 1, '{}'::jsonb FROM "Robot" WHERE slug = $3
     ON CONFLICT ("robotId", path) DO UPDATE SET text = EXCLUDED.text`,
    [ID, TRANSLATION, SLUG],
  );
});
test.afterEach(async ({}, testInfo) => {
  if (testInfo.project.name !== "desktop") return;
  await pool.query(`DELETE FROM "Translation" WHERE id = $1`, [ID]);
});

async function fakeOriginal(page: Page) {
  await page.route("https://raw.githubusercontent.com/**", (route) =>
    route.fulfill({
      status: 200,
      body: "# 科赫机械臂\n\n原文。",
      headers: { "access-control-allow-origin": "*" },
    }),
  );
}

test("the robot page shows the guide in English, and the original on demand", async ({
  page,
}) => {
  await fakeOriginal(page);
  await page.goto(`/robots/${SLUG}`);
  const guide = page.getByRole("region", { name: "Build guide" });
  // The guide loads as the visitor scrolls toward it.
  await guide.scrollIntoViewIfNeeded();
  await expect(
    guide.getByRole("button", { name: "English (translated)" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(guide.getByRole("note")).toContainText(
    "Translated from Chinese by Robotheca",
  );
  await expect(guide.getByRole("note")).toContainText(
    "One part is still in Chinese",
  );
  // The README's headings sit under the section's own.
  await expect(
    guide.getByRole("heading", { level: 3, name: "Koch arm in English" }),
  ).toBeVisible();
  await expect(guide).toContainText(
    "The English translation is by Robotheca, shared under the same license.",
  );
  // Links inside the guide stay on Robotheca.
  await expect(
    guide.getByRole("link", { name: "read the wiring notes" }),
  ).toHaveAttribute("href", `/robots/${SLUG}/files/docs/wiring.md`);

  await guide.getByRole("button", { name: "Original (Chinese)" }).click();
  await expect(guide.getByRole("heading", { name: "科赫机械臂" })).toBeVisible({
    timeout: 30_000,
  });
});

test("the files browser opens a translated guide in English", async ({
  page,
}) => {
  await fakeOriginal(page);
  await page.goto(`/robots/${SLUG}/files/README.md`);
  await expect(
    page.getByRole("heading", { level: 2, name: "Koch arm in English" }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(
    page.getByRole("button", { name: "English (translated)" }),
  ).toHaveAttribute("aria-pressed", "true");
});
