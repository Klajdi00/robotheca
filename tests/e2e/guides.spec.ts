import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

// The guide "The cheapest open-source humanoids to build" and the news page
// about PhoneBot (the owner, 2026-10-21): cheapest first, every cost quoted
// from its creator, the two pages linked to each other, no accessibility
// errors. Of the guide's robots, only Open Duck Mini v2 is in the test data.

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

test("the cheapest humanoids, cheapest first, as their creators state it", async ({
  page,
}) => {
  await page.goto("/guides/cheapest-humanoids");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "The cheapest open-source humanoids to build",
    }),
  ).toBeVisible();

  // A table on wider screens, one block per robot on phones.
  const phone = test.info().project.name === "phone";
  const robots = phone
    ? page.getByRole("list", { name: "Open-source humanoids, cheapest first" })
    : page.getByRole("table");
  await expect(robots).toBeVisible();
  const rows = robots.locator(phone ? "li" : "tbody tr");
  const names = await rows.evaluateAll((items) =>
    items.map(
      (i) => (i.querySelector("th") ?? i).firstElementChild?.textContent ?? "",
    ),
  );
  expect(names[0]).toBe("RoboPrime");
  // Roboto Origin (about €6,630) comes before Poppy (€7,120–8,010).
  expect(names.indexOf("Roboto Origin")).toBe(names.length - 2);
  expect(names.at(-1)).toBe("Poppy Humanoid");

  const duck = rows.filter({ hasText: "Open Duck Mini v2" });
  await expect(duck).toContainText(
    "“The full BOM cost should be under $400” (README)",
  );
  await expect(
    duck.getByRole("link", { name: "Open Duck Mini v2" }),
  ).toHaveAttribute("href", "/robots/open-duck-mini-v2");
  // The buildability is read live: a number for a robot on the site.
  if (phone) await expect(duck).toContainText(/Buildability \d+/);
  else await expect(duck.locator("td").last()).toHaveText(/^\d+$/);

  await expect(rows.filter({ hasText: "RoboPrime" })).toContainText(
    "AnimHelper.exe",
  );
  await robots.getByRole("link", { name: "PhoneBot" }).click();
  await expect(page).toHaveURL(/\/news\/phonebot$/);
});

test("PhoneBot in the news: the creators' facts, not on Robotheca yet", async ({
  page,
}) => {
  await page.goto("/news/phonebot");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "PhoneBot: a walking humanoid with a smartphone for a brain",
    }),
  ).toBeVisible();
  const main = page.getByRole("main");
  await expect(main).toContainText(
    "“Approximately $400 excluding the phone”, the creators say.",
  );
  await expect(main).toContainText("Not yet.");
  await expect(
    main.getByRole("link", { name: "arXiv 2610.08737" }),
  ).toHaveAttribute("href", "https://arxiv.org/abs/2610.08737");
  await expectNoA11yViolations(page);

  await main
    .getByRole("link", { name: "The cheapest open-source humanoids to build" })
    .click();
  await expect(page).toHaveURL(/\/guides\/cheapest-humanoids$/);
  await expectNoA11yViolations(page);
});
