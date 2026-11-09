import { expect, type Locator, type Page, test } from "@playwright/test";

// The robot pages' side column (the owner, 2026-11-07): no scrollbar inside
// it (on desktop only the three buttons stay in view), no text cut off,
// the buildability bar inside the column, the price large with "How we got
// this number" closed until clicked. On phones the same facts sit under
// the header. The software pages' side facts never scroll inside either.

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
  const facts = desktop
    ? page.getByRole("complementary", { name: "Key facts" })
    : page.locator('section[aria-labelledby="info-title-header"]');
  await expect(facts).toBeVisible();
  expect(await problems(facts)).toEqual({ scrolling: 0, cut: [] });
  // The price large, with "How we got this number": in "Before you build"
  // at the top of the page since track A's B12; it never scrolls inside
  // or cuts off either.
  const card = page.getByRole("region", { name: "Before you build" });
  expect(await problems(card)).toEqual({ scrolling: 0, cut: [] });
  await expect(card.getByText(/^€\d/).first()).toBeVisible();
  await costNote(page, card);

  if (desktop) {
    // Further down the page, the three buttons are still in view.
    await page.evaluate(() => window.scrollTo(0, 2400));
    const download = facts.getByRole("link", { name: /Download the files/ });
    await expect(download).toBeInViewport();
    await expect(
      facts.getByRole("button", { name: /Favourite/ }),
    ).toBeInViewport();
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
