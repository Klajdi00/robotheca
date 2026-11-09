import { expect, type Locator, type Page, test } from "@playwright/test";

// The robot page's facts (the owner, 2026-11-07; option 1 of 2026-11-09):
// no scrollbar inside them, no text cut off, the price large with "How we
// got this number" closed until clicked; the facts in the page once, and
// the three buttons under the description, no longer following the
// reader. The software pages' side facts never scroll inside either.

/** Elements inside `root` that scroll inside, or reach past its edges. */
async function problems(root: Locator) {
  return root.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const all = [el, ...el.querySelectorAll("*")];
    const scrolling = all.filter((e) => {
      const s = getComputedStyle(e);
      return (
        /(auto|scroll)/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1
      );
    }).length;
    const cut = all
      .filter((e) => !e.closest(".sr-only"))
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return (
          r.width > 1 && (r.right > box.right + 1 || r.left < box.left - 1)
        );
      })
      .map((e) => (e.textContent ?? "").trim().slice(0, 40));
    return { scrolling, cut };
  });
}

async function costNote(page: Page, facts: Locator) {
  const note = facts.locator("details").filter({
    has: page.getByText("How we got this number"),
  });
  await expect(note).toHaveCount(1);
  // Closed by default; a click shows how the number was reached.
  await expect(note).not.toHaveAttribute("open", "");
  await note.getByText("How we got this number").click();
  await expect(note).toHaveAttribute("open", "");
  await expect(
    note.getByText(/creator|parts list|Total/).first(),
  ).toBeVisible();
}

test("the robot page's facts never scroll inside, nor cut off", async ({
  page,
}, testInfo) => {
  await page.goto("/robots/lekiwi");
  const desktop = testInfo.project.name === "desktop";
  const facts = page.getByRole("region", { name: "Project information" });
  await expect(facts).toHaveCount(1);
  await expect(facts).toBeVisible();
  expect(await problems(facts)).toEqual({ scrolling: 0, cut: [] });
  // The price large, with "How we got this number": in "Before you build"
  // at the top of the page since track A's B12; it never scrolls inside
  // or cuts off either.
  const card = page.getByRole("region", { name: "Before you build" });
  expect(await problems(card)).toEqual({ scrolling: 0, cut: [] });
  await expect(card.getByText(/^€\d/).first()).toBeVisible();
  await costNote(page, card);

  // The buttons are in the page once, and stay where they are.
  const download = page.getByRole("link", { name: /Download the files/ });
  await expect(download).toHaveCount(1);
  await expect(
    page.getByRole("complementary", { name: "Key facts" }),
  ).toHaveCount(0);
  if (desktop) {
    await page.evaluate(() => window.scrollTo(0, 2400));
    await expect(download).not.toBeInViewport();
  }
});

test("a software page's side facts never scroll inside", async ({ page }) => {
  await page.goto("/software");
  const first = page.locator('a[href^="/software/"][data-stretched]').first();
  // The browser tests' database may publish no software (its empty state).
  test.skip((await first.count()) === 0, "no published software here");
  await first.click();
  for (const name of ["Facts", "Licenses"]) {
    const region = page.getByRole("region", { name });
    if ((await region.count()) === 0) continue;
    expect(await problems(region)).toEqual({ scrolling: 0, cut: [] });
  }
});
