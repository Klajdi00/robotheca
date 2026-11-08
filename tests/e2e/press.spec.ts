import { expect, test } from "@playwright/test";
import { pool, signInAs } from "./support/session";

// "Mentioned by" and /press (the owner, 2026-11-06, item 4b): every
// mention with its date and link, names as text, a quote only after the
// owner recorded the yes; the press kit; the line at the bottom of every
// page. The two mentions come with the migration.

test.describe.configure({ mode: "default" });

const url = (project: string) => `https://example.org/e2e-mention-${project}`;

test.afterAll(async ({}, info) => {
  await pool.query(`DELETE FROM "Mention" WHERE url = $1`, [
    url(info.project.name),
  ]);
});

test("/press lists the mentions and the press kit", async ({ page }) => {
  await page.goto("/press");
  await expect(
    page.getByRole("heading", { level: 1, name: "Press" }),
  ).toBeVisible();
  const mentions = page.getByRole("region", { name: "Mentioned by" });
  await expect(
    mentions.getByRole("link", { name: "Weekly Robotics #383" }),
  ).toHaveAttribute(
    "href",
    "https://www.weeklyrobotics.com/weekly-robotics-383",
  );
  await expect(mentions.getByText("2 November 2026")).toBeVisible();
  await expect(mentions.getByText(/in French/)).toBeVisible();
  // Names as text: no image in the list.
  await expect(mentions.locator("img")).toHaveCount(0);
  const kit = page.getByRole("region", { name: "Press kit" });
  await expect(kit.getByText(/open-source robots/)).toBeVisible();
  await expect(kit.getByRole("link", { name: "SVG" })).toHaveAttribute(
    "href",
    "/press/robotheca-logo.svg",
  );
  await expect(
    kit.getByRole("link", { name: "contact@robotheca.org" }),
  ).toBeVisible();
  // The MABEL reel, with its credit line (2026-11-08).
  await expect(
    kit.getByRole("link", { name: /MABEL, the reel/ }),
  ).toHaveAttribute("href", "https://www.instagram.com/reel/DfXp5PZMIjA/");
  await expect(kit.getByText(/the voice is AI-generated/)).toBeVisible();
  for (const file of [
    "/press/robotheca-logo.svg",
    "/press/robotheca-logo-512.png",
    "/press/robotheca-home.jpg",
    "/press/robotheca-robot-page.jpg",
  ]) {
    expect((await page.request.get(file)).status(), file).toBe(200);
  }
});

test("every page ends with Mentioned by, linked to /press", async ({
  page,
}) => {
  await page.goto("/explore");
  const line = page
    .getByRole("contentinfo")
    .getByRole("link", { name: /^Mentioned by / });
  await expect(line).toHaveText(/^Mentioned by .*Weekly Robotics/);
  await expect(line).toHaveAttribute("href", "/press");
});

test("an admin adds a mention; its quote shows only after the yes", async ({
  page,
  context,
}, testInfo) => {
  const address = url(testInfo.project.name);
  await signInAs(context, "admin");
  await page.goto("/admin/mentions");
  await page.getByLabel("Day it was published").fill("2026-11-05");
  await page.getByLabel(/^The outlet or the person/).fill("Jo Example");
  await page.getByLabel("A person (not an outlet)").check();
  await page
    .getByLabel("Its own title")
    .fill(`A post ${testInfo.project.name}`);
  await page.getByLabel("Address").fill(address);
  await page
    .getByLabel(/^One short quote/)
    .fill("Robotheca is a library I will use.");
  await page.getByRole("button", { name: "Add the mention" }).click();
  await expect(page.getByRole("status")).toContainText("Saved: Jo Example");

  // No yes recorded: the press page shows the name and the link only.
  await page.goto("/press");
  const item = page.getByRole("listitem").filter({
    has: page.getByRole("link", { name: `A post ${testInfo.project.name}` }),
  });
  await expect(item).toBeVisible();
  await expect(item.getByText(/I will use/)).toHaveCount(0);

  // The owner records the yes: the quote shows.
  await page.goto("/admin/mentions");
  await page
    .getByRole("listitem")
    .filter({ hasText: `A post ${testInfo.project.name}` })
    .getByRole("button", { name: "They said yes: show the quote" })
    .click();
  await expect(page.getByText(/Shown: yes recorded on/)).toBeVisible();
  await page.goto("/press");
  await expect(
    item.getByText("“Robotheca is a library I will use.”"),
  ).toBeVisible();
});
