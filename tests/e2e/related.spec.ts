import { expect, test } from "@playwright/test";

// "Related robots" (track A, B13): robots that share a framework or a main
// part, each with its reason. Shown here with RELATED_PREVIEW=1 until the
// lead has read its picks on the live data. The seed's SO-101, LeKiwi and
// Koch v1.1 all name the framework lerobot (seed/*.robot.yaml); what their
// parts lists add to the reason is read from their repositories, so only
// the start of the sentence is checked.

const SLOW = { timeout: 30_000 };

test("SO-101's related robots run the same framework, and say so", async ({
  page,
}) => {
  await page.goto("/robots/so-101");
  const related = page.getByRole("region", { name: "Related robots" });
  await expect(related).toBeVisible(SLOW);
  for (const name of ["LeKiwi", "Koch v1.1"]) {
    const item = related.getByRole("listitem").filter({
      has: page.getByRole("link", { name, exact: true }),
    });
    await expect(item).toContainText(/Also runs LeRobot/);
    await expect(item.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      /^\/robots\//,
    );
  }
  // Never itself, and five at most.
  await expect(
    related.getByRole("link", { name: "SO-101", exact: true }),
  ).toHaveCount(0);
  expect(await related.getByRole("listitem").count()).toBeLessThanOrEqual(5);
  // The same-type row below is still there, as before.
  await expect(
    page.getByRole("heading", { name: "Other robot arms" }),
  ).toBeVisible();
});
