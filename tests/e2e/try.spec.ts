import { expect, test } from "@playwright/test";
import { cubeStl } from "../fixtures/stl";
import { refreshPages } from "./support/refresh";
import { pool } from "./support/session";

// "Try it in the browser" (Phase 8): SO-101 in MuJoCo. Its meshes are
// replaced by small cubes so the test does not download 16 MB from GitHub;
// the URDF and the creator's MuJoCo files come from GitHub at the pinned
// commit, as for visitors. The button shows only for a robot the worker
// loaded in MuJoCo at its pinned commit (item 22.2, 2026-11-04): the
// worker's check is written here, as the worker would write it.

const READY = '[data-simulator-state="ready"]';

/** The worker's check of a seed robot, its viewer files as the checked ones. */
async function storeCheck(slug: string, ok: boolean) {
  await pool.query(
    `UPDATE "RobotModel" m SET simulation = jsonb_build_object(
       'commit', r."sourceRef", 'files', m.files, 'missing', '[]'::jsonb,
       'ok', $2::boolean, 'source', CASE WHEN $2 THEN 'urdf' END,
       'error', CASE WHEN $2 THEN NULL ELSE 'MuJoCo couldn''t read the URDF' END,
       'checkedAt', now()::text)
     FROM "Robot" r WHERE r.id = m."robotId" AND r.slug = $1`,
    [slug, ok],
  );
}

test.beforeAll(async () => {
  await storeCheck("so-101", true);
  await refreshPages();
});

test.describe("Try it in the browser", () => {
  test.setTimeout(150_000);

  test("SO-101 runs on the creator's motors, within its joint limits", async ({
    page,
  }) => {
    await page.route(/raw\.githubusercontent\.com\/.*\.stl$/i, (route) =>
      route.fulfill({ body: Buffer.from(cubeStl(0.03)) }),
    );
    const wasm: string[] = [];
    page.on("request", (r) => {
      if (r.url().endsWith(".wasm")) wasm.push(r.url());
    });

    await page.goto("/robots/so-101");
    // The layouts' robot page has it twice (by the 3D view and in the
    // Simulation section), both to the same page: the first one.
    await page
      .getByRole("link", { name: "Try it in the browser" })
      .first()
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Try SO-101 in the browser",
    );
    await page.waitForLoadState("networkidle");
    // Nothing of MuJoCo is downloaded before the visitor starts it, and the
    // size and wait are said first (the owner, 2026-11-04).
    expect(wasm).toEqual([]);
    await expect(
      page.getByText(/^This robot's files are at most .*: loading takes /),
    ).toBeVisible();

    await page.getByRole("button", { name: "Start the simulation" }).click();
    await expect(page.locator(READY)).toBeVisible({ timeout: 120_000 });
    expect(wasm.length).toBeGreaterThan(0);
    await expect(page.getByText(/the creator's MuJoCo scene/)).toBeVisible();

    const motors = page.getByRole("group", { name: "The creator's motors" });
    // Readable names (the model calls it shoulder_pan).
    const pan = motors.getByRole("slider", { name: "Shoulder pan" });
    await expect(motors.getByRole("slider")).toHaveCount(6);
    // The robot moves at once (the demo), until a slider is used.
    await expect(
      page.getByRole("button", { name: "Stop the demo" }),
    ).toBeVisible();
    // The slider ends are the model's own limits (±110° for shoulder_pan).
    await pan.focus();
    await page.keyboard.press("End");
    await expect(pan).toHaveAttribute("aria-valuetext", "110°");
    await expect(
      page.getByRole("button", { name: "Play the demo" }),
    ).toBeVisible();
    await page.keyboard.press("Home");
    await expect(pan).toHaveAttribute("aria-valuetext", "-110°");

    await page.getByLabel("Gravity").uncheck();
    await page.getByLabel("Show where parts touch").check();
    await page.getByRole("button", { name: "Reset the pose" }).click();
    await expect(pan).toHaveAttribute("aria-valuetext", "0°");
    await page.getByRole("button", { name: "Close" }).click();
    await expect(
      page.getByRole("button", { name: "Start the simulation" }),
    ).toBeVisible();
  });

  test("a robot without a URDF has no simulation", async ({ page }) => {
    const response = await page.goto("/robots/koriobots/try");
    expect(response?.status()).toBe(404);
  });

  // PAROL6 has a URDF; the worker could not load it (a robot of its own:
  // SO-101's check is shared by every test above).
  test("a robot the worker could not load has no button and no page", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "one shared database row");
    await storeCheck("parol6", false);
    await refreshPages();
    try {
      await page.goto("/robots/parol6");
      await expect(
        page.getByRole("heading", { level: 1, name: "PAROL6" }),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Try it in the browser" }),
      ).toHaveCount(0);
      const response = await page.goto("/robots/parol6/try");
      expect(response?.status()).toBe(404);
    } finally {
      await pool.query(
        `UPDATE "RobotModel" SET simulation = NULL
         WHERE "robotId" = (SELECT id FROM "Robot" WHERE slug = 'parol6')`,
      );
      await refreshPages();
    }
  });
});
