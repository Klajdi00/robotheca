import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

/** No WCAG A/AA errors found by axe on the page as it is. */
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

// Runs against the seeded robots (npm run seed). Exchange rates come from the
// ECB fixture when the test server sets EXCHANGE_RATES_FIXTURE.

const APPROX_EUR = /≈ €\d[\d,]*/;
const RATE_DATE = /ECB rate, \d{1,2} [A-Z][a-z]{2} \d{4}/;

/** Each card's label and score, in page order. */
const cardScores = (cards: import("@playwright/test").Locator) =>
  cards.evaluateAll((cards) =>
    cards.map((c) => ({
      photo: c.querySelector("img") !== null,
      ready: (c.textContent ?? "").includes("Ready to build"),
      // A robot hosted outside GitHub: no files measured, no score.
      listing: (c.textContent ?? "").includes("Files on "),
      score: Number(/Buildability (\d+)/.exec(c.textContent ?? "")?.[1] ?? -1),
    })),
  );

/** The default order (2026-10-11): Ready to build first, then the score. */
function expectReadyFirst(cards: Array<{ ready: boolean; score: number }>) {
  const ready = cards.filter((c) => c.ready).map((c) => c.score);
  const others = cards.filter((c) => !c.ready).map((c) => c.score);
  expect(cards.map((c) => c.ready)).toEqual([
    ...ready.map(() => true),
    ...others.map(() => false),
  ]);
  expect(ready).toEqual([...ready].sort((a, b) => b - a));
  expect(others).toEqual([...others].sort((a, b) => b - a));
}

test.describe("home", () => {
  test("the headline, six robot photos with their costs, the search and the import band", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Build your own robot. The plans are free.",
    );
    // The intro counts the real robots.
    // "Open-source robots" in the line under it, for search engines.
    await expect(page.locator("#home-title + p")).toContainText(
      /^\d+ open-source robots you can actually build/,
    );
    const photos = page
      .getByRole("list", { name: "Robots in the catalogue" })
      .getByRole("listitem");
    const count = await photos.count();
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(6);
    for (const link of await photos.getByRole("link").all()) {
      await expect(link).toHaveAttribute("href", /^\/robots\/[a-z0-9-]+$/);
    }
    // One image asks to load first: the first photo.
    await expect(page.locator('img[fetchpriority="high"]')).toHaveCount(1);
    // The import band sends the typed link to the import page's box.
    const band = page.getByRole("region", {
      name: "Your robot is on GitHub? Share it here.",
    });
    await band
      .getByRole("textbox", { name: "GitHub repository link" })
      .fill("github.com/e2e/robot");
    await band.getByRole("button", { name: "Import" }).click();
    await expect(page).toHaveURL(
      /\/import\?repository=github\.com%2Fe2e%2Frobot$/,
    );
    await page.goto("/");
    await expect(page.getByRole("button", { name: /star/i })).toHaveCount(0);
    await expectNoA11yViolations(page);
  });

  test("Ready to build: only robots with the label, the best first", async ({
    page,
  }) => {
    await page.goto("/");
    const ready = page.getByRole("region", { name: "Ready to build" });
    const cards = await cardScores(ready.getByRole("article"));
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(10);
    for (const card of cards) expect(card.ready).toBe(true);
    expect(cards.map((c) => c.score)).toEqual(
      cards.map((c) => c.score).sort((a, b) => b - a),
    );
    await expect(ready).toContainText(
      /\d+ robots?: well documented, with a license and a known cost/,
    );
    await expect(
      ready.getByRole("link", { name: "See all Ready to build robots" }),
    ).toHaveAttribute("href", "/collections/ready-to-build");
  });

  test("types, the dated lists and the collections, with real counts", async ({
    page,
  }) => {
    await page.goto("/");
    const types = page.getByRole("region", { name: "Browse by type" });
    await expect(types.getByRole("link", { name: /^Robot arms/ })).toHaveText(
      /Robot arms\s*4/,
    );
    await expect(
      types.getByRole("link", { name: /^Robot arms/ }),
    ).toHaveAttribute("href", "/explore/robot-arms");
    await expect(
      types.getByRole("link", { name: /^All \d+ robots$/ }),
    ).toHaveAttribute("href", "/explore");
    // New on Robotheca (item 4a, 2026-11-06): robots with a real photo
    // first, then software and AI models, at most 10, each with the day it
    // was added, and a link to every addition by week.
    const fresh = page.getByRole("region", { name: "New on Robotheca" });
    const tiles = fresh.getByRole("listitem");
    expect(await tiles.count()).toBeGreaterThan(0);
    expect(await tiles.count()).toBeLessThanOrEqual(10);
    await expect(tiles.first()).toContainText(/Added \d{1,2} [A-Z][a-z]{2}/);
    // What the license allows, as on the "Ready to build" cards.
    await expect(tiles.first()).toContainText(
      /Open source · free files|No license yet|Non-commercial license|Free files, check the license|Files on /,
    );
    await expect(tiles.first().getByRole("link")).toHaveAttribute(
      "href",
      /^\/robots\/[a-z0-9-]+$/,
    );
    await expect(
      fresh.getByRole("link", { name: "Everything added, week by week" }),
    ).toHaveAttribute("href", "/whats-new");
    const collections = page.getByRole("region", { name: "Collections" });
    await expect(
      collections.getByRole("link", { name: "All collections" }),
    ).toHaveAttribute("href", "/collections");
    await expect(
      collections.getByRole("link", { name: /^Beginner/ }),
    ).toHaveAttribute("href", "/collections/beginner");
    // A tile per collection, with its count and the robots pictured.
    await expect(
      collections.getByRole("heading", { name: /^Beginner \d+ robots$/ }),
    ).toBeVisible();
  });

  test("the numbers band under the search replaces the phones' catalogue line (the owner, 2026-11-08)", async ({
    page,
  }) => {
    await page.goto("/");
    // The "Robots · Software · AI models" line of 2026-10-28 is gone.
    await expect(
      page.getByRole("navigation", { name: "Catalogues" }),
    ).toHaveCount(0);
    // The band: counted as /numbers counts them (this database publishes
    // no software, so its figures of 0 are left out).
    const band = page.getByRole("region", { name: "In the library today" });
    const robots = band.getByRole("link", { name: /^\d+ robots$/ });
    await expect(robots).toHaveAttribute("href", "/explore");
    expect((await robots.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(
      band.getByRole("link", { name: "How we count" }),
    ).toHaveAttribute("href", "/numbers");
    // It comes after the search box.
    const search = (await page.locator("#search-home").boundingBox())!;
    expect((await band.boundingBox())!.y).toBeGreaterThan(search.y);
    // New here: the footer still leads to "Start here" (2026-10-17).
    await expect(
      page.getByRole("contentinfo").getByRole("link", { name: "Start here" }),
    ).toHaveAttribute("href", "/start");
  });

  test("a ready copy at /, made once and kept (queue item 3)", async ({
    request,
  }) => {
    // Only a production build keeps copies (`npm run test:e2e:prod`).
    test.skip(
      !process.env.E2E_PROD && !process.env.CI,
      "production build only",
    );
    await request.get("/");
    const second = await request.get("/");
    expect(second.status()).toBe(200);
    expect(second.headers()["x-nextjs-cache"]).toBe("HIT");
    expect(await second.text()).toContain('<link rel="canonical" href="http');
    // The copy's own address answers too, and nothing else under it.
    expect((await request.get("/home/latest")).status()).toBe(200);
    expect((await request.get("/home/other")).status()).toBe(404);
  });

  test("search covers robots, software and AI models (2026-10-16)", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByRole("searchbox", { name: "Search robots, software and AI models" })
      .fill("kiwi");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/\/search\?q=kiwi/);
    await expect(
      page
        .getByRole("region", { name: /^Robots/ })
        .getByRole("link", { name: "LeKiwi" }),
    ).toBeVisible();
  });

  test("Explore says what each tab holds and where to learn more (2026-10-17)", async ({
    page,
  }) => {
    await page.goto("/explore");
    await expect(
      page.getByRole("link", { name: "What's the difference?" }),
    ).toHaveAttribute("href", "/start");
    await page.goto("/start");
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Robots, software and AI models: what's the difference?",
      }),
    ).toBeVisible();
  });
});

test.describe("explore", () => {
  const names = (page: import("@playwright/test").Page) =>
    page.getByRole("article").getByRole("heading").allTextContents();

  /** On phones the filters open as a sheet; wider screens show them. */
  const openFilters = async (page: import("@playwright/test").Page) => {
    const button = page.getByRole("button", { name: /^Filters/ });
    if (await button.isVisible()) await button.click();
  };

  test("robots come first on phones; the filters open as a sheet", async ({
    page,
  }, testInfo) => {
    await page.goto("/explore");
    await expect(
      page.getByRole("searchbox", { name: "Search robots" }),
    ).toBeVisible();
    const apply = page.getByRole("button", { name: "Show robots" });
    if (testInfo.project.name === "phone") {
      await expect(apply).toBeHidden();
      await expect(page.getByRole("article").first()).toBeInViewport();
      await page.getByRole("button", { name: /^Filters/ }).click();
      await expect(apply).toBeVisible();
      await page.getByRole("button", { name: "Close the filters" }).click();
      await expect(apply).toBeHidden();
    } else {
      await expect(page.getByRole("button", { name: /^Filters/ })).toBeHidden();
      await expect(apply).toBeVisible();
    }
  });

  test("each filter in use is a chip that removes it", async ({ page }) => {
    await page.goto("/explore?category=arm&category=rover&max=900");
    const chips = page.getByRole("list", { name: "Filters on" });
    await expect(chips.getByRole("link")).toHaveText([
      /Robot arm/,
      /Wheeled/,
      /Up to €900/,
      "Clear all",
    ]);
    // Phones: the Filters button counts them.
    const button = page.getByRole("button", { name: /^Filters/ });
    if (await button.isVisible()) await expect(button).toHaveText(/3/);
    await chips.getByRole("link", { name: /Wheeled/ }).click();
    await expect(page).toHaveURL(/\/explore\?category=arm&max=900$/, {
      timeout: 30_000,
    });
    expect(await names(page)).not.toContain("LeKiwi");
    // The filters show the new address, not the previous one.
    await openFilters(page);
    await expect(page.getByLabel("Wheeled robots")).not.toBeChecked();
    await expect(page.getByLabel("Robot arms")).toBeChecked();
  });

  test("filters by type", async ({ page }) => {
    // One type alone: its own page.
    await page.goto("/explore?category=rover");
    await expect(page).toHaveURL(/\/explore\/wheeled$/);
    expect(await names(page)).toEqual(["LeKiwi"]);
  });

  test("budget in euros: other currencies are converted only to compare", async ({
    page,
  }) => {
    await page.goto("/explore?max=300");
    expect(await names(page)).toEqual(["SO-101"]);
    await page.goto("/explore?max=900");
    // Koriobots costs $972.06, about €866: inside a €900 budget.
    expect(await names(page)).toContain("Koriobots");
    // The note sits under the budget field, in the filters.
    await openFilters(page);
    await expect(
      page.getByText(/compared using the ECB reference rate of/),
    ).toBeVisible();
  });

  test("budget can include robots without a price, listed last", async ({
    page,
  }) => {
    await page.goto("/explore?max=300&sort=name");
    await openFilters(page);
    await page.getByLabel("Include robots without a price").check();
    await page.getByRole("button", { name: "Show robots" }).click();
    // The sort stays as it was.
    await expect(page).toHaveURL(/unpriced=1&sort=name/);
    // Open Duck Mini v2's README says "under $400": a stated bound over
    // the budget, so it is left out (read since 2026-10-21).
    expect(await names(page)).toEqual([
      "SO-101",
      "PAROL6",
      "reBot DevArm B601-DM",
    ]);
  });

  test("sorts by cost, unknown costs last", async ({ page }) => {
    await page.goto("/explore?sort=cost-asc");
    const order = await names(page);
    expect(order[0]).toBe("SO-101");
    expect(order.slice(-2)).toEqual(["PAROL6", "reBot DevArm B601-DM"]);
    // A stated bound ("under $400") counts as a cost.
    expect(order.indexOf("Open Duck Mini v2")).toBeLessThan(order.length - 2);
  });

  test("by default, Ready to build first, then by score", async ({ page }) => {
    await page.goto("/explore");
    const cards = await cardScores(page.getByRole("article"));
    expect(cards.length).toBeGreaterThan(0);
    // Every card shows its score, but listings outside GitHub, which have
    // none (docs/HOSTED_ELSEWHERE.md).
    expect(cards.filter((c) => !c.listing).every((c) => c.score >= 0)).toBe(
      true,
    );
    expect(cards.filter((c) => c.listing).every((c) => c.score === -1)).toBe(
      true,
    );
    expect(cards.some((c) => c.ready)).toBe(true);
    expectReadyFirst(cards);
  });

  test("the sort menu and the view switch keep the filters", async ({
    page,
  }) => {
    await page.goto("/explore?category=arm&level=advanced");
    await page.locator("details > summary").click();
    await page.getByRole("link", { name: "Name", exact: true }).click();
    await expect(page).toHaveURL(
      /\/explore\?category=arm&level=advanced&sort=name$/,
    );
    expect(await names(page)).toEqual(["PAROL6", "reBot DevArm B601-DM"]);
    await page.getByRole("link", { name: "Table", exact: true }).click();
    await expect(page).toHaveURL(/sort=name&view=list$/);
    await expect(
      page.getByRole("link", { name: "Table", exact: true }),
    ).toHaveAttribute("aria-current", "true");
    expect(await names(page)).toEqual(["PAROL6", "reBot DevArm B601-DM"]);
  });

  test("search keeps the filters of the page", async ({ page }) => {
    await page.goto("/explore/robot-arms");
    const search = page.getByRole("searchbox", { name: "Search robots" });
    await search.fill("parol");
    await search.press("Enter");
    await expect(page).toHaveURL(/\/explore\?q=parol&category=arm$/);
    expect(await names(page)).toEqual(["PAROL6"]);
  });

  test("a page past the last one says so", async ({ page }) => {
    await page.goto("/explore?page=5");
    await expect(
      page.getByText("There is no page 5: these robots fit on 1 page."),
    ).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
    await page.getByRole("link", { name: "Go to the first page" }).click();
    await expect(page).toHaveURL(/\/explore$/, { timeout: 30_000 });
  });

  test("non-euro prices show ≈ € with the rate date", async ({ page }) => {
    await page.goto("/explore?q=koriobots");
    const card = page.getByRole("article");
    await expect(card).toContainText("$972.06");
    await expect(card).toContainText(APPROX_EUR);
    // The rate's date is written once, under the results (the owner,
    // 2026-10-28: "≈ €" on cards, the rate date in the footer).
    await expect(
      page.getByText(
        /≈ € values are approximate, converted at the ECB euro reference rate of \d{1,2} [A-Z][a-z]{2} \d{4}\./,
      ),
    ).toBeVisible();
  });

  test("an empty result offers to clear the filters", async ({ page }) => {
    await page.goto("/explore?q=no-such-robot");
    await expect(
      page.getByText("No robot matches these filters."),
    ).toBeVisible();
    await page.getByRole("link", { name: "Clear filters" }).last().click();
    // The dev server can take a few seconds on this navigation.
    await expect(page).toHaveURL(/\/explore$/, { timeout: 30_000 });
  });
});

test.describe("category pages and collections", () => {
  const names = (page: import("@playwright/test").Page) =>
    page.getByRole("article").getByRole("heading").allTextContents();

  test("a category page has its title, breadcrumb and quick links", async ({
    page,
  }) => {
    await page.goto("/explore/robot-arms");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Robot arms",
    );
    await expect(
      page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link"),
    ).toHaveText(["Explore"]);
    expect((await names(page)).sort()).toEqual([
      "Koch v1.1",
      "PAROL6",
      "SO-101",
      "reBot DevArm B601-DM",
    ]);
    await page
      .getByRole("list", { name: "Narrow down" })
      .getByRole("link", { name: /^Beginner/ })
      .click();
    await expect(page).toHaveURL(/\/explore\?category=arm&level=beginner$/);
    expect((await names(page)).sort()).toEqual(["Koch v1.1", "SO-101"]);
  });

  test("a collection lists its robots; removing its filter goes to Explore", async ({
    page,
  }) => {
    await page.goto("/collections/beginner");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Robots for beginners",
    );
    expect((await names(page)).sort()).toEqual(["Koch v1.1", "SO-101"]);
    await page
      .getByRole("list", { name: "Filters on" })
      .getByRole("link", { name: /Beginner/ })
      .click();
    await expect(page).toHaveURL(/\/explore$/, { timeout: 30_000 });
  });

  test("a collection without robots says so", async ({ page }) => {
    // The seed robots have no known origin.
    await page.goto("/collections/from-china");
    await expect(page.getByText("No robot is listed here yet.")).toBeVisible();
  });

  test("unknown types and collections get the 404 page", async ({ page }) => {
    expect((await page.goto("/explore/spaceships"))?.status()).toBe(404);
    expect((await page.goto("/collections/spaceships"))?.status()).toBe(404);
  });
});

test.describe("robot page", () => {
  test("a repository with an installer gets the executable-files warning", async ({
    page,
  }) => {
    await page.goto("/robots/koriobots");
    const note = page.getByRole("note", { name: "Executable files" });
    await expect(note).toContainText(
      "This repository contains executable files that Robotheca doesn't check. Only run them if you trust the creator.",
    );
    await note.getByText(/^Which files/).click();
    await expect(
      note.getByRole("link", { name: /koriobot_server_installer\.exe/ }),
    ).toHaveAttribute(
      "href",
      /^https:\/\/github\.com\/madelinegannon\/koriobots\/blob\/[0-9a-f]{40}\/software\/koriobot_server\/koriobot_server_installer\.exe$/,
    );

    // SO-101 ships none (its meshes marked executable by git do not count).
    await page.goto("/robots/so-101");
    await expect(
      page.getByRole("note", { name: "Executable files" }),
    ).toHaveCount(0);
  });

  test("every robot's Software section says Robotheca doesn't review code", async ({
    page,
  }) => {
    for (const slug of ["so-101", "parol6"]) {
      await page.goto(`/robots/${slug}`);
      await expect(
        page.getByRole("region", { name: "Software" }),
      ).toContainText(
        "Robotheca doesn't review code. Read it before running it.",
      );
    }
  });

  test("the build guide opens the creator's instructions, in the repository or outside it", async ({
    page,
  }) => {
    await page.goto("/robots/so-101");
    const guide = page.getByRole("region", { name: "Build it" });
    const steps = guide.getByRole("list", { name: "Build steps" });
    await expect(steps.getByRole("listitem")).toHaveCount(6);
    // Instructions in the repository open on Robotheca (project files).
    await expect(
      steps.getByRole("link", { name: /^Print the parts/ }),
    ).toHaveAttribute("href", "/robots/so-101/files/README.md");
    await expect(
      steps.getByRole("link", { name: /^Assemble the arms joint by joint/ }),
    ).toHaveAttribute(
      "href",
      "https://huggingface.co/docs/lerobot/so101#step-by-step-assembly-instructions",
    );
    await expect(guide).toContainText("huggingface.co");
  });

  // The creator's own total first, with where it is written and why the
  // list differs; the filament left out (the owner, 2026-11-04).
  test("cost is the creator's total, with the parts list's sum and the gap", async ({
    page,
  }) => {
    await page.goto("/robots/lekiwi");
    // The cost sits in "Before you build" (track A, B12).
    const info = page.getByRole("region", { name: "Before you build" });
    await expect(info).toContainText("€545.80");
    await expect(info).toContainText("excluding 3D-printing filament");
    await expect(info).toContainText(
      "The parts list adds up to €537.65, €8.15 less",
    );
    await expect(info).toContainText(
      "As the creator totals it in BOM.md, for the 12V version.",
    );
  });

  test("licenses, commercial-use note and closed parts sit together in the header", async ({
    page,
  }) => {
    await page.goto("/robots/rebot-devarm-b601-dm");
    const header = page.locator("header#overview");
    // The licences sit in "Before you build", in the header (B12).
    await expect(header).toContainText("Hardware:");
    await expect(header).toContainText("CERN-OHL-W-2.0");
    await expect(header).toContainText("Unknown");
    await expect(header).toContainText(
      "The README asks to contact the creator for commercial use.",
    );

    await page.goto("/robots/parol6");
    const parol = page.locator("header#overview");
    await expect(parol).toContainText("PAROL6 control board");
    await expect(parol).toContainText("circuit board design is not");
  });

  test("the buildability score says why, and what would raise it", async ({
    page,
  }) => {
    await page.goto("/robots/parol6");
    const panel = page.getByRole("region", { name: /^Why it scores/ });
    await expect(panel).toContainText("/100");
    await expect(panel).toContainText(
      /Ready to build|Buildable with some effort|Incomplete documentation/,
    );
    await expect(panel).toContainText("It isn't a rating of the robot.");
    await expect(panel).toContainText("A URDF with all its mesh files.");
    await expect(panel).toContainText("Most points to gain:");
    // A closed part costs 10 points, and says what would give them back.
    await expect(panel).toContainText(
      "Publish the design of PAROL6 control board.",
    );
    // Project information links to it.
    await page
      .getByRole("region", { name: "Project information" })
      .getByRole("link", { name: /^\d+\/100$/ })
      .click();
    await expect(page).toHaveURL(/#buildability$/);
  });

  test("How we score explains the score and its changes (2026-10-21)", async ({
    page,
  }) => {
    await page.goto("/robots/parol6");
    await page
      .getByRole("region", { name: /^Why it scores/ })
      .getByRole("link", { name: "How we score" })
      .click();
    await expect(page).toHaveURL(/\/score$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "How we score" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Changes" })).toBeVisible();
    await expect(page.locator("article")).toContainText(
      "21 October 2026: a robot without a URDF or without simulation files is no longer scored down for it.",
    );
    await expect(page.locator("article")).toContainText(
      "“Ready to build” also needs a known cost",
    );
    await expect(
      page
        .getByRole("navigation", { name: "Footer" })
        .getByRole("link", { name: "How we score" }),
    ).toHaveAttribute("href", "/score");
    await expectNoA11yViolations(page);
  });

  test("every photo is credited under it", async ({ page }) => {
    await page.goto("/robots/lekiwi");
    const caption = page.locator("#photo figcaption");
    await expect(caption).toContainText("@SIGRobotics-UIUC");
    await expect(caption).toContainText("Apache-2.0");
    await expect(
      caption.getByRole("link", { name: /source file/ }),
    ).toHaveAttribute(
      "href",
      /github\.com\/SIGRobotics-UIUC\/LeKiwi\/blob\/[0-9a-f]{40}\/media\/lekiwi_real\.jpg/,
    );
  });

  // Open Duck Mini v2's only photos are uploads inside its README: checked
  // by eye, linked, never copied (photos.ts CHECKED_BUILD_PHOTOS, 2026-10-30).
  test("a robot whose photos are only in its README, without a parts file", async ({
    page,
  }) => {
    await page.goto("/robots/open-duck-mini-v2");
    const figure = page.locator("#photo figure");
    await expect(figure).toContainText(
      "Its photos are only inside its README, so Robotheca links to them.",
    );
    await expect(
      figure.getByRole("link", { name: /A photo of it built, in its README/ }),
    ).toHaveAttribute(
      "href",
      "https://github.com/user-attachments/assets/2a407765-70ad-48dd-8a5d-488f82503716",
    );
    // The spreadsheet link comes from robot.yaml external_links (type bom).
    const bom = page.locator("#bom");
    await expect(
      bom.getByRole("link", { name: /Parts spreadsheet \(Google Sheets\)/ }),
    ).toHaveAttribute("href", /^https:\/\/docs\.google\.com\/spreadsheets\//);
    await expect(
      page.locator("#files").getByRole("link", { name: /Parts spreadsheet/ }),
    ).toBeVisible();
  });

  // Koch v1.1's parts list is fully priced since the reader takes a column
  // whose currency is known (2026-10-21); the note for unpriced parts ("5
  // parts have no listed price") is tested in tests/unit/robots/display.test.ts.
  // The creator gives each arm's cost, not the pair's: the page says it
  // adds them up (cost-corrections.ts, the owner's go, 2026-10-25).
  test("a README cost shows as the creator's", async ({ page }) => {
    await page.goto("/robots/koch-v1-1");
    const info = page.getByRole("region", { name: "Before you build" });
    await expect(info).toContainText("€673");
    await expect(info).toContainText(
      "The leader arm (305€) and the follower arm (368€) added up, as the creator gives them in README.md.",
    );
  });

  test("the parts list filters, searches and exports", async ({
    page,
    request,
  }) => {
    await page.goto("/robots/lekiwi");
    const bom = page.locator("#bom");
    // Part rows only: a section's heading row has no cells (2026-10-21).
    const rows = bom.locator("tbody tr:has(td)");
    await expect(rows).toHaveCount(16);
    await bom.getByRole("button", { name: /^Motors/ }).click();
    await expect(rows).toHaveCount(2);
    await bom.getByRole("button", { name: /^All/ }).click();
    await bom
      .getByRole("searchbox", { name: "Search parts" })
      .fill("raspberry");
    await expect(rows).toHaveCount(1);

    const csv = await request.get("/robots/lekiwi/bom.csv");
    expect(csv.headers()["content-type"]).toContain("text/csv");
    const text = await csv.text();
    expect(text.split("\r\n")[0]).toMatch(
      /^Position,Component,Category,Quantity/,
    );
    expect(text.trim().split("\r\n")).toHaveLength(17);

    // Ten robots for a class (2026-10-21): quantities times ten, in the
    // table and in the export.
    const quantityOf = (csvText: string) =>
      Number(csvText.split("\r\n")[1].split(",").at(-11));
    await bom.getByRole("searchbox", { name: "Search parts" }).fill("");
    const firstQuantity = rows.first().locator("td").nth(2);
    // The cell reads "×2", and may name a unit after the number ("×2 pcs").
    const one = parseFloat(
      (await firstQuantity.textContent())!.replace(/^×/, ""),
    );
    await bom.getByRole("spinbutton", { name: "Robots to build" }).fill("10");
    await expect(firstQuantity).toHaveText(new RegExp(`^×${one * 10}(\\s|$)`));
    await expect(bom).toContainText("Quantities for 10 robots");
    const ten = await (
      await request.get("/robots/lekiwi/bom.csv?robots=10")
    ).text();
    expect(quantityOf(ten)).toBe(quantityOf(text) * 10);
  });

  test("non-euro parts show ≈ € and the rate date", async ({ page }) => {
    await page.goto("/robots/koriobots");
    const info = page.getByRole("region", { name: "Before you build" });
    await expect(info).toContainText(RATE_DATE);
    // Wide places spell it out; cards and parts tables keep "≈ €" (the
    // owner, 2026-10-28).
    await expect(info).toContainText(/approx\. €\d[\d,]*/);
    await expect(info).not.toContainText("≈");
    await expect(page.locator("#bom")).toContainText(/ECB reference rate of/);
  });

  test("links go to GitHub at the pinned commit; no Star button", async ({
    page,
  }) => {
    await page.goto("/robots/so-101");
    await expect(page.getByRole("link", { name: /Download/ })).toHaveAttribute(
      "href",
      /github\.com\/TheRobotStudio\/SO-ARM100\/archive\/[0-9a-f]{40}\.zip$/,
    );
    await expect(page.getByRole("button", { name: /star/i })).toHaveCount(0);
    await expect(page.getByText(/created by/)).toContainText("@TheRobotStudio");
  });

  test("unknown robots get the 404 page", async ({ page }) => {
    const response = await page.goto("/robots/not-a-robot");
    expect(response?.status()).toBe(404);
  });
});

test.describe("SEO", () => {
  test("robots.txt keeps crawlers off sign-in and project files only", async ({
    request,
  }) => {
    // The owner, 2026-10-24: project-file pages took about 60% of
    // Googlebot's visits; robot pages stay open.
    const text = await (await request.get("/robots.txt")).text();
    expect(text).toContain("Allow: /");
    expect(text).toContain("Disallow: /login");
    expect(text).toContain("Disallow: /robots/*/files");
    expect(text).toMatch(/Sitemap: \S+\/sitemap\.xml/);
    // The ready copies keep their own addresses out of search: the home
    // page's, and the catalogue pages' (src/lib/ready-copies.ts, track C).
    expect(text).toContain("Disallow: /home/latest");
    expect(text).toContain("Disallow: /ready/latest/");
    expect(text.match(/Disallow:/g)).toHaveLength(4);
  });

  test("robot pages have a title, description, canonical and image", async ({
    page,
  }) => {
    await page.goto("/robots/lekiwi");
    // What the page offers (the owner, 2026-10-22): until its own words are
    // written, the type; its CAD and STL files first, then the cost (the
    // owner, 2026-10-24); the description gives the parts and the license
    // checked.
    await expect(page).toHaveTitle(
      "LeKiwi: 3D-printable rover, CAD/STL files, €545.80",
    );
    const description = page.locator('meta[name="description"]');
    await expect(description).toHaveAttribute("content", /mobile manipulator/);
    await expect(description).toHaveAttribute(
      "content",
      /€545\.80 as stated by its creator\..*checked in its files/,
    );
    expect(
      ((await description.getAttribute("content")) ?? "").length,
    ).toBeLessThanOrEqual(155);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/robots\/lekiwi$/,
    );
    // The share card (2026-10-23), with the photo inside it when allowed.
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /\/robots\/lekiwi\/opengraph-image/,
    );
  });

  test("sitemap lists robots, and category pages and collections with robots", async ({
    request,
  }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const slug of ["so-101", "lekiwi", "parol6", "open-duck-mini-v2"]) {
      expect(xml).toContain(`/robots/${slug}</loc>`);
    }
    expect(xml).toContain("/explore/robot-arms</loc>");
    expect(xml).toContain("/collections/beginner</loc>");
    // No robot from China in the seed: not listed.
    expect(xml).not.toContain("/collections/from-china</loc>");
  });

  test("category pages are indexed; filtered and sorted lists are not", async ({
    page,
  }) => {
    await page.goto("/explore/robot-arms");
    await expect(page).toHaveTitle("Robot arms · Robotheca");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/explore\/robot-arms$/,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);

    for (const url of ["/explore?q=duck", "/explore/robot-arms?sort=name"]) {
      await page.goto(url);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        "noindex, follow",
      );
    }
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/explore\/robot-arms$/,
    );
  });
});
