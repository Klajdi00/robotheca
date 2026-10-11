import { expect, test } from "@playwright/test";
import { cubeStl } from "../fixtures/stl";

// "Try it in the browser" (Phase 8): SO-101 in MuJoCo. Its meshes are
// replaced by small cubes so the test does not download 16 MB from GitHub;
// the URDF and the creator's MuJoCo files come from GitHub at the pinned
// commit, as for visitors.

const READY = '[data-simulator-state="ready"]';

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
    await page.getByRole("link", { name: "Try it in the browser" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Try SO-101 in the browser",
    );
    await page.waitForLoadState("networkidle");
    // Nothing of MuJoCo is downloaded before the visitor starts it.
    expect(wasm).toEqual([]);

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
});
