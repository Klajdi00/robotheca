import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { signInAs } from "./support/session";

// On a 390px phone (the owner, 2026-10-23): the header is one row (logo,
// search, avatar) with the menu as one line that scrolls sideways;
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

test("the header is one row on a phone, the menu one line", async ({
  page,
  context,
}) => {
  await signInAs(context, "alice");
  await page.goto("/");
  const header = page.locator("header").first();
  const logo = header.getByRole("link", { name: /Robotheca/ }).first();
  const search = header.getByRole("link", { name: /^Search/ });
  const account = header.locator("summary");
  await expect(account).toBeVisible();
  // Logo, search and avatar on one row; only the avatar, no name.
  const row = await Promise.all(
    [logo, search, account].map(async (l) => (await l.boundingBox())!),
  );
  const middles = row.map((b) => b.y + b.height / 2);
  expect(Math.max(...middles) - Math.min(...middles)).toBeLessThan(12);
  expect(row[2].width).toBeLessThan(80);
  await expect(account).toHaveAccessibleName(/Account menu for @alice/);
  // The menu: every link on one line.
  const nav = header.getByRole("navigation", { name: "Main" });
  const links = nav.getByRole("link");
  const tops = await links.evaluateAll((els) =>
    els.map((e) => Math.round(e.getBoundingClientRect().top)),
  );
  expect(new Set(tops).size).toBe(1);
  expect((await header.boundingBox())!.height).toBeLessThan(140);
  await page.screenshot({ path: `${SHOTS}/header-signed-in.png` });
  await expectNoA11yViolations(page);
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

test("the parts list scrolls on a phone", async ({ page }) => {
  await page.goto("/robots/so-101");
  const table = page.locator("table", {
    has: page.locator("caption", { hasText: "Parts list" }),
  });
  await table.scrollIntoViewIfNeeded();
  const component = table.getByRole("columnheader", { name: "Component" });
  expect((await component.boundingBox())!.width).toBeGreaterThan(110);
  expect(
    await table.evaluate(
      (el) => el.parentElement!.scrollWidth >= el.parentElement!.clientWidth,
    ),
  ).toBe(true);
  await component.evaluate((el) =>
    el.scrollIntoView({ block: "start", inline: "nearest" }),
  );
  await page.screenshot({ path: `${SHOTS}/parts-list.png` });
});
