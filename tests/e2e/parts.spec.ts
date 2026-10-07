import { expect, type Page, test } from "@playwright/test";
import { type Person, pool, signInAs } from "./support/session";

// "What can I build with my parts?" (Phase 8) on the seed robots: SO-101's
// parts list names 12 STS3215 servos (three gear ratios) and a 3D printer.

async function addPart(page: Page, label: string, quantity: number) {
  const add = page.getByRole("button", { name: `Add ${label}` });
  // Typing before the page is interactive is lost: type again until the
  // suggestion shows.
  await expect(async () => {
    await page.getByLabel("Find a part by model number").fill(label);
    await expect(add).toBeVisible({ timeout: 1000 });
  }).toPass();
  await add.click();
  await page.getByLabel(`How many ${label}`).fill(String(quantity));
}

const buildNow = (page: Page) =>
  page.getByRole("region", { name: /You can build now/ });
const almost = (page: Page) =>
  page.getByRole("region", { name: /Missing only a few parts/ });

test("parts and tools show what you can build, kept in this browser", async ({
  page,
}) => {
  await page.goto("/parts");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "What can I build with my parts?",
  );

  await addPart(page, "STS3215", 11);
  const so101 = almost(page).getByRole("article").filter({ hasText: "SO-101" });
  await expect(so101).toContainText("You have some of: STS3215 (11 of 12)");
  await expect(so101).toContainText("A tool: 3D printer");
  // The creator's own lines, with their gear ratios.
  await expect(so101).toContainText("1/191 gear");

  await page.getByLabel("How many STS3215").fill("12");
  await page.getByLabel("3D printer").check();
  await expect(
    buildNow(page).getByRole("article").filter({ hasText: "SO-101" }),
  ).toContainText("Uses your: STS3215 ×12");
  await expect(page.getByRole("status")).toContainText(
    "Saved in this browser only",
  );

  await page.reload();
  await expect(page.getByLabel("How many STS3215")).toHaveValue("12");
  await expect(buildNow(page)).toContainText("SO-101");
});

test.describe("signed in", () => {
  // One person per project: desktop and phone run at the same time.
  let person: Person;
  test.beforeEach(({}, testInfo) => {
    const id = `e2e-parts-${testInfo.project.name}`;
    person = { id, name: id, email: `${id}@example.com` };
  });
  // In this block: tests in other blocks may run at the same time in
  // another worker.
  test.afterAll(async ({}, testInfo) => {
    await pool.query(`DELETE FROM "user" WHERE id = $1`, [
      `e2e-parts-${testInfo.project.name}`,
    ]);
  });

  test("a signed-in person's list moves to the account, in their data, and clears", async ({
    page,
    context,
  }) => {
    await page.goto("/parts");
    await addPart(page, "STS3215", 4);
    await expect(page.getByRole("status")).toContainText("this browser only");

    await signInAs(context, person);
    await page.reload();
    await expect(page.getByRole("status")).toContainText(
      "The list from this browser is now saved to your account.",
    );
    await expect
      .poll(async () => {
        const { rows } = await pool.query(
          `SELECT parts FROM "OwnedParts" WHERE "userId" = $1`,
          [person.id],
        );
        return rows[0]?.parts;
      })
      .toEqual([{ key: "STS3215", label: "STS3215", quantity: 4 }]);
    expect(
      await page.evaluate(() => localStorage.getItem("robotheca:my-parts:v1")),
    ).toBeNull();

    const data = await (await page.request.get("/account/data")).json();
    expect(data.partsYouOwn.parts).toEqual([
      { key: "STS3215", label: "STS3215", quantity: 4 },
    ]);

    await page
      .getByRole("button", { name: "Clear my parts and tools" })
      .click();
    await expect(page.getByRole("status")).toContainText(
      "Saved to your account",
    );
    await expect
      .poll(async () => {
        const { rowCount } = await pool.query(
          `SELECT 1 FROM "OwnedParts" WHERE "userId" = $1`,
          [person.id],
        );
        return rowCount;
      })
      .toBe(0);
  });
});
