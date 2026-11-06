import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

// The owner's report of 2026-11-06: the home page's blue band ("Your robot
// is on GitHub? Share it here.") looked disabled, pale for a long time,
// while the top line stopped at about 90%. Back on the page a click had
// left, the navigation bar ran again and the whole page was dimmed for 10
// seconds. The band must be at full colour and usable 1 second after the
// page loads, and after Back, with its text at WCAG AA in both themes.

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const BAND = 'section[aria-labelledby="home-import"]';

/** How the band looks now: its opacity with every parent's, and the bar. */
async function bandState(page: Page) {
  return page.evaluate((selector) => {
    const band = document.querySelector(selector);
    let opacity = 1;
    for (let el = band; el; el = el.parentElement) {
      opacity *= Number(getComputedStyle(el).opacity);
    }
    const title = document.getElementById("home-import");
    return {
      opacity,
      title: title ? getComputedStyle(title).color : null,
      bar: document.querySelector(".navigation-progress") !== null,
    };
  }, BAND);
}

async function expectFullColourAfterOneSecond(page: Page) {
  await page.locator(BAND).scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  expect(await bandState(page)).toEqual({
    opacity: 1,
    title: "rgb(255, 255, 255)",
    bar: false,
  });
  const field = page.getByLabel("GitHub repository link");
  await expect(field).toBeEditable();
  await field.fill("github.com/you/your-robot");
  await expect(field).toHaveValue("github.com/you/your-robot");
  await expect(page.getByRole("button", { name: "Import" })).toBeEnabled();
}

test("the import band is at full colour 1 second after the page loads, and after Back", async ({
  page,
}) => {
  await page.goto("/");
  await expectFullColourAfterOneSecond(page);

  // A click to another page, then the browser's Back button.
  await page.locator("html[data-navigation-ready]").waitFor({
    state: "attached",
    timeout: 30_000,
  });
  await page.locator('main a[href^="/robots/"]').first().click();
  await expect(page).toHaveURL(/\/robots\//, { timeout: 30_000 });
  await expect(page.locator(".navigation-progress")).toHaveCount(0);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expectFullColourAfterOneSecond(page);
});

test("the import band's text passes WCAG AA in both themes", async ({
  page,
}) => {
  const check = async () => {
    await page.addScriptTag({ content: AXE });
    const violations = await page.evaluate(async (selector) => {
      const axe = (window as unknown as { axe: typeof import("axe-core") }).axe;
      const result = await axe.run(
        { include: [selector] },
        { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] } },
      );
      return result.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`);
    }, BAND);
    expect(violations).toEqual([]);
  };
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
  await check();
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await check();
  // Back to light for the next tests in this browser.
  await page.getByRole("button", { name: "Switch to light theme" }).click();
});
