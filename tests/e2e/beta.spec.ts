import { expect, test } from "@playwright/test";
import { pool } from "./support/session";
import { refreshPages } from "./support/refresh";

// Public beta steps 3b and 6 (2026-10-14): the "Works with AI" label with
// its proof, and "Order this board" for a creator's own shared project.

const SLOW = { timeout: 30_000 };

test("robots that work with AI have their proof and a collection", async ({
  page,
}) => {
  await page.goto("/collections/works-with-ai");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Robots that work with AI",
    SLOW,
  );
  await expect(
    page.getByRole("link", { name: "SO-101", exact: true }).first(),
  ).toBeVisible();

  // The proof, linked to the file it rests on.
  await page.goto("/robots/so-101");
  await expect(page.locator("#ai")).toContainText("Runs LeRobot", SLOW);
  // No proof, no label.
  await page.goto("/robots/parol6");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible(SLOW);
  await expect(page.locator("#ai")).toHaveCount(0);
});

test("Order this board opens the creator's shared project, with nothing added", async ({
  page,
}) => {
  const url =
    "https://www.pcbway.com/project/shareproject/E2E_test_board_1a2b3c4d.html";
  const links = [
    {
      maker: "pcbway",
      url,
      source: "admin",
      checkedAt: "2026-10-14T00:00:00.000Z",
    },
  ];
  await pool.query(
    `UPDATE "Robot" SET "orderLinks" = $1::jsonb WHERE slug = 'koch-v1-1'`,
    [JSON.stringify(links)],
  );
  try {
    // A ready copy: refreshed until the change shows, never once
    // (lessons.md, 2026-10-29).
    await expect
      .poll(async () => {
        await refreshPages();
        await page.goto("/robots/koch-v1-1");
        return page
          .getByRole("link", { name: /Order this board on PCBWay/ })
          .count();
      }, SLOW)
      .toBeGreaterThan(0);
    const order = page.getByRole("link", {
      name: /Order this board on PCBWay/,
    });
    // The plain project address: no referral or affiliate code.
    await expect(order).toHaveAttribute("href", url, SLOW);
    await expect(order).toHaveAttribute("rel", /noopener/);
    await expect(
      page.getByText(/Robotheca earns nothing from this link/),
    ).toBeVisible();
    await expect(page.getByText(/receives 10% of the PCB order/)).toBeVisible();
  } finally {
    await pool.query(
      `UPDATE "Robot" SET "orderLinks" = NULL WHERE slug = 'koch-v1-1'`,
    );
    await refreshPages();
  }
});
