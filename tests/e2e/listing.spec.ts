import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { pool } from "./support/session";

// A robot hosted outside GitHub (docs/HOSTED_ELSEWHERE.md): a listing typed
// by hand, whose files stay on its OSHWHub page. The row is test data,
// added once and never removed (other workers and the phone project share
// it), and kept out of the seed's lists that other tests name: "other",
// intermediate, no origin, and a stated cost above every budget they use.

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const SLUG = "e2e-listing-wheel-legged";
const PAGE = "https://oshwhub.com/e2e-creator/e2e-wheel-legged";

async function expectNoA11yViolations(page: Page) {
  await page.addScriptTag({ content: AXE });
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import("axe-core") }).axe;
    const result = await axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
    });
    return result.violations.map(
      (v) =>
        `${v.id}: ${v.nodes[0]?.target} ${JSON.stringify(v.nodes[0]?.any[0]?.data ?? "")}`,
    );
  });
  expect(violations).toEqual([]);
}

test.beforeAll(async () => {
  await pool.query(
    `INSERT INTO "Robot" (id, slug, status, "robotYaml", name, summary, category, difficulty,
       "hardwareLicense", "softwareLicense", "commercialUse", "sourceRepo", "sourceRef",
       "sourcePlatform", listing, "estimatedCost", "estimatedCostCurrency", "updatedAt")
     VALUES ($1, $1, 'PUBLISHED', 'test', 'Test wheel-legged robot',
       'A test robot on two wheel-legs, listed from its OSHWHub page.', 'other', 'intermediate',
       'CC-BY-NC-SA-3.0', 'CC-BY-NC-SA-3.0', 'NO', $2, '', 'OSHWHUB', $3, 9800, 'CNY', now())
     ON CONFLICT (slug) DO UPDATE SET listing = EXCLUDED.listing,
       "estimatedCost" = EXCLUDED."estimatedCost",
       "estimatedCostCurrency" = EXCLUDED."estimatedCostCurrency",
       origin = NULL, "originSource" = NULL`,
    [
      SLUG,
      PAGE,
      JSON.stringify({
        creator: {
          name: "e2e-creator",
          profileUrl: "https://oshwhub.com/e2e-creator",
        },
        licenseAsStated: "CC BY-NC-SA 3.0",
        offers: ["cad", "printable_parts", "pcb", "bom", "firmware"],
        readAt: "2026-10-24",
        readFrom: "docs/batches/test.md#B1",
        checked: { by: "owner", at: "2026-10-24" },
      }),
    ],
  );
});

test("a listing shows its facts and sends every file to its page", async ({
  page,
}) => {
  await page.goto(`/robots/${SLUG}`);
  await expect(
    page.getByRole("heading", { level: 1, name: "Test wheel-legged robot" }),
  ).toBeVisible();
  const header = page.locator("#overview");
  await expect(header.getByRole("list", { name: "Tags" })).toContainText(
    "Files on OSHWHub",
  );
  await expect(
    header.getByRole("link", { name: /^e2e-creator/ }),
  ).toHaveAttribute("href", "https://oshwhub.com/e2e-creator");
  await expect(header).toContainText(/Created by e2e-creator.* on OSHWHub/);
  await expect(header).toContainText("Robotheca hosts none of them");
  await expect(header).toContainText("Facts read on 24 October 2026.");
  // The cost only as the page states it, never converted.
  await expect(
    page.getByRole("region", { name: "Project information" }),
  ).toContainText(/9,800[\s\S]*As stated by the creator on OSHWHub\./);
  // The page's own words, and what follows from them.
  await expect(header).toContainText("CC BY-NC-SA 3.0");
  await expect(header).toContainText("As OSHWHub states it");
  await expect(header).toContainText(/Commercial use\s*Not allowed/);
  await expect(
    page.getByRole("link", { name: /^Open on OSHWHub/ }),
  ).toHaveAttribute("href", PAGE);
  // No photo, no download, no files browser, no score.
  await expect(page.locator("#photo")).toContainText(
    "Its license doesn't let Robotheca show its photos.",
  );
  await expect(page.getByRole("link", { name: /^Download/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /^Fork/ })).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Browse all files" }),
  ).toHaveCount(0);
  await expect(page.locator("#buildability")).toHaveCount(0);
  await expect(page.locator("#files")).toContainText(
    "3D printable parts (STL)",
  );
  await expectNoA11yViolations(page);
});

// The owner, 2026-11-09 (EDA-Robot Dog, the sample page for OSHWHub): the
// main page on OSHWLab, OSHWHub's international site, the OSHWHub page as a
// second link, and the makers' build videos as links. Test data, as above.
const LAB_SLUG = "e2e-listing-oshwlab";
const LAB_PAGE = "https://oshwlab.com/oshwhub.com/e2e-lab-robot";
const HUB_PAGE = "https://oshwhub.com/e2e-creator/e2e-lab-robot";
const VIDEOS = "https://www.youtube.com/playlist?list=PLe2eTestPlaylist";

test("an OSHWLab listing names OSHWLab, links OSHWHub and its build videos", async ({
  page,
}) => {
  await pool.query(
    `INSERT INTO "Robot" (id, slug, status, "robotYaml", name, summary, category, difficulty,
       "hardwareLicense", "softwareLicense", "commercialUse", "sourceRepo", "sourceRef",
       "sourcePlatform", listing, "relatedRepos", "externalLinks", "estimatedCost",
       "estimatedCostCurrency", "updatedAt")
     VALUES ($1, $1, 'PUBLISHED', 'test', 'Test OSHWLab robot',
       'A test robot listed from its OSHWLab page.', 'other', 'intermediate',
       'GPL-3.0', 'GPL-3.0', 'UNKNOWN', $2, '', 'OSHWHUB', $3, $4, $5, 9900, 'CNY', now())
     ON CONFLICT (slug) DO UPDATE SET listing = EXCLUDED.listing,
       "relatedRepos" = EXCLUDED."relatedRepos", "externalLinks" = EXCLUDED."externalLinks"`,
    [
      LAB_SLUG,
      LAB_PAGE,
      JSON.stringify({
        creator: { name: "e2e-lab-team", profileUrl: null },
        licenseAsStated: "GPL 3.0",
        offers: ["printable_parts", "pcb", "bom", "guide"],
        readAt: "2026-10-24",
        readFrom: "docs/batches/test.md#B4",
        checked: { by: "owner", at: "2026-10-24" },
      }),
      JSON.stringify([{ url: HUB_PAGE, note: "" }]),
      JSON.stringify([
        { type: "video", url: VIDEOS, label: "Test training: the robot" },
      ]),
    ],
  );
  await page.goto(`/robots/${LAB_SLUG}`);
  const header = page.locator("#overview");
  await expect(header.getByRole("list", { name: "Tags" })).toContainText(
    "Files on OSHWLab",
  );
  await expect(
    page.getByRole("link", { name: /^Open on OSHWLab/ }),
  ).toHaveAttribute("href", LAB_PAGE);
  const others = header.getByRole("list", {
    name: "Other pages of this project",
  });
  await expect(others).toContainText("Also on OSHWHub:");
  await expect(others.getByRole("link")).toHaveAttribute("href", HUB_PAGE);
  const files = page.locator("#files");
  await expect(
    files.getByRole("heading", { name: "Build videos" }),
  ).toBeVisible();
  await expect(
    files.getByRole("link", { name: /Test training: the robot/ }),
  ).toHaveAttribute("href", VIDEOS);
  await expect(files).toContainText("youtube.com");
  await expectNoA11yViolations(page);
});

test("a listing has no files browser, simulator, robot.yaml or claim", async ({
  request,
}) => {
  for (const path of [
    "files",
    "try",
    "robotheca.yaml",
    "robot.yaml",
    "manage",
  ]) {
    const response = await request.get(`/robots/${SLUG}/${path}`);
    expect(response.status(), path).toBe(404);
  }
});

test("its card says where its photo and files are", async ({ page }) => {
  await page.goto("/explore?q=wheel-legged");
  const card = page.getByRole("article").filter({
    hasText: "Test wheel-legged robot",
  });
  await expect(card).toContainText("Photo on OSHWHub");
  // The redesign's card says it in its first line.
  await expect(card).toContainText("Files on OSHWHub");
});

// Screenshots at phone width for the owner, before any deploy.
test.describe("at phone width", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the listing fits a phone", async ({ page }, testInfo) => {
    await page.goto(`/robots/${SLUG}`);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/listing/${testInfo.project.name}-page.png`,
      fullPage: true,
    });
  });
});

test("a listing has its Robot ID card, its licence as OSHWHub states it", async ({
  page,
}) => {
  await page.goto(`/robots/${SLUG}`);
  await page
    .getByRole("link", { name: /^Robot ID/ })
    .first()
    .click();
  await expect(page).toHaveURL(/#id-card$/);
  const card = page.getByRole("region", { name: /^Robot ID/ });
  await expect(card).toContainText("Test wheel-legged robot");
  // No commit off GitHub: the listing page's own words and day.
  await expect(card).toContainText(
    "Licence as OSHWHub states it; facts read on 24 Oct 2026",
  );
  await expect(card).toContainText("Photo on OSHWHub");
  // The licence in OSHWHub's own words, as the page shows it.
  await expect(card).toContainText("Licence: CC BY-NC-SA 3.0");
  await expect(card).not.toContainText("hardware and software");
  await expect(card).toContainText("Commercial use: Not allowed");
  await expect(card.locator("img")).toHaveCount(0);
});
