import { expect, test } from "@playwright/test";

// Search inside parts lists (item 22.19): LeKiwi's and SO-101's parts lists
// name STS3215 servos (the seed). Explore's "In the parts list" field, its
// chip and each card's line; the notice under a name search; /search's
// "In parts lists".

test("the parts-list field finds the robots that use a part", async ({
  page,
}) => {
  await page.goto("/explore?part=STS-3215");
  await expect(
    page.getByRole("link", { name: /Parts list: “STS-3215”/ }),
  ).toBeVisible();
  const lekiwi = page.locator("article").filter({ hasText: "LeKiwi" });
  await expect(lekiwi).toContainText("In its parts list");
  await expect(lekiwi).toContainText(/STS3215/i);
  await expect(
    page.locator("article").filter({ hasText: "SO-101" }),
  ).toHaveCount(1);
});

test("a name search says when its words are in parts lists", async ({
  page,
}) => {
  await page.goto("/explore?q=sts3215");
  const notice = page.getByText(
    /“sts3215” is in the parts lists of \d+ robots?\./,
  );
  await expect(notice).toBeVisible();
  await page.getByRole("link", { name: /^Show (them|it)$/ }).click();
  await expect(page).toHaveURL(/\/explore\?part=sts3215$/);
  await expect(
    page.locator("article").filter({ hasText: "LeKiwi" }),
  ).toHaveCount(1);
});

test("/search lists the robots whose parts list names it", async ({ page }) => {
  await page.goto("/search?q=sts3215");
  const section = page.getByRole("region", { name: /In parts lists/ });
  await expect(section).toBeVisible();
  await expect(
    section.locator("article").filter({ hasText: "LeKiwi" }),
  ).toContainText("In its parts list");
});
