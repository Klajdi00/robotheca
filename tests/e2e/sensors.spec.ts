import { expect, test } from "@playwright/test";
import { refreshPages } from "./support/refresh";
import { pool, signInAs } from "./support/session";

// Sensor tags (item 22.17, the owner, 2026-11-05): a sure tag shows on the
// robot page and in Explore's "Sensors" filter; a "Please check" one waits
// on /admin/sensors and shows only once an admin confirms it.

const SLOW = { timeout: 30_000 };
const SENSORS = [
  {
    tag: "imu",
    foundIn: "parts list",
    evidence: "BNO085 IMU",
    sure: true,
    rank: 4,
  },
  {
    tag: "rgbd_camera",
    foundIn: "README",
    evidence: "An Intel RealSense D405 on the wrist.",
    sure: false,
    rank: 2,
  },
];

async function setSensors(sensors: unknown, tags: string[]) {
  await pool.query(
    `UPDATE "Robot" SET sensors = $1, "sensorTags" = $2 WHERE slug = 'lekiwi'`,
    [sensors === null ? null : JSON.stringify(sensors), tags],
  );
  await refreshPages();
}

test.describe.configure({ mode: "serial" });
test.beforeAll(() => setSensors(SENSORS, ["imu"]));
test.afterAll(() => setSensors(null, []));

test("an admin confirms a tag; it then shows on the page and in Explore", async ({
  page,
  browser,
}) => {
  test.setTimeout(90_000);
  const sensorsOf = async () => {
    await refreshPages();
    await page.goto("/robots/lekiwi");
    // The facts show under the header on phones and in the side column on
    // desktop (item 21): the one in view.
    return page
      .locator("dt:visible", { hasText: /^Sensors$/ })
      .locator("xpath=following-sibling::dd[1]")
      .innerText()
      .catch(() => "");
  };
  await expect.poll(sensorsOf, SLOW).toBe("IMU");

  const admin = await browser.newContext();
  await signInAs(admin, "admin");
  const list = await admin.newPage();
  await list.goto("/admin/sensors");
  const card = list
    .getByRole("listitem")
    .filter({ hasText: "RealSense D405 on the wrist" });
  await expect(card).toContainText("RGB-D camera", SLOW);
  await expect(card).toContainText("LeKiwi");
  await expect(card).toContainText("a model named in the README");
  await card.getByRole("button", { name: /^Confirm/ }).click();
  await expect(card).toHaveCount(0, SLOW);
  await admin.close();

  // In the tags' own order (SENSOR_TAGS).
  await expect.poll(sensorsOf, SLOW).toBe("RGB-D camera, IMU");
  // Explore's list is a ready copy too: refreshed until the change shows.
  await expect
    .poll(async () => {
      await refreshPages();
      await page.goto("/explore?sensor=rgbd_camera");
      return page.getByRole("link", { name: /LeKiwi/ }).count();
    }, SLOW)
    .toBeGreaterThan(0);
  await expect(
    page.getByRole("link", { name: /RGB-D camera.*remove this filter/ }),
  ).toBeVisible();
});

test("only admins see the list", async ({ page }) => {
  const response = await page.goto("/admin/sensors");
  expect(response?.status()).toBe(404);
});
