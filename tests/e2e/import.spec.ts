import { expect, type Page, test } from "@playwright/test";
import { PEOPLE, pool, signInAs } from "./support/session";

// The GitHub import, end to end in the browser. The server runs in test mode
// (playwright.config.ts): GitHub and the LLM are fixtures, so nothing here
// calls a real service. Runs after the other tests (it publishes robots) and
// removes what it published.

test.describe.configure({ mode: "serial" });

// The dev server compiles a page on its first visit: give navigations time.
const NAVIGATION = { timeout: 30_000 };

const FIXTURE_REPOS = [
  "https://github.com/alice/arm-with-yaml",
  "https://github.com/alice/arm-readme",
  "https://github.com/robot-org/rover",
  "https://github.com/dave/no-license",
];
const people = Object.values(PEOPLE).map((p) => p.id);

async function clean() {
  await pool.query(`DELETE FROM "Robot" WHERE "sourceRepo" = ANY($1)`, [
    FIXTURE_REPOS,
  ]);
  await pool.query(`DELETE FROM "ImportJob" WHERE "userId" = ANY($1)`, [
    people,
  ]);
}

test.beforeAll(clean);
test.afterAll(async () => {
  await clean();
  await pool.query(`DELETE FROM "user" WHERE id = ANY($1)`, [people]);
  await pool.end();
});

/** Start an import, then wait while the worker reads the repository. */
async function analyse(page: Page, repository: string) {
  await page.goto("/import");
  await page.getByLabel("GitHub repository").fill(repository);
  await page.getByRole("button", { name: "Analyse" }).click();
  await expect(page).toHaveURL(/\/import\/[a-z0-9]+$/, { timeout: 30_000 });
  await expect(
    page.getByRole("heading", { name: "Reading the repository…" }),
  ).toHaveCount(0, { timeout: 60_000 });
}

test("signed out, the import page asks to sign in with GitHub", async ({
  page,
}) => {
  await page.goto("/import");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Import a robot from GitHub",
  );
  await expect(
    page.getByRole("button", { name: "Sign in with GitHub" }),
  ).toBeVisible();
  await expect(page.getByLabel("GitHub repository")).toHaveCount(0);
});

test("the creator imports a repository with a robot.yaml and publishes it", async ({
  page,
  context,
}) => {
  await signInAs(context, "alice");
  await analyse(page, "https://github.com/alice/arm-with-yaml");

  const files = page.getByRole("region", { name: "Files we found" });
  await expect(files).toContainText("urdf/arm.urdf");
  await expect(files).toContainText("bom.csv (2 lines)");
  await expect(files).toContainText("Hardware: MIT (LICENSE)");
  await expect(
    page.getByText("Filled in from the repository's robotheca.yaml"),
  ).toBeVisible();
  await expect(page.getByLabel("Name")).toHaveValue("Fixture Arm");
  await expect(page.getByText("Please check")).toHaveCount(0);

  await page.getByRole("button", { name: "Continue to review" }).click();
  await expect(page).toHaveURL(/\/review$/, NAVIGATION);
  await expect(
    page.getByRole("region", {
      name: "The robotheca.yaml that will be published",
    }),
  ).toContainText("name: Fixture Arm");
  // The score it will get, before publishing (Phase 9).
  const score = page.getByRole("region", { name: /^Why it scores/ });
  await expect(score).toContainText("The score this robot will get");
  await expect(score).toContainText(
    /Ready to build|Buildable with some effort|Incomplete documentation/,
  );
  await expect(score).toContainText("A URDF with all its mesh files.");
  await expect(score).toContainText("2 lines:");
  // The preview of the chosen files before publishing (item 15): the URDF
  // can be opened in 3D from GitHub at the pinned commit.
  const preview = page.getByRole("region", {
    name: "Preview: the photo and the 3D view",
  });
  await expect(
    preview.getByRole("button", { name: /^View the robot in 3D/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(
    page.getByRole("heading", { name: "Fixture Arm is on Robotheca" }),
  ).toBeVisible({ timeout: 60_000 });

  // The robot.yaml for the creator's repository: no pinned commit.
  const href = await page
    .getByRole("link", { name: "Download robotheca.yaml" })
    .getAttribute("href");
  const yaml = await (await page.request.get(href!)).text();
  expect(yaml).toContain("name: Fixture Arm");
  expect(yaml).toContain("repository: https://github.com/alice/arm-with-yaml");
  expect(yaml).not.toContain("ref:");

  await page.getByRole("link", { name: "See the robot page" }).click();
  await expect(page).toHaveURL(/\/robots\/fixture-arm$/, NAVIGATION);
  await expect(
    page.getByText(
      // Links carry a hidden "(opens in a new tab)".
      /Published by its creator, @alice.*, from github\.com\/alice\/arm-with-yaml/,
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: /^View (the robot|the parts|the incomplete model) in 3D/,
    }),
  ).toBeVisible();
  // The repository has a script: the warning sits with the licenses.
  await expect(
    page.getByRole("note", { name: "Executable files" }),
  ).toContainText(
    "This repository contains executable files that Robotheca doesn't check.",
  );
});

test("the same repository cannot be imported twice", async ({
  page,
  context,
}) => {
  await signInAs(context, "bob");
  await page.goto("/import");
  await page.getByLabel("GitHub repository").fill("alice/arm-with-yaml");
  await page.getByRole("button", { name: "Analyse" }).click();
  const alert = page
    .getByRole("alert")
    .filter({ hasText: "already on Robotheca" });
  await expect(alert).toBeVisible({ timeout: 30_000 });
  await expect(
    alert.getByRole("link", { name: "See Fixture Arm" }),
  ).toHaveAttribute("href", "/robots/fixture-arm");
});

test("a repository that cannot be read is explained", async ({
  page,
  context,
}) => {
  await signInAs(context, "bob");
  await analyse(page, "dave/secret");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This repository could not be imported",
  );
  await expect(
    page.getByRole("alert").filter({ hasText: "This repository is private." }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Import another repository" }),
  ).toBeVisible();
});

test("fields filled in by the AI are flagged and must be confirmed", async ({
  page,
  context,
}) => {
  await signInAs(context, "alice");
  await analyse(page, "alice/arm-readme");

  await expect(
    page.getByText(/filled in automatically from the README/),
  ).toBeVisible();
  await expect(
    page.getByText(
      /2 values were left out because the README does not state them/,
    ),
  ).toBeVisible();
  await expect(page.getByLabel(/^Name/)).toHaveValue("Readme Arm");
  await expect(page.locator('label[for="name"]')).toContainText("Please check");
  // A number the README does not state is not offered.
  await expect(page.getByLabel(/^Hands-on time/)).toHaveValue("");
  await expect(page.getByLabel(/^Print time/)).toHaveValue("9");

  await page.getByLabel(/^Name/).fill("Readme Desk Arm");
  await page.getByLabel("Photo").selectOption("");
  await page.getByRole("button", { name: "Continue to review" }).click();
  await expect(page).toHaveURL(/\/review$/, NAVIGATION);

  const confirm = page.getByLabel(
    "I have checked these fields against the repository, and they are correct.",
  );
  await expect(
    page.getByText("Filled in automatically, still unchanged:"),
  ).toBeVisible();
  await expect(page.getByText(/^summary, category, level/)).toBeVisible();
  await expect(confirm).toHaveAttribute("required", "");
  await confirm.check();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(
    page.getByRole("heading", { name: "Readme Desk Arm is on Robotheca" }),
  ).toBeVisible({ timeout: 60_000 });
});

test("a suggestion goes to the admin review list, then is published as suggested", async ({
  browser,
}) => {
  const bob = await browser.newContext();
  await signInAs(bob, "bob");
  const page = await bob.newPage();
  await analyse(page, "robot-org/rover");
  await expect(page.getByText("You are suggesting this robot.")).toBeVisible();
  await expect(page.getByLabel(/Hardware license/)).toHaveCount(0);
  await expect(
    page.getByText("Hardware: CERN-OHL-S-2.0").first(),
  ).toBeVisible();
  await page.getByLabel(/^Name/).fill("Org Rover");
  await page
    .getByLabel(/^Summary/)
    .fill("A four-wheel rover from an organisation.");
  await page.getByLabel("Category").selectOption("rover");
  await page.getByLabel("Level").selectOption("intermediate");
  await page.getByRole("button", { name: "Continue to review" }).click();
  await expect(page).toHaveURL(/\/review$/, NAVIGATION);
  const confirm = page.getByLabel(/I have checked these fields/);
  if (await confirm.count()) await confirm.check();
  await page.getByRole("button", { name: "Send for review" }).click();
  await expect(
    page.getByRole("heading", { name: "Thank you for the suggestion" }),
  ).toBeVisible();

  // Not an admin: the review list does not exist for bob.
  expect((await page.request.get("/admin/suggestions")).status()).toBe(404);

  const admin = await browser.newContext();
  await signInAs(admin, "admin");
  const review = await admin.newPage();
  await review.goto("/admin/suggestions");
  await review.getByRole("link", { name: "Org Rover" }).click();
  await expect(review.getByText("Suggested by @bob")).toBeVisible();
  await review.getByRole("button", { name: "Publish this robot" }).click();
  // The worker publishes it; the suggestion page follows the progress.
  await review
    .getByRole("status")
    .getByRole("link", { name: "See the robot page" })
    .click({ timeout: 60_000 });
  await expect(review).toHaveURL(/\/robots\/org-rover$/, NAVIGATION);
  await expect(
    review.getByText(
      /Suggested by @bob.*, created by @robot-org.*, from github\.com\/robot-org\/rover/,
    ),
  ).toBeVisible();
  await bob.close();
  await admin.close();
});

test("a suggestion with unclear licenses cannot be sent", async ({
  page,
  context,
}) => {
  await signInAs(context, "bob");
  await analyse(page, "dave/no-license");
  const alert = page
    .getByRole("alert")
    .filter({ hasText: "This suggestion cannot be sent." });
  await expect(alert).toContainText("do not say clearly");
});

test("only the creator manages a robot; the creator can remove it", async ({
  browser,
}) => {
  const bob = await browser.newContext();
  await signInAs(bob, "bob");
  const other = await bob.newPage();
  await other.goto("/robots/fixture-arm/manage");
  await expect(
    other.getByText(
      /Only the creator of github\.com\/alice\/arm-with-yaml can manage this robot/,
    ),
  ).toBeVisible();
  await bob.close();

  const alice = await browser.newContext();
  await signInAs(alice, "alice");
  const page = await alice.newPage();
  await page.goto("/robots/fixture-arm/manage");
  await expect(
    page.getByText("This robot is yours on Robotheca."),
  ).toBeVisible();
  await page.getByLabel(/Remove Fixture Arm from Robotheca/).check();
  await page.getByRole("button", { name: "Remove from Robotheca" }).click();
  await expect(page).toHaveURL(/\/explore$/, NAVIGATION);
  expect((await page.request.get("/robots/fixture-arm")).status()).toBe(404);
  await alice.close();
});

test("the account menu signs out", async ({ page, context }) => {
  await signInAs(context, "alice");
  await page.goto("/");
  const menu = page.getByText("Account menu for").locator("..");
  await expect(page.getByText("@alice")).toBeVisible();
  await menu.click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(
    page.getByRole("link", { name: "Log in" }).first(),
  ).toBeVisible();
});
