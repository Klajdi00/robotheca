import { expect, type Page, test } from "@playwright/test";
import { signInAs } from "./support/session";

// The header's menus (the owner's phone screenshots, 2026-11-04, item 22.9):
// the account menu closes after a tap on one of its links, a tap outside
// and Escape; only one menu is open at a time; on a phone the account sits
// at the far right, after Menu, its menu on the right edge.

const accountButton = (page: Page) =>
  page.locator("summary").filter({ hasText: "Account menu for" });
const accountMenu = (page: Page) => page.locator("header details");

test.beforeEach(async ({ context }) => {
  await signInAs(context, "alice");
});

test("the account menu closes after a link, a tap outside and Escape", async ({
  page,
}) => {
  await page.goto("/start");
  await accountButton(page).click();
  await expect(accountMenu(page)).toHaveAttribute("open", "");
  await page.getByRole("link", { name: "Your favourites" }).click();
  await expect(page).toHaveURL(/\/account\/favourites$/);
  await expect(accountMenu(page)).not.toHaveAttribute("open", "");

  await accountButton(page).click();
  await expect(accountMenu(page)).toHaveAttribute("open", "");
  await page.locator("main").click({ position: { x: 5, y: 5 } });
  await expect(accountMenu(page)).not.toHaveAttribute("open", "");

  await accountButton(page).click();
  await expect(accountMenu(page)).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(accountMenu(page)).not.toHaveAttribute("open", "");
  await expect(accountButton(page)).toBeFocused();
});

test("the account menu offers My workshop after Your favourites", async ({
  page,
}) => {
  await page.goto("/start");
  await accountButton(page).click();
  const links = accountMenu(page).locator("> div a");
  const names = await links.allTextContents();
  const favourites = names.indexOf("Your favourites");
  expect(favourites).toBeGreaterThan(-1);
  expect(names.slice(favourites, favourites + 3)).toEqual([
    "Your favourites",
    "My workshop",
    "Your account",
  ]);
  await accountMenu(page).getByRole("link", { name: "My workshop" }).click();
  await expect(page).toHaveURL(/\/account\/workshop$/);
});

test("on a phone, one menu at a time and the account at the far right", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "the Menu button is for phones");
  await page.goto("/start");
  const menu = page.getByRole("button", { name: "Menu" });

  // The account after Menu, its menu ending at the header's right edge.
  // Both measured once the account is shown: Menu moves left when it
  // appears (a full run once measured Menu before, 2026-11-04).
  await expect(accountButton(page)).toBeVisible();
  await expect
    .poll(async () => {
      const menuBox = (await menu.boundingBox())!;
      const accountBox = (await accountButton(page).boundingBox())!;
      return accountBox.x - (menuBox.x + menuBox.width);
    })
    .toBeGreaterThan(-1);

  await accountButton(page).click();
  const panel = accountMenu(page).locator("> div");
  const rule = (await page
    .locator("header > div > div")
    .first()
    .boundingBox())!;
  const panelBox = (await panel.boundingBox())!;
  expect(
    Math.abs(panelBox.x + panelBox.width - (rule.x + rule.width)),
  ).toBeLessThanOrEqual(2);

  // Menu closes the account menu…
  await menu.click();
  await expect(accountMenu(page)).not.toHaveAttribute("open", "");
  await expect(page.getByRole("button", { name: "Close" })).toBeVisible();
  // …and the account menu closes Menu.
  await accountButton(page).click();
  await expect(accountMenu(page)).toHaveAttribute("open", "");
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );

  // A link in Menu closes it, even to the page already shown.
  await page.getByRole("button", { name: "Menu" }).click();
  await page
    .getByRole("navigation", { name: "Menu" })
    .getByRole("link", { name: "Robots" })
    .click();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
});
