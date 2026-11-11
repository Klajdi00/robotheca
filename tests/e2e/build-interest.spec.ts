import { expect, type TestInfo, test } from "@playwright/test";
import { type Person, pool, signInAs } from "./support/session";

// "I'd build this" (track A, B13): a signed-in person marks a robot they
// would build; the page shows how many people did, from three, never who.
// Open since the owner's yes to its /privacy lines (2026-11-11,
// /privacy#build-interest). One robot and one person per project (they run in
// parallel); the rows are removed afterwards.

const SLOW = { timeout: 30_000 };
const slugOf = (info: TestInfo) =>
  info.project.name === "phone" ? "so-101" : "lekiwi";
const people: string[] = [];

test.afterAll(async () => {
  await pool.query(`DELETE FROM "BuildInterest" WHERE "userId" = ANY($1)`, [
    people,
  ]);
  await pool.query(`DELETE FROM "user" WHERE id = ANY($1)`, [people]);
});

test("signed out, the button leads to sign-in and back", async ({
  page,
}, info) => {
  const slug = slugOf(info);
  await page.goto(`/robots/${slug}`);
  const link = page
    .getByRole("link", { name: "I'd build this: sign in first" })
    .first();
  await expect(link).toBeVisible(SLOW);
  await expect(link).toHaveAttribute(
    "href",
    `/login?next=${encodeURIComponent(`/robots/${slug}`)}`,
  );
});

test("a member marks a robot and takes the mark back; the count shows from three people", async ({
  page,
  context,
}, info) => {
  test.setTimeout(90_000);
  const slug = slugOf(info);
  const id = `e2e-builder-${info.project.name}`;
  const others = [`${id}-b`, `${id}-c`];
  people.push(id, ...others);
  const me: Person = { id, name: "Builder", email: `${id}@example.com` };
  await pool.query(`DELETE FROM "BuildInterest" WHERE "userId" = ANY($1)`, [
    [id, ...others],
  ]);

  await signInAs(context, me);
  await page.goto(`/robots/${slug}`);
  const button = page.getByRole("button", { name: "I'd build this" }).first();
  await expect(button).toBeEnabled(SLOW);
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText(/people would build this/)).toHaveCount(0);

  // One person: marked, and no number yet.
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true", SLOW);
  await expect(page.getByText(/people would build this/)).toHaveCount(0);

  // Still marked after the page is opened again.
  await page.reload();
  await expect(button).toHaveAttribute("aria-pressed", "true", SLOW);

  // Two more people (rows only): from three, the count shows.
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "false", SLOW);
  const robot = await pool.query(`SELECT id FROM "Robot" WHERE slug = $1`, [
    slug,
  ]);
  for (const other of others) {
    await pool.query(
      `INSERT INTO "BuildInterest" (id, "robotId", "userId") VALUES ($1, $2, $1)`,
      [other, robot.rows[0].id],
    );
  }
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true", SLOW);
  await expect(page.getByText("3 people would build this").first()).toBeVisible(
    SLOW,
  );

  // Taken back: below three, the number goes.
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "false", SLOW);
  await expect(page.getByText(/people would build this/)).toHaveCount(0);
});
