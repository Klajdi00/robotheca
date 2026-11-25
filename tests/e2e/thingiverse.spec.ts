import { expect, test } from "@playwright/test";
import {
  THINGIVERSE_DESIGNS,
  thingUrl,
} from "../../src/lib/robots/thingiverse";
import { refreshPages } from "./support/refresh";
import { pool } from "./support/session";

// A Thingiverse design (the owner, 2026-11-05): Robotheca keeps the
// information on the page, but every link that leaves Robotheca goes to the
// design's page on Thingiverse (licence names to their standard text on
// spdx.org); no 3D viewer or Try it on Robotheca. Here LeKiwi stands in for
// a Thingiverse design while the test runs. No request ever reaches
// thingiverse.com.

const SLOW = { timeout: 30_000 };
const design = THINGIVERSE_DESIGNS[0];
const THING = thingUrl(design);
/** The original design's folder, credited first (thingiverse.ts). */
const ORIGINAL = design.original?.url ?? "";
let original = "";

test.describe.configure({ mode: "serial" });

test.beforeAll(async () => {
  const { rows } = await pool.query(
    `SELECT "sourceRepo" FROM "Robot" WHERE slug = 'lekiwi'`,
  );
  original = rows[0].sourceRepo;
  await pool.query(
    `UPDATE "Robot" SET "sourceRepo" = $1 WHERE slug = 'lekiwi'`,
    [design.repo],
  );
  await refreshPages();
});

test.afterAll(async () => {
  await pool.query(
    `UPDATE "Robot" SET "sourceRepo" = $1 WHERE slug = 'lekiwi'`,
    [original],
  );
  await refreshPages();
});

test("a Thingiverse design's page links only to Thingiverse, and has no 3D viewer", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await page.route(/thingiverse\.com/, (route) => route.abort());
  await expect
    .poll(async () => {
      await refreshPages();
      await page.goto("/robots/lekiwi");
      return page
        .getByRole("link", { name: /^Download on Thingiverse/ })
        .count();
    }, SLOW)
    .toBeGreaterThan(0);

  const main = page.locator("main");
  const hrefs = await main
    .locator("a[href]")
    .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  // Not one link to GitHub, anywhere on the page's content, but the credit
  // to ODRI's original design (the owner, 2026-11-11: "ODRI's original
  // first, linked to their folder"; the file and download links stay on
  // Thingiverse).
  expect(
    hrefs.filter((h) => /github(usercontent)?\.com/.test(h) && h !== ORIGINAL),
  ).toEqual([]);
  expect(hrefs).toContain(ORIGINAL);
  // Every other link that leaves Robotheca goes to the design's Thingiverse
  // page, or a licence's standard text.
  const outside = hrefs.filter(
    (h) =>
      !h.startsWith(new URL(page.url()).origin) && !h.startsWith("mailto:"),
  );
  expect(outside.length).toBeGreaterThan(0);
  for (const h of outside) {
    expect(
      h === THING ||
        h === ORIGINAL ||
        h.startsWith("https://spdx.org/licenses/"),
      h,
    ).toBe(true);
  }
  // No 3D viewer on Robotheca: its button opens the design's page.
  await expect(
    page.getByRole("button", { name: /View the parts in 3D/ }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /^View in 3D on Thingiverse/ }),
  ).toHaveAttribute("href", THING);
  await expect(
    page.getByRole("link", { name: /Try it in the browser/ }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: /^Ask the creator on Thingiverse/ }),
  ).toBeVisible();
  // No GitHub-only facts.
  await expect(main).not.toContainText("Last checked on GitHub");
  await expect(main).not.toContainText("Issues on GitHub");
});

test("its files and Try it pages send the visitor to Thingiverse", async ({
  request,
}) => {
  for (const path of [
    "/robots/lekiwi/files",
    "/robots/lekiwi/files/README.md",
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBeGreaterThanOrEqual(300);
    expect(response.status(), path).toBeLessThan(400);
    expect(response.headers().location, path).toBe(THING);
  }
  // Never a Try it page on Robotheca: sent on, or none.
  const tryIt = await request.get("/robots/lekiwi/try", { maxRedirects: 0 });
  expect([307, 308, 404]).toContain(tryIt.status());
  if (tryIt.status() !== 404) expect(tryIt.headers().location).toBe(THING);
});
