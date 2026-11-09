import { expect, test } from "@playwright/test";

// "≈" prices in the visitor's currency (item 22.10, the owner's choice 4C
// of 2026-11-08): the default from the browser's languages, the menu
// beside Sort, "Change currency" on a robot page. The other specs run in
// an euro-area browser (playwright.config.ts: en-IE). Koriobots states its
// cost in US dollars ($972.06).

test.describe("prices in the visitor's currency", () => {
  test.use({ locale: "en-GB" });

  test("a browser in the UK sees ≈ £; the menu beside Sort changes it", async ({
    page,
  }) => {
    await page.goto("/explore?q=koriobots");
    const card = page.getByRole("article");
    await expect(card).toContainText("$972.06");
    await expect(card).toContainText(/≈ £\d[\d,]*/);
    await expect(page.getByText(/^≈ £ values are approximate/)).toBeVisible();
    const menu = page.getByRole("combobox", { name: "≈ prices in" });
    await expect(menu).toHaveValue("GBP");
    // Its own currency: no "≈" beside the creator's price.
    await menu.selectOption("USD");
    await expect(card).not.toContainText("≈");
    await menu.selectOption("EUR");
    await expect(card).toContainText(/≈ €\d[\d,]*/);
    // Kept in this browser for the next page.
    await page.reload();
    await expect(page.getByRole("article")).toContainText(/≈ €\d[\d,]*/);
  });

  test("a robot page offers Change currency after the cost", async ({
    page,
  }) => {
    await page.goto("/robots/koriobots");
    // The cost sits in "Before you build" (track A, B12).
    const info = page.getByRole("region", { name: "Before you build" });
    await expect(info).toContainText(/approx\. £\d[\d,]*/);
    await info.getByRole("button", { name: "Change currency" }).click();
    await info
      .getByRole("combobox", { name: "≈ prices in" })
      .selectOption("JPY");
    await expect(info).toContainText(/approx\. ¥\d[\d,]*/);
    // The creator's price never changes.
    await expect(info).toContainText("$972.06");
  });
});
