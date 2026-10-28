import { expect, type Page, test } from "@playwright/test";
import { pool } from "./support/session";
import { refreshPages } from "./support/refresh";

// The build guide in English (Phase 7). A translation of Koch v1.1's README
// is written into the database for this test (the worker writes real ones),
// then removed. One row for both projects: desktop only.

const SLUG = "koch-v1-1";
const ID = "e2e-guide-translation";
// Two sections: the second one's answers were refused.
const SECTIONS = [
  {
    text: [
      "# Koch arm in English",
      "Print the parts, then [read the wiring notes](docs/wiring.md).",
      "![](media/arm.png)",
    ].join("\n\n"),
    translated: true,
  },
  {
    text: "## 组装\n\n这部分没有翻译。",
    translated: false,
    problem: "new_links",
  },
];
const TRANSLATION = SECTIONS.map((s) => s.text).join("\n\n");

test.beforeEach(async ({}, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "one shared database row");
  await pool.query(
    `INSERT INTO "Translation" (id, "robotId", path, "commitSha", "fromLanguage", text, sections, untranslated, usage)
     SELECT $1, id, 'README.md', "sourceRef", 'zh', $2, $4::jsonb, 1, '{}'::jsonb FROM "Robot" WHERE slug = $3
     ON CONFLICT ("robotId", path) DO UPDATE SET text = EXCLUDED.text, sections = EXCLUDED.sections`,
    [ID, TRANSLATION, SLUG, JSON.stringify(SECTIONS)],
  );
  await refreshPages();
});
test.afterEach(async ({}, testInfo) => {
  if (testInfo.project.name !== "desktop") return;
  await pool.query(`DELETE FROM "Translation" WHERE id = $1`, [ID]);
  await refreshPages();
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

  const credit = guide
    .getByRole("note")
    .filter({ hasText: "Machine-translated" });
  // (Links say "opens in a new tab" to screen readers.)
  await expect(credit).toContainText(
    /^Machine-translated by Robotheca from the original in Chinese( \(opens in a new tab\))?\. License: Apache-2\.0/,
  );
  await expect(
    credit.getByRole("link", { name: /original in Chinese/ }),
  ).toHaveAttribute(
    "href",
    /^https:\/\/github\.com\/[^/]+\/[^/]+\/blob\/[0-9a-f]{40}\/README\.md$/,
  );

  // Only the refused section stays in Chinese, and says so.
  const refused = guide.getByRole("note").filter({
    hasText: "This section couldn't be translated automatically.",
  });
  await expect(refused).toHaveCount(1);
  await expect(
    refused.getByRole("link", { name: /Read the original/ }),
  ).toBeVisible();
  await expect(guide.getByText("这部分没有翻译。")).toBeVisible();

  // The README's headings sit under the section's own.
  await expect(
    guide.getByRole("heading", { level: 3, name: "Koch arm in English" }),
  ).toBeVisible();
  // Pictures are re-encoded by Robotheca, with a text alternative.
  await expect(
    guide.getByRole("img", { name: "Picture: arm.png" }),
  ).toHaveAttribute(
    "src",
    /^\/_next\/image\?url=https%3A%2F%2Fraw\.githubusercontent\.com%2F/,
  );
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
  await expect(
    page.getByRole("note").filter({ hasText: "Machine-translated" }),
  ).toBeVisible();
});
