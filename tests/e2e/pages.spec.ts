import { expect, test } from "@playwright/test";

// Runs against the seeded robots (npm run seed). Exchange rates come from the
// ECB fixture when the test server sets EXCHANGE_RATES_FIXTURE.

const APPROX_EUR = /≈ €\d[\d,]*/;
const RATE_DATE = /ECB rate, \d{1,2} [A-Z][a-z]{2} \d{4}/;

test.describe("home", () => {
  test("shows real robots and the import section", async ({ page }) => {
    await page.goto("/");
    const cards = page.getByRole("article");
    await expect(cards.first()).toBeVisible();
    await expect(page.getByRole("link", { name: "SO-101" })).toBeVisible();
    await expect(
      page
        .getByRole("region", { name: "Your robot is already on GitHub?" })
        .getByRole("link", { name: "Import from GitHub" }),
    ).toHaveAttribute("href", "/import");
    await expect(page.getByRole("button", { name: /star/i })).toHaveCount(0);
  });

  test("featured robots have a photo and a buildability of 70 or more", async ({
    page,
  }) => {
    await page.goto("/");
    const featured = page
      .locator("section")
      .filter({ has: page.getByRole("heading", { name: "Featured robots" }) })
      .getByRole("article");
    await expect(featured.first()).toBeVisible();
    const cards = await featured.evaluateAll((cards) =>
      cards.map((c) => ({
        photo: c.querySelector("img") !== null,
        score: Number(
          /Buildability (\d+)/.exec(c.textContent ?? "")?.[1] ?? -1,
        ),
      })),
    );
    for (const card of cards) {
      expect(card.photo).toBe(true);
      expect(card.score).toBeGreaterThanOrEqual(70);
    }
    expect(cards.map((c) => c.score)).toEqual(
      [...cards.map((c) => c.score)].sort((a, b) => b - a),
    );
    await expect(featured.first()).toContainText(
      /Ready to build|Buildable with some effort|Incomplete documentation/,
    );
  });

  test("search goes to Explore", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("searchbox", { name: "Search robots" }).fill("kiwi");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(page).toHaveURL(/\/explore\?q=kiwi/);
    await expect(page.getByRole("link", { name: "LeKiwi" })).toBeVisible();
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
    const search = page.getByLabel("Search", { exact: true });
    if (testInfo.project.name === "phone") {
      await expect(search).toBeHidden();
      await expect(page.getByRole("article").first()).toBeInViewport();
      await page.getByRole("button", { name: /^Filters/ }).click();
      await expect(search).toBeVisible();
      await page.getByRole("button", { name: "Close the filters" }).click();
      await expect(search).toBeHidden();
    } else {
      await expect(page.getByRole("button", { name: /^Filters/ })).toBeHidden();
      await expect(search).toBeVisible();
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
  });

  test("filters by type", async ({ page }) => {
    await page.goto("/explore?category=rover");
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
    await page.goto("/explore?max=300");
    await openFilters(page);
    await page.getByLabel("Include robots without a price").check();
    await page.getByRole("button", { name: "Show robots" }).click();
    await expect(page).toHaveURL(/unpriced=1/);
    expect(await names(page)).toEqual([
      "SO-101",
      "Open Duck Mini v2",
      "PAROL6",
      "reBot DevArm B601-DM",
    ]);
  });

  test("sorts by cost, unknown costs last", async ({ page }) => {
    await page.goto("/explore?sort=cost-asc");
    const order = await names(page);
    expect(order[0]).toBe("SO-101");
    expect(order.slice(-3)).toEqual([
      "Open Duck Mini v2",
      "PAROL6",
      "reBot DevArm B601-DM",
    ]);
  });

  test("sorts by buildability: every card shows its score", async ({
    page,
  }) => {
    await page.goto("/explore?sort=buildability");
    const scores = await page
      .getByRole("article")
      .evaluateAll((cards) =>
        cards.map((c) =>
          Number(/Buildability (\d+)/.exec(c.textContent ?? "")?.[1] ?? -1),
        ),
      );
    expect(scores.length).toBeGreaterThan(0);
    expect(scores.every((s) => s >= 0)).toBe(true);
    expect(scores).toEqual([...scores].sort((a, b) => b - a));
  });

  test("non-euro prices show ≈ € with the rate date", async ({ page }) => {
    await page.goto("/explore?q=koriobots");
    const card = page.getByRole("article");
    await expect(card).toContainText("$972.06");
    await expect(card).toContainText(APPROX_EUR);
    await expect(card).toContainText(RATE_DATE);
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
    const guide = page.getByRole("region", { name: "Build guide" });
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

  test("cost is the parts total, with a note when the README differs", async ({
    page,
  }) => {
    await page.goto("/robots/lekiwi");
    const info = page.getByRole("region", { name: "Project information" });
    await expect(info).toContainText("€537.65");
    await expect(info).toContainText("The README states €545.80");
  });

  test("licenses, commercial-use note and closed parts sit together in the header", async ({
    page,
  }) => {
    await page.goto("/robots/rebot-devarm-b601-dm");
    const header = page.locator("header#overview");
    await expect(header).toContainText("Hardware license");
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
    const panel = page.getByRole("region", { name: /^Buildability/ });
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

  test("a robot without a photo or parts file", async ({ page }) => {
    await page.goto("/robots/open-duck-mini-v2");
    await expect(
      page.getByText("This repository has no photo of the robot yet."),
    ).toBeVisible();
    // The spreadsheet link comes from robot.yaml external_links (type bom).
    const bom = page.locator("#bom");
    await expect(
      bom.getByRole("link", { name: /Parts spreadsheet \(Google Sheets\)/ }),
    ).toHaveAttribute("href", /^https:\/\/docs\.google\.com\/spreadsheets\//);
    await expect(
      page.locator("#files").getByRole("link", { name: /Parts spreadsheet/ }),
    ).toBeVisible();
  });

  test("a README cost with unpriced parts says the real cost may be higher", async ({
    page,
  }) => {
    await page.goto("/robots/koch-v1-1");
    const info = page.getByRole("region", { name: "Project information" });
    await expect(info).toContainText("€673");
    await expect(info).toContainText(
      "5 parts have no listed price; the real cost may be higher",
    );
  });

  test("the parts list filters, searches and exports", async ({
    page,
    request,
  }) => {
    await page.goto("/robots/lekiwi");
    const bom = page.locator("#bom");
    const rows = bom.locator("tbody tr");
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
  });

  test("non-euro parts show ≈ € and the rate date", async ({ page }) => {
    await page.goto("/robots/koriobots");
    await expect(
      page.getByRole("region", { name: "Project information" }),
    ).toContainText(RATE_DATE);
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
  test("robot pages have a title, description, canonical and image", async ({
    page,
  }) => {
    await page.goto("/robots/lekiwi");
    await expect(page).toHaveTitle("LeKiwi · Robotheca");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /mobile manipulator/,
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /\/robots\/lekiwi$/,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      /raw\.githubusercontent\.com/,
    );
  });

  test("sitemap lists every robot", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const slug of ["so-101", "lekiwi", "parol6", "open-duck-mini-v2"]) {
      expect(xml).toContain(`/robots/${slug}</loc>`);
    }
  });
});
