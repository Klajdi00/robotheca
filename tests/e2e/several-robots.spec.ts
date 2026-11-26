import { expect, test } from "@playwright/test";
import { refreshPages } from "./support/refresh";
import { pool } from "./support/session";

// Several robots in one repository (track A, robotheca.yaml 1.1): a robot
// that lives in a folder of its repository says so on its page, its file
// browser opens on its folder, and "Also in this repository" names the
// repository's other robots. Two robots of this test's own, in one test
// repository per project (the import of such a repository has its own test
// on the fixture folder-org/two-arms: tests/db/folder-import.test.ts).
// SO-101 is alone in its repository (seed/so-101.robot.yaml): nothing new
// shows on its page.

test.describe.configure({ mode: "default" });

const SHA = "d".repeat(40);
const names = (project: string) => {
  const repo = `https://github.com/e2e-folders/two-arms-${project}`;
  return {
    repo,
    rs: `e2e-folder-rs-${project}`,
    dm: `e2e-folder-dm-${project}`,
  };
};
const mine = () => names(test.info().project.name);

async function clean(project: string) {
  const { rs, dm } = names(project);
  await pool.query(
    `DELETE FROM "RobotFolder" WHERE "robotId" = ANY($1::text[])`,
    [[rs, dm]],
  );
  await pool.query(`DELETE FROM "Robot" WHERE slug = ANY($1::text[])`, [
    [rs, dm],
  ]);
}

test.beforeAll(async ({}, info) => {
  const { repo, rs, dm } = names(info.project.name);
  await clean(info.project.name);
  const robots: Array<[string, string, string]> = [
    [rs, "Test folder arm RS", "hardware/arm_rs/"],
    [dm, "Test folder arm DM", "hardware/arm_dm/"],
  ];
  for (const [slug, name, folder] of robots) {
    await pool.query(
      `INSERT INTO "Robot" (id, slug, status, "robotYaml", name, summary, category, difficulty,
         "hardwareLicense", "softwareLicense", "commercialUse", "sourceRepo", "sourceRef",
         "sourceOwner", "repoTree", buildability, "buildabilityScore", "updatedAt")
       VALUES ($1, $1, 'PUBLISHED', 'test', $2,
         'A test arm that lives in a folder of its repository.', 'other',
         'intermediate', 'MIT', 'MIT', 'YES', $3, $4, 'e2e-folders', $5, $6, 40, now())`,
      [
        slug,
        name,
        repo,
        SHA,
        // Category "other": the arms' rows and counts of other tests stay
        // as the seed has them. Its folder's files and the root licence,
        // as a publish keeps them
        // (scopeTree); no Markdown file, so no guide is read from GitHub.
        JSON.stringify([
          ["LICENSE", 1000],
          [`${folder}parts.csv`, 300],
          [`${folder}stl/base.stl`, 4000],
        ]),
        // Measured at its pinned commit, with every field of a stored
        // score (src/lib/score/buildability.ts and store.ts), as the ID
        // card's test robot.
        JSON.stringify({
          version: 2,
          total: 40,
          outOf: 100,
          commitSha: SHA,
          components: [],
          closedParts: { names: [], points: 0, hint: null },
          measuredAt: "2026-11-26T00:00:00.000Z",
        }),
      ],
    );
    await pool.query(
      `INSERT INTO "RobotFolder" ("robotId", repo, path) VALUES ($1, $2, $3)`,
      [slug, repo.toLowerCase(), folder],
    );
  }
  await refreshPages();
});

test.afterAll(async ({}, info) => {
  await clean(info.project.name);
});

const SLOW = { timeout: 30_000 };

test("a robot in a folder names its folder and its neighbour", async ({
  page,
}) => {
  const { repo, rs, dm } = mine();
  await page.goto(`/robots/${rs}`);
  await expect(
    page.getByRole("heading", { level: 1, name: "Test folder arm RS" }),
  ).toBeVisible(SLOW);

  // Its folder, linked at the pinned commit, wherever its repository is
  // named: the credit line under the title and "Made by".
  // (A link that leaves Robotheca says so in its name: page-ui's External.)
  const folderLinks = page.getByRole("link", {
    name: "hardware/arm_rs/ (opens in a new tab)",
    exact: true,
  });
  await expect(folderLinks.first()).toBeVisible();
  expect(await folderLinks.count()).toBeGreaterThanOrEqual(2);
  for (const link of await folderLinks.all()) {
    await expect(link).toHaveAttribute(
      "href",
      `${repo}/tree/${SHA}/hardware/arm_rs`,
    );
  }

  // The file browser opens on its folder.
  await expect(
    page.getByRole("link", { name: "Browse all files" }),
  ).toHaveAttribute("href", `/robots/${rs}/files/hardware/arm_rs`);

  // The repository's other robot, with its own page; never itself.
  const also = page.getByRole("region", { name: "Also in this repository" });
  await expect(also).toBeVisible();
  const items = also.getByRole("listitem");
  await expect(items).toHaveCount(1);
  await expect(items).toContainText("hardware/arm_dm/");
  await expect(
    also.getByRole("link", { name: "Test folder arm DM", exact: true }),
  ).toHaveAttribute("href", `/robots/${dm}`);

  // No sideways scroll, at the phone's width too.
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});

test("its file browser lists its folder", async ({ page }) => {
  const { rs } = mine();
  await page.goto(`/robots/${rs}/files/hardware/arm_rs`);
  await expect(page.getByRole("link", { name: /parts\.csv/ })).toBeVisible(
    SLOW,
  );
  // Its neighbour's folder is not among its files.
  await page.goto(`/robots/${rs}/files/hardware`);
  await expect(page.getByRole("link", { name: /arm_rs/ })).toBeVisible(SLOW);
  await expect(page.getByRole("link", { name: /arm_dm/ })).toHaveCount(0);
});

test("a robot alone in its repository shows nothing new", async ({ page }) => {
  await page.goto("/robots/so-101");
  await expect(
    page.getByRole("heading", { level: 1, name: "SO-101" }),
  ).toBeVisible(SLOW);
  await expect(
    page.getByRole("region", { name: "Also in this repository" }),
  ).toHaveCount(0);
  // Its file browser opens at the repository's root, as before.
  await expect(
    page.getByRole("link", { name: "Browse all files" }),
  ).toHaveAttribute("href", "/robots/so-101/files");
});
