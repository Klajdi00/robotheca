import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

// "Before you build" (track A, B12, the owner's yes of 2026-11-08): the
// card at the top of each robot page, on the seed robots. Each row shows
// the fact or "Unknown" with why, never a guess.

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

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

test("LeKiwi's card: cost, tools, level, time and licences", async ({
  page,
}) => {
  await page.goto("/robots/lekiwi");
  const card = page.getByRole("region", { name: "Before you build" });
  await expect(card).toBeVisible();
  // The page's own cost, with how it was reached.
  await expect(card).toContainText("€545.80");
  await expect(card.getByText("How we got this number")).toBeVisible();
  // seed/lekiwi.robot.yaml: difficulty intermediate.
  await expect(card).toContainText("Intermediate");
  await expect(card).toContainText("2 hours hands-on, 34 hours printing");
  await expect(card).toContainText("Apache-2.0");
  await expect(card).toContainText("Commercial use:");
  await expect(card).toContainText(
    /Read from the repository at commit [0-9a-f]{7}/,
  );
  await expect(
    card.getByRole("link", { name: "Something out of date? Tell us" }),
  ).toHaveAttribute("href", "/robots/lekiwi/outdated");
  await expectNoA11yViolations(page);
});

test("the facts the creator does not state share one line", async ({
  page,
}) => {
  // SO-101's seed states no hands-on or print time.
  await page.goto("/robots/so-101");
  const card = page.getByRole("region", { name: "Before you build" });
  await expect(card.getByText("Time", { exact: true })).toHaveCount(0);
  await expect(card.getByText("Unknown", { exact: true })).toHaveCount(0);
  const missing = card.locator("div", {
    has: page.getByText("Not known", { exact: true }),
  });
  await expect(missing.last()).toContainText(
    /time: not found in the creator's files\./i,
  );
});

test("the facts box no longer repeats the card's facts", async ({ page }) => {
  await page.goto("/robots/lekiwi");
  const info = page
    .getByRole("region", { name: "Project information" })
    .first();
  await expect(info).not.toContainText("Estimated cost");
  await expect(info).not.toContainText("Hands-on time");
  // What the card does not show stays there.
  await expect(info).toContainText("Buildability");
  await expect(info).toContainText("Parts");
});

test("signed out, no Suggest a correction link", async ({ page }) => {
  await page.goto("/robots/lekiwi");
  const card = page.getByRole("region", { name: "Before you build" });
  await expect(card).toBeVisible();
  await expect(
    card.getByRole("link", { name: "Suggest a correction" }),
  ).toHaveCount(0);
});
