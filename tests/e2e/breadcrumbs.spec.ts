import { expect, type Page, test } from "@playwright/test";

// Breadcrumbs for search engines match the visible trail, and /guides lists
// the guides (track C, the brief of 2026-11-09, item 4). The names are read
// from the page itself, not written here: the seed decides them.

async function trails(page: Page) {
  const data = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const list = data
    .map((text) => JSON.parse(text))
    .find((d) => d["@type"] === "BreadcrumbList");
  const nav = page.getByRole("navigation", { name: "Breadcrumb" });
  const visible = [
    ...(await nav.getByRole("link").allTextContents()),
    (await nav.locator('[aria-current="page"]').textContent()) ?? "",
  ].map((t) => t.trim());
  return {
    data: list.itemListElement.map((i: { name: string }) => i.name),
    items: list.itemListElement.map((i: { item: string }) => i.item),
    visible,
  };
}

test("a robot page's breadcrumb data is its visible trail", async ({
  page,
}) => {
  await page.goto("/robots/so-101");
  const { data, items, visible } = await trails(page);
  expect(data).toEqual(visible);
  expect(data[0]).toBe("Robots");
  expect(items[0]).toMatch(/\/explore$/);
  expect(items.at(-1)).toMatch(/\/robots\/so-101$/);
});

test("/guides lists the guides, and a guide leads back to it", async ({
  page,
}) => {
  await page.goto("/guides");
  await expect(
    page.getByRole("heading", { level: 1, name: "Guides" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: /The cheapest open-source humanoids to build/ })
    .click();
  await expect(page).toHaveURL(/\/guides\/cheapest-humanoids$/);
  const { data, visible } = await trails(page);
  expect(data).toEqual(visible);
  await page
    .getByRole("navigation", { name: "Breadcrumb" })
    .getByRole("link", { name: "Guides" })
    .click();
  await expect(page).toHaveURL(/\/guides$/);
});
