import { expect, test } from "@playwright/test";

// Phone fixes of 2026-11-04 (the owner's screenshots, item 22.9 and the
// forum's item 22.13): at 360px the three tabs fit with no scrollbar,
// "Filters" stays in view while the results scroll, and /start has no emoji.

test.use({ viewport: { width: 360, height: 760 } });

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "phone widths");
});

for (const path of ["/explore", "/software", "/ai-models"]) {
  test(`${path}: the tabs fit, nothing scrolls sideways`, async ({ page }) => {
    await page.goto(path);
    const tabs = page
      .getByRole("navigation", { name: "Explore" })
      .locator("ul");
    const { scroll, client } = await tabs.evaluate((ul) => ({
      scroll: ul.scrollWidth,
      client: ul.clientWidth,
    }));
    expect(scroll).toBeLessThanOrEqual(client);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBe(0);
  });
}

// Explore only: the browser tests' database publishes no software, so the
// Software and AI models pages show their empty state there (checked by eye
// on 2026-11-04 with real entries: the same bar).
test("Explore: Filters stays in view while the results scroll", async ({
  page,
}) => {
  await page.goto("/explore");
  const filters = page.getByRole("button", { name: /^Filters/ });
  await expect(filters).toHaveCount(1);
  await page.mouse.wheel(0, 1800);
  await expect(filters).toBeInViewport();
  await filters.click();
  await expect(page.getByRole("heading", { name: "Filters" })).toBeVisible();
});

// The robot.yaml guide (item 22.14) and About (22.26.7), 2026-11-04: long
// code paths and addresses must wrap or scroll inside their own box.
for (const path of [
  "/robotheca-yaml",
  "/robotheca-yaml/check",
  "/robotheca-yaml/spec",
  "/about",
]) {
  test(`${path}: nothing scrolls sideways`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBe(0);
  });
}

test("/start has no emoji before the three kinds", async ({ page }) => {
  await page.goto("/start");
  const titles = page.locator("main h2");
  await expect(titles.first()).toBeVisible();
  for (const text of await titles.allInnerTexts()) {
    expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
  }
});
