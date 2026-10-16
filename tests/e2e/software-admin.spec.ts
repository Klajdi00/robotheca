import { expect, test } from "@playwright/test";
import { pool, signInAs } from "./support/session";

// Phase 10, step 6: /admin/software is for admins only; an entry the
// weekly check could not settle waits there, and a person's review settles
// it (here a dual license and a README conflict explained away).

// The desktop and phone projects run at the same time: each has its own
// entry, and one worker per project runs this file in order.
test.describe.configure({ mode: "default" });

const slugOf = (project: string) => `e2e-software-review-${project}`;
const nameOf = (project: string) => `E2E Zenoh ${project}`;

test.beforeAll(async ({}, info) => {
  const SLUG = slugOf(info.project.name);
  const ID = SLUG;
  await pool.query(`DELETE FROM "Software" WHERE slug = $1`, [SLUG]);
  await pool.query(
    `INSERT INTO "Software" (id, slug, name, category, type, "sourceUrl", platform, "codeLicense", "commercialUse", "licenseSources", "updatedAt")
     VALUES ($1, $2, $4, 'MIDDLEWARE', 'LIBRARY', $5, 'GITHUB', 'Apache-2.0', 'YES', $3, now())`,
    [
      ID,
      SLUG,
      JSON.stringify({
        commit: "a".repeat(40),
        files: [{ path: "LICENSE", id: "Apache-2.0" }],
        problem: null,
        readme: { path: "README.md", named: ["EPL-2.0", "Apache-2.0"] },
        conflict: ["EPL-2.0"],
      }),
      nameOf(info.project.name),
      `https://github.com/example/${SLUG}`,
    ],
  );
});

test.afterAll(async ({}, info) => {
  await pool.query(`DELETE FROM "Software" WHERE slug = $1`, [
    slugOf(info.project.name),
  ]);
});

test("only admins see the software catalogue's admin page", async ({
  browser,
}) => {
  const anyone = await browser.newContext();
  const page = await anyone.newPage();
  const answer = await page.goto("/admin/software");
  expect(answer?.status()).toBe(404);
  await anyone.close();

  const bob = await browser.newContext();
  await signInAs(bob, "bob");
  const bobs = await bob.newPage();
  expect((await bobs.goto("/admin/software"))?.status()).toBe(404);
  await bob.close();
});

test("an admin settles an entry the check could not", async ({ browser }) => {
  const SLUG = slugOf(test.info().project.name);
  const NAME = nameOf(test.info().project.name);
  const admin = await browser.newContext();
  await signInAs(admin, "admin");
  const page = await admin.newPage();
  await page.goto("/admin/software");
  await expect(
    page.getByRole("heading", { level: 1, name: "Software catalogue" }),
  ).toBeVisible();

  const waiting = page
    .getByRole("region", { name: "Waiting for you" })
    .or(page.locator("section", { hasText: "Waiting for you" }));
  const entry = waiting.getByRole("listitem").filter({ hasText: NAME });
  await expect(entry).toBeVisible();
  await expect(
    entry.getByText("Conflicting license statements", { exact: true }),
  ).toBeVisible();

  await entry.getByText("Review", { exact: true }).click();
  await entry.getByLabel(/^Code license/).fill("EPL-2.0 OR Apache-2.0");
  await entry.getByLabel(/^Difficulty/).selectOption("INTERMEDIATE");
  await entry
    .getByRole("checkbox", { name: /^The README's other licenses/ })
    .check();
  await entry.getByRole("button", { name: "Save the review" }).click();

  // Saved: the page is refreshed and the settled entry leaves the queue.
  const saved = async () =>
    (
      await pool.query(
        `SELECT "codeLicense", "commercialUse", difficulty, review FROM "Software" WHERE slug = $1`,
        [SLUG],
      )
    ).rows[0];
  await expect
    .poll(async () => (await saved()).codeLicense)
    .toBe("EPL-2.0 OR Apache-2.0");
  expect(await saved()).toMatchObject({
    codeLicense: "EPL-2.0 OR Apache-2.0",
    commercialUse: "YES",
    difficulty: "INTERMEDIATE",
    review: { by: "e2e-admin", dismissedConflicts: ["EPL-2.0"] },
  });

  // Settled: it no longer waits, and the conflict label is gone.
  await page.reload();
  await expect(
    page
      .locator("section", { hasText: "Waiting for you" })
      .getByRole("listitem")
      .filter({ hasText: NAME }),
  ).toHaveCount(0);
  const settled = page.getByRole("listitem").filter({ hasText: NAME });
  await expect(settled).toBeVisible();
  await expect(
    settled.getByText("Conflicting license statements", { exact: true }),
  ).toHaveCount(0);
  await admin.close();
});
