import { expect, test } from "@playwright/test";

test("home page shows the layout shell", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("link", { name: "Robotheca" }).first(),
  ).toBeVisible();
  const nav = page.getByRole("navigation", { name: "Main" });
  for (const label of ["Explore", "Import from GitHub", "Docs"]) {
    await expect(nav.getByRole("link", { name: label })).toBeVisible();
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Discover. Build. Improve. Real robots.",
  );
  await expect(page.getByRole("contentinfo")).toBeVisible();
});

test("no fake numbers: the robot list shows an empty state", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("No robots are published yet.")).toBeVisible();
});

test("no horizontal scroll", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("links and buttons are at least 44px tall", async ({ page }) => {
  await page.goto("/");
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("a, button")]
      .filter((el) => el.offsetParent !== null)
      .filter((el) => {
        const { width, height } = el.getBoundingClientRect();
        // width <= 1: visually hidden until focused (skip link)
        return width > 1 && height < 44;
      })
      .map((el) => el.textContent?.trim() || el.getAttribute("aria-label")),
  );
  expect(small).toEqual([]);
});

test("keyboard focus is visible", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();

  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const style = getComputedStyle(el);
    return { width: style.outlineWidth, style: style.outlineStyle };
  });
  expect(outline).toEqual({ width: "2px", style: "solid" });
});

test("unknown pages get the styled 404", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});
