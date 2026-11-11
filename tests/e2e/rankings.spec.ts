import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

// The Rankings page (track A, B13): "Most wanted to build" says "Not
// enough marks yet" until ten robots have three marks each (the test
// database never has that many: build-interest.spec.ts marks one robot
// per project); "New this month"; one line for "Most built".

const SLOW = { timeout: 30_000 };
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

test("the rankings page says plainly when there are not enough marks", async ({
  page,
}) => {
  await page.goto("/rankings");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Rankings",
    SLOW,
  );
  const wanted = page.getByRole("region", { name: "Most wanted to build" });
  await expect(wanted.getByText("Not enough marks yet.")).toBeVisible();
  await expect(wanted).toContainText(
    "once 10 robots have each been marked by 3 people or more",
  );
  // Never a list in some other order dressed as a ranking.
  await expect(wanted.getByRole("listitem")).toHaveCount(0);

  const added = page.getByRole("region", { name: "New this month" });
  await expect(
    added.getByRole("link", { name: "Every addition, week by week" }),
  ).toHaveAttribute("href", "/whats-new");

  await expect(page.getByRole("region", { name: "Most built" })).toContainText(
    "Coming with “I built this”.",
  );

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(0);
  await expectNoA11yViolations(page);
});
