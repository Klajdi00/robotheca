import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { signInAs } from "./support/session";

// On a 390px phone (the owner, 2026-10-23; the redesign, 2026-10-28): the
// header is one row (logo, theme, avatar, Menu) and the Menu holds search
// and the links;
// Markdown tables scroll in their own box instead of squeezing columns to
// one letter, and a full address shows as its site; the parts list scrolls.

test.use({ viewport: { width: 390, height: 844 } });

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const SHOTS = "test-results/mobile";

async function expectNoA11yViolations(page: Page) {
  await page.addScriptTag({ content: AXE });
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import("axe-core") }).axe;
    const result = await axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
    });
    return result.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`);
  });
  expect(violations).toEqual([]);
}

test("the header is one row on a phone, the Menu holds the links", async ({
  page,
  context,
}) => {
  await signInAs(context, "alice");
  await page.goto("/");
  const header = page.locator("header").first();
  const logo = header.getByRole("link", { name: /Robotheca/ }).first();
  const theme = header.getByRole("button", { name: /theme/ });
  const account = header.locator("summary");
  const menu = header.getByRole("button", { name: "Menu" });
  await expect(account).toBeVisible();
  // Logo, theme, avatar and Menu on one row; only the avatar, no name.
  const row = await Promise.all(
    [logo, theme, account, menu].map(async (l) => (await l.boundingBox())!),
  );
  const middles = row.map((b) => b.y + b.height / 2);
  expect(Math.max(...middles) - Math.min(...middles)).toBeLessThan(12);
  expect(row[2].width).toBeLessThan(80);
  // The avatar is never squeezed out of the row, down to a 360px phone.
  expect(row[2].width).toBeGreaterThanOrEqual(40);
  await page.setViewportSize({ width: 360, height: 800 });
  const squeezed = await page.evaluate(() => {
    const row = document.querySelector("header > div > div")!;
    const summary = document.querySelector("header summary")!;
    return {
      overflow: row.scrollWidth - row.clientWidth,
      avatar: Math.round(summary.getBoundingClientRect().width),
    };
  });
  expect(squeezed.overflow).toBeLessThanOrEqual(0);
  expect(squeezed.avatar).toBeGreaterThanOrEqual(40);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(account).toHaveAccessibleName(/Account menu for @alice/);
  expect((await header.boundingBox())!.height).toBeLessThan(80);
  // The links are in the Menu, with search; signed in, no "Log in".
  await expect(header.getByRole("navigation", { name: "Main" })).toBeHidden();
  await menu.click();
  const panel = header.getByRole("navigation", { name: "Menu" });
  await expect(panel.getByRole("link", { name: "Robots" })).toBeVisible();
  await expect(
    header.getByRole("searchbox", {
      name: "Search robots, software and AI models",
    }),
  ).toBeVisible();
  await expect(panel.getByRole("link", { name: "Log in" })).toHaveCount(0);
  await page.screenshot({ path: `${SHOTS}/header-signed-in.png` });
  await expectNoA11yViolations(page);
  // Escape closes it.
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
});

test("a Markdown table scrolls on a phone, with readable columns", async ({
  page,
}) => {
  const path = "hardware/BOM.md";
  await page.route("https://raw.githubusercontent.com/**", (route) =>
    decodeURIComponent(route.request().url()).endsWith(`/${path}`)
      ? route.fulfill({
          status: 200,
          headers: { "access-control-allow-origin": "*" },
          body: [
            "# Bill of materials",
            "",
            "| Part | Quantity | Unit price (USD) | Supplier | Notes |",
            "|---|---|---|---|---|",
            "| Dynamixel XL330-M077-T servo | 8 | 27.49 | https://www.robotis.us/dynamixel-xl330-m077-t/ | Use the included M2 screws |",
            "| 692ZZ ball bearing (pack of 10) | 2 | 9.99 | https://www.amazon.com/uxcell-Groove-Bearings-Double-Shielded/dp/B082PR238V/ref=sr_1_2 | Only 12 needed |",
          ].join("\n"),
        })
      : route.fulfill({ status: 404, body: "Not found" }),
  );
  await page.goto(`/robots/koriobots/files/${path}`);
  const box = page.getByRole("group", { name: "Table, scrolls sideways" });
  await expect(box).toBeVisible({ timeout: 30_000 });
  // The table is wider than the phone and scrolls in its box.
  expect(await box.evaluate((el) => el.scrollWidth > el.clientWidth + 20)).toBe(
    true,
  );
  // No column squeezed: each header cell keeps a readable width.
  const widths = await box
    .locator("th")
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
  for (const w of widths) expect(w).toBeGreaterThan(95);
  // A full address shows as its site, the address still there for all.
  const shop = box.getByRole("link", { name: /amazon\.com\/uxcell/ });
  await expect(shop).toHaveText(/^amazon\.com/);
  await expect(shop).toHaveAttribute(
    "href",
    /^https:\/\/www\.amazon\.com\/uxcell/,
  );
  await page.screenshot({ path: `${SHOTS}/markdown-table.png` });
  await box.evaluate((el) => el.scrollTo({ left: 400 }));
  await page.screenshot({ path: `${SHOTS}/markdown-table-scrolled.png` });
  await expectNoA11yViolations(page);
});

// The redesign (2026-10-29): on a phone the parts list is one block per
// line (quantity, part, amount, unit price and shop), never a table that
// scrolls sideways; the table is for wide screens.
test("the parts list fits a phone: one block per line, nothing sideways", async ({
  page,
}) => {
  await page.goto("/robots/so-101");
  const bom = page.locator("#bom");
  await expect(bom.locator("table")).toBeHidden();
  const list = bom.getByRole("list", { name: "Parts list" });
  await list.scrollIntoViewIfNeeded();
  // One block per line of the table (section headings aside).
  const lines = await bom.locator("tbody tr:has(td)").count();
  expect(lines).toBeGreaterThan(0);
  await expect(
    list.getByRole("listitem").filter({ hasText: /^×/ }),
  ).toHaveCount(lines);
  await expect(bom).toContainText("Total for one robot");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    ),
  ).toBe(0);
  await page.screenshot({ path: `${SHOTS}/parts-list.png` });
});
