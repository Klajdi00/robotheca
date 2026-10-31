import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { refreshPages } from "./support/refresh";
import { pool, signInAs } from "./support/session";

// Step-by-step guides (docs/GUIDES_PLAN.md): the robot page shows the guide
// a person published, credited, each step linked to its original; the
// admin page lists every difference and publishes only a guide without
// problems left; nobody else sees it. Each project has its own rows.

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROBOT = "koch-v1-1";
const SHA = "e".repeat(40);
const LINK = `https://github.com/acme/koch/blob/${SHA}/README.md#L10-L20`;

test.describe.configure({ mode: "default" });

const ids = (project: string) => ({
  published: `e2e-guide-pub-${project}`,
  draft: `e2e-guide-draft-${project}`,
  blocked: `e2e-guide-blocked-${project}`,
  failing: `e2e-guide-failing-${project}`,
});

function sections(title: string, blocking = false) {
  return [
    {
      source: 0,
      heading: "Joint 1",
      firstLine: 10,
      lastLine: 20,
      link: LINK,
      original:
        "## Joint 1\n- Use 4 M2x6mm screws. No screws are required for the bottom horn.",
      partsTable: false,
      rounds: 0,
      unresolvedLinks: [],
      code: {
        added: blocking ? ["1"] : [],
        missing: [],
        notExact: [],
        badMedia: [],
        lostMedia: [],
        strength: [],
      },
      differences: [
        {
          step: 1,
          kind: "added",
          original: "",
          adapted: "You need: 4 M2x6mm screws",
          changesFact: false,
          note: "A 'You need' list is added from the step's own words.",
        },
        {
          step: 1,
          kind: "changed",
          // A long address quoted from the original must not widen the page.
          original: `Buy them at https://www.example.com/product-detail/Feetech-STS3215-Servo-${"x".repeat(120)}.html`,
          adapted: "Buy them from the parts list.",
          changesFact: false,
          note: "The shop address is left to the parts list.",
        },
      ],
      steps: [
        {
          title,
          time: "",
          needs: ["4 M2x6mm screws"],
          actions: [
            "Fasten the motor with 4 M2x6mm screws.",
            "No screws are required for the bottom horn.",
          ],
          commands: [
            {
              label: "Command",
              code: "lerobot-setup-motors --robot.port=/dev/ttyACM0",
            },
          ],
          expected: [],
          tables: [
            {
              caption: "Motor by joint",
              header: ["Joint", "Motor"],
              rows: [["Shoulder Pan", "1"]],
            },
          ],
          warnings: ["Make sure only one motor is connected."],
          media: ["https://example.org/joint1.mp4"],
        },
      ],
    },
  ];
}

async function insert(id: string, status: string, title: string, blocking = 0) {
  await pool.query(
    `INSERT INTO "RobotGuide" (id, "robotId", status, sources, sections, licence, "shareAlike", model, "costUsd", blocking, "reviewedAt", "updatedAt")
     SELECT $1, r.id, $2::"RobotGuideStatus", $3::jsonb, $4::jsonb, 'Apache-2.0', false, 'claude-sonnet-5-5', 0.5, $5, CASE WHEN $2 = 'PUBLISHED' THEN now() END, now()
       FROM "Robot" r WHERE r.slug = $6`,
    [
      id,
      status,
      JSON.stringify([
        {
          repo: "acme/koch",
          sha: SHA,
          path: "README.md",
          licence: "Apache-2.0",
          shareAlike: false,
        },
      ]),
      JSON.stringify(sections(title, blocking > 0)),
      blocking,
      ROBOT,
    ],
  );
}

async function clean(project: string) {
  await pool.query(`DELETE FROM "RobotGuide" WHERE id = ANY($1)`, [
    Object.values(ids(project)),
  ]);
}

test.beforeAll(async ({}, info) => {
  const project = info.project.name;
  const mine = ids(project);
  await clean(project);
  await insert(mine.published, "PUBLISHED", `Fasten the base (${project})`);
  await insert(mine.draft, "DRAFT", `Attach the shoulder (${project})`);
  await insert(mine.blocked, "DRAFT", `Blocked step (${project})`, 1);
  await insert(mine.failing, "DRAFT", `Unreached step (${project})`);
  await refreshPages();
});

test.afterAll(async ({}, info) => {
  await clean(info.project.name);
  await refreshPages();
});

async function expectNoAxeErrors(page: Page) {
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

test("the robot page shows the published guide, credited, each step linked to its original", async ({
  page,
}) => {
  const project = test.info().project.name;
  await page.goto(`/robots/${ROBOT}`);
  const guide = page.getByRole("region", { name: "Step by step" });
  await expect(guide).toBeVisible();
  await expect(guide).toContainText("License of the original: Apache-2.0.");
  await expect(guide).toContainText(
    "A person reviewed every difference from the original",
  );
  const step = guide.getByRole("heading", {
    level: 4,
    name: `1. Fasten the base (${project})`,
  });
  await expect(step).toBeVisible();
  // The creator's words, the table kept as a table, the command, the note.
  await expect(guide).toContainText(
    "No screws are required for the bottom horn.",
  );
  await expect(guide.getByRole("cell", { name: "Shoulder Pan" })).toBeVisible();
  await expect(guide.locator("pre code")).toContainText(
    "lerobot-setup-motors --robot.port=/dev/ttyACM0",
  );
  await expect(guide.getByRole("note")).toContainText(
    "Make sure only one motor is connected.",
  );
  await expect(
    guide.getByRole("link", { name: /^Video on example\.org/ }),
  ).toHaveAttribute("href", "https://example.org/joint1.mp4");
  await expect(guide.getByRole("link", { name: /^Joint 1/ })).toHaveAttribute(
    "href",
    LINK,
  );
  // Drafts never show.
  await expect(page.getByText(`Attach the shoulder (${project})`)).toHaveCount(
    0,
  );
  await expectNoAxeErrors(page);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("only an admin reviews guides", async ({ page, context }) => {
  expect((await page.goto("/admin/guides"))?.status()).toBe(404);
  await signInAs(context, "alice");
  expect((await page.goto("/admin/guides"))?.status()).toBe(404);
  expect(
    (
      await page.goto(`/admin/guides/${ids(test.info().project.name).draft}`)
    )?.status(),
  ).toBe(404);
});

test("an admin reads every difference, and publishes only a guide without problems left", async ({
  page,
  context,
}) => {
  const project = test.info().project.name;
  const mine = ids(project);
  await signInAs(context, "admin");

  await page.goto("/admin/guides");
  await expect(
    page.getByRole("heading", { level: 1, name: "Step-by-step guides" }),
  ).toBeVisible();

  await page.goto(`/admin/guides/${mine.blocked}`);
  await expect(
    page.getByText("Code check: to fix before publishing"),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Publish on the robot page" }),
  ).toBeDisabled();

  await page.goto(`/admin/guides/${mine.draft}`);
  await expect(
    page.getByText("A 'You need' list is added from the step's own words."),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /original, lines 10–20/ }),
  ).toHaveAttribute("href", LINK);
  await expectNoAxeErrors(page);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  await page.getByRole("button", { name: "Publish on the robot page" }).click();
  // Said plainly, and still said once the page shows the new state.
  await expect(
    page.getByRole("status").filter({ hasText: "Published" }).first(),
  ).toContainText("the robot page shows it within 5 minutes");
  await page.reload();
  await expect(page.getByRole("status")).toContainText(/^Published on /);
  await expect(
    page.getByRole("button", { name: "Publish on the robot page" }),
  ).toHaveCount(0);

  // The robot page shows the newly published guide (its ready copy is made again).
  await expect
    .poll(
      async () => {
        await page.goto(`/robots/${ROBOT}`);
        return page
          .getByRole("heading", {
            level: 4,
            name: `1. Attach the shoulder (${project})`,
          })
          .count();
      },
      { timeout: 30_000 },
    )
    .toBe(1);
  const replaced = await pool.query(
    `SELECT status FROM "RobotGuide" WHERE id = $1`,
    [mine.published],
  );
  expect(replaced.rows[0]?.status).toBe("REPLACED");
});

test("a Publish click that fails says why, and changes nothing", async ({
  page,
  context,
}) => {
  // The owner's first click on 2026-10-31 changed nothing and said nothing.
  const { failing } = ids(test.info().project.name);
  const status = async () =>
    (
      await pool.query(`SELECT status FROM "RobotGuide" WHERE id = $1`, [
        failing,
      ])
    ).rows[0]?.status;
  const publish = page.getByRole("button", {
    name: "Publish on the robot page",
  });
  await signInAs(context, "admin");

  // The click never reaches the server (a lost connection, a page left
  // open across a deploy).
  await page.goto(`/admin/guides/${failing}`);
  await page.route(`**/admin/guides/${failing}`, (route) =>
    route.request().method() === "POST" ? route.abort() : route.continue(),
  );
  await publish.click();
  // (Next.js keeps its own empty role="alert" route announcer on the page.)
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "the server did not answer this click" }),
  ).toBeVisible();
  expect(await status()).toBe("DRAFT");
  await page.unroute(`**/admin/guides/${failing}`);

  // Signed out between opening the page and clicking.
  await page.goto(`/admin/guides/${failing}`);
  await context.clearCookies();
  await publish.click();
  await expect(
    page.getByRole("alert").filter({ hasText: "you are signed out" }),
  ).toBeVisible();
  expect(await status()).toBe("DRAFT");
});
