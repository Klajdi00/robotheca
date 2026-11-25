import { expect, test } from "@playwright/test";
import { refreshPages } from "./support/refresh";
import { pool } from "./support/session";

// The Robot ID card's front (track C, brief 4; its place, the owner's
// choice B of 2026-11-11): at the top of "Licence and credits", reached by
// the header's "Robot ID" link, and as the page's share image. SO-101's
// values are its seed file's (seed/so-101.robot.yaml: arm, beginner,
// Apache-2.0 for both). A robot of this test's own (non-commercial
// licence, a photo listed, nothing priced): no photo shown, no cost line.
// The test database has had no numbering run: no RBT number shows.

test.describe.configure({ mode: "default" });

const slug = () => `e2e-idcard-${test.info().project.name}`;

test.beforeAll(async ({}, info) => {
  const s = `e2e-idcard-${info.project.name}`;
  await pool.query(`DELETE FROM "Robot" WHERE slug = $1`, [s]);
  await pool.query(
    `INSERT INTO "Robot" (id, slug, status, "robotYaml", name, summary, category, difficulty,
       "hardwareLicense", "softwareLicense", "commercialUse", "sourceRepo", "sourceRef",
       "sourceOwner", files, buildability, "buildabilityScore", "updatedAt")
     VALUES ($1, $1, 'PUBLISHED', 'test', 'Test ID card robot',
       'A test robot for the ID card, under a non-commercial licence.', 'other',
       'intermediate', 'CC-BY-NC-SA-4.0', 'CC-BY-NC-SA-4.0', 'NO', $2, $3,
       'e2e-idcard', $4, $5, 40, now())`,
    [
      s,
      `https://github.com/e2e-idcard/${s}`,
      "c".repeat(40),
      JSON.stringify({ images: ["photo.jpg"] }),
      // Measured at its pinned commit, as every published GitHub robot is:
      // /explore's order test reads every card's score while this robot
      // exists (the full check of e07134c, 2026-11-11).
      JSON.stringify({
        version: 2,
        total: 40,
        outOf: 100,
        commitSha: "c".repeat(40),
        components: [],
        // Every stored score has it (src/lib/score/buildability.ts): the
        // page's score section reads it (the full check of f4ee882).
        closedParts: { names: [], points: 0, hint: null },
        measuredAt: "2026-11-11T00:00:00.000Z",
      }),
    ],
  );
  await refreshPages();
});

test.afterAll(async ({}, info) => {
  await pool.query(`DELETE FROM "Robot" WHERE slug = $1`, [
    `e2e-idcard-${info.project.name}`,
  ]);
});

const card = (page: import("@playwright/test").Page) =>
  page.getByRole("region", { name: /^Robot ID/ });

test("SO-101's card, reached from the header's Robot ID link", async ({
  page,
}) => {
  await page.goto("/robots/so-101");
  await page
    .getByRole("link", { name: /^Robot ID/ })
    .first()
    .click();
  await expect(page).toHaveURL(/#id-card$/);
  const c = card(page);
  await expect(c).toBeInViewport();
  // It opens "Licence and credits".
  await expect(
    page
      .getByRole("region", { name: /Licence and credits/ })
      .locator("#id-card"),
  ).toHaveCount(1);
  await expect(c).toContainText("SO-101");
  const facts = c.locator("dl");
  await expect(facts).toContainText("Robot arm");
  await expect(facts).toContainText("Beginner");
  await expect(c).toContainText("Apache-2.0, hardware and software");
  await expect(c).toContainText("Commercial use: Allowed");
  await expect(c).toContainText(/Licences read from the files/);
  // No numbering run on the test database: no number, no placeholder.
  await expect(c).not.toContainText("RBT-");
  // The QR code with the same address beside it as a link.
  await expect(
    c.getByRole("img", { name: /^QR code to .*\/robots\/so-101$/ }),
  ).toBeVisible();
  await expect(
    c.getByRole("link", { name: /\/robots\/so-101$/ }),
  ).toHaveAttribute("href", "/robots/so-101");
});

test("a robot whose photo may not be shown and with no cost", async ({
  page,
}) => {
  await page.goto(`/robots/${slug()}`);
  const c = card(page);
  await expect(c).toContainText("Test ID card robot");
  await expect(c.locator("img")).toHaveCount(0);
  await expect(c).toContainText("Photo on GitHub");
  // Only the facts held: no cost, joints or times, never a placeholder.
  await expect(c.locator("dt")).toHaveText(["Type", "Level"]);
  await expect(c).toContainText("Commercial use: Not allowed");
  await expect(c).toContainText(
    "Licences read from the files at commit ccccccc",
  );
});

test("the share image is the card, a PNG of 1200×630", async ({ page }) => {
  const response = await page.request.get("/robots/so-101/opengraph-image");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");
  const png = await response.body();
  // The PNG header's width and height (bytes 16 to 23).
  expect(png.readUInt32BE(16)).toBe(1200);
  expect(png.readUInt32BE(20)).toBe(630);
});
