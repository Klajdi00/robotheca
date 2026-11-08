import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { signInAs } from "./support/session";

// The robotheca.yaml checker (/robotheca-yaml/check) and the old addresses'
// redirects (src/lib/robot-yaml/moves.ts). docs/tracks/a-standard.md item 1.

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

const GOOD = `format_version: "0.1"
name: Test Bot
summary: A small robot used in tests.
category: rover
difficulty: beginner
license:
  hardware: CERN-OHL-S-2.0
  software: MIT
source:
  repository: https://github.com/example/test-bot
`;

const result = (page: Page) => page.getByRole("region", { name: "Result" });

test("a good file is valid", async ({ page }) => {
  await page.goto("/robotheca-yaml/check");
  await page.getByLabel("Paste your file").fill(GOOD);
  await page.getByRole("button", { name: "Check the file" }).click();
  await expect(result(page)).toContainText(
    "This file is valid: it follows robotheca.yaml version 0.1.",
  );
  await expectNoA11yViolations(page);
});

test("the example is valid", async ({ page }) => {
  await page.goto("/robotheca-yaml/check");
  await page.getByRole("button", { name: "Try the example" }).click();
  await expect(result(page)).toContainText("This file is valid");
});

test("a broken file lists each problem with its line", async ({ page }) => {
  await page.goto("/robotheca-yaml/check");
  const broken = GOOD.replace("category: rover", "category: spaceship")
    .replace("difficulty: beginner\n", "")
    .concat("colour: red\n");
  await page.getByLabel("Paste your file").fill(broken);
  await page.getByRole("button", { name: "Check the file" }).click();
  const box = result(page);
  await expect(box).toContainText("This file has 3 problems.");
  await expect(box.getByRole("listitem")).toHaveCount(3);
  await expect(box.getByRole("listitem").first()).toContainText(
    "difficulty is required.",
  );
  await expect(
    box.getByRole("listitem").filter({ hasText: "category must be one of" }),
  ).toContainText("Line 4");
  await expect(
    box.getByRole("listitem").filter({ hasText: "colour" }),
  ).toContainText(/Line 10\s*colour is not a field of robotheca\.yaml 0\.1\./);
  await expectNoA11yViolations(page);
});

test("a YAML mistake is said in plain words", async ({ page }) => {
  await page.goto("/robotheca-yaml/check");
  await page
    .getByLabel("Paste your file")
    .fill(GOOD.replace("  software: MIT", "\tsoftware: MIT"));
  await page.getByRole("button", { name: "Check the file" }).click();
  await expect(result(page)).toContainText(
    "a line is indented with a tab. Indent with spaces only.",
  );
});

test("a file chosen as robot.yaml is checked, with a note on its name", async ({
  page,
}) => {
  await page.goto("/robotheca-yaml/check");
  await page.getByLabel("Or choose it on your computer").setInputFiles({
    name: "robot.yaml",
    mimeType: "text/yaml",
    buffer: Buffer.from(GOOD),
  });
  const box = result(page);
  await expect(box).toContainText("This file is valid");
  await expect(box).toContainText("the old name. Robotheca still reads it");
  await expect(page.getByLabel("Paste your file")).toHaveValue(GOOD);
});

test("Robocorp's robot.yaml is recognised and left out", async ({ page }) => {
  await page.goto("/robotheca-yaml/check");
  await page.getByLabel("Or choose it on your computer").setInputFiles({
    name: "robot.yaml",
    mimeType: "text/yaml",
    buffer: Buffer.from(
      "tasks:\n  Run:\n    shell: python -m robot tasks.robot\ncondaConfigFile: conda.yaml\nartifactsDir: output\n",
    ),
  });
  await expect(result(page)).toContainText(
    "This looks like the robot.yaml of Robocorp",
  );
});

test("the old addresses redirect for good", async ({ request }) => {
  const guide = await request.get("/robot-yaml", { maxRedirects: 0 });
  expect(guide.status()).toBe(308);
  expect(guide.headers().location).toBe("/robotheca-yaml");

  // Deeper old addresses keep working (the owner, 2026-11-08: the forum
  // links to /robot-yaml).
  const deeper = await request.get("/robot-yaml/check", { maxRedirects: 0 });
  expect(deeper.status()).toBe(308);
  expect(deeper.headers().location).toBe("/robotheca-yaml/check");
  expect((await request.get("/robot-yaml/check")).status()).toBe(200);

  const file = await request.get("/robots/so-101/robot.yaml", {
    maxRedirects: 0,
  });
  expect(file.status()).toBe(308);
  expect(file.headers().location).toBe("/robots/so-101/robotheca.yaml");

  const followed = await request.get("/robots/so-101/robot.yaml");
  expect(followed.status()).toBe(200);
  expect(await followed.text()).toContain('format_version: "0.1"');
});

test("the guide links to the checker", async ({ page }) => {
  await page.goto("/robotheca-yaml");
  await expect(
    page.getByRole("heading", { level: 1, name: "The robotheca.yaml guide" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Check your file on Robotheca" })
    .click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Check your robotheca.yaml" }),
  ).toBeVisible();
});

// robotheca.yaml 1.0 (the owner's approval of 2026-11-08).

test("the specification page shows 1.0, with its licence", async ({ page }) => {
  await page.goto("/robotheca-yaml/spec");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "The robotheca.yaml specification",
    }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "Changelog" })).toBeVisible();
  await expect(page.getByText("CC BY 4.0").first()).toBeVisible();
  await expectNoA11yViolations(page);
});

test("both schemas are served as files", async ({ request }) => {
  const v1 = await request.get("/robotheca-yaml/robotheca.schema.json");
  expect(v1.status()).toBe(200);
  expect(v1.headers()["content-type"]).toContain("application/schema+json");
  expect((await v1.json()).title).toBe("robotheca.yaml 1.0");
  const v01 = await request.get("/robotheca-yaml/robot.schema.json");
  expect((await v01.json()).title).toBe("robot.yaml v0.1");
});

test("a 0.1 file with a 1.0 field is told how to fix it", async ({ page }) => {
  await page.goto("/robotheca-yaml/check");
  await page
    .getByLabel("Paste your file")
    .fill(GOOD + "files:\n  mujoco: mjcf/scene.xml\n");
  await page.getByRole("button", { name: "Check the file" }).click();
  await expect(result(page)).toContainText(
    'files.mujoco came in version 1.0. To use it, write format_version: "1.0" at the top of the file.',
  );
});

test("the example is a valid 1.0 file", async ({ page }) => {
  await page.goto("/robotheca-yaml/check");
  await page.getByRole("button", { name: "Try the example" }).click();
  await expect(result(page)).toContainText(
    "This file is valid: it follows robotheca.yaml version 1.0.",
  );
  await expect(result(page)).toContainText("The cost it states: €320–€380.");
});

// The generator (the owner's go of 2026-11-08): the guide's "Make my
// robotheca.yaml" box. The worker reads the fixture repository in test
// mode (tests/fixtures/github). Its own person, so no other spec shares its
// hourly limit.
const MAKER = {
  id: "e2e-track-a-maker",
  name: "track-a-maker",
  login: "track-a-maker",
  githubId: "880001",
};

test("signed out, the box asks to sign in", async ({ page }) => {
  await page.goto("/robotheca-yaml");
  const box = page.getByRole("region", { name: "Make my robotheca.yaml" });
  await box
    .getByLabel("Your robot's GitHub repository")
    .fill("github.com/alice/arm-readme");
  await box.getByRole("button", { name: "Make my robotheca.yaml" }).click();
  await expect(box.getByRole("alert")).toContainText("Please sign in first");
  await expect(box.getByRole("link", { name: "Sign in" })).toHaveAttribute(
    "href",
    "/login?next=%2Frobotheca-yaml%23make",
  );
});

test("signed in, a repository becomes a proposed file to copy", async ({
  page,
  context,
}) => {
  await signInAs(context, MAKER);
  await page.goto("/robotheca-yaml");
  const box = page.getByRole("region", { name: "Make my robotheca.yaml" });
  await box
    .getByLabel("Your robot's GitHub repository")
    .fill("github.com/alice/arm-readme");
  await box.getByRole("button", { name: "Make my robotheca.yaml" }).click();
  await expect(page).toHaveURL(/\/robotheca-yaml\/make\/[a-z0-9]+$/);
  // The worker reads the repository; the page updates by itself.
  await expect(
    page.getByRole("heading", { level: 1, name: "Your robotheca.yaml" }),
  ).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText("Nothing was guessed")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Fill in these lines first" }),
  ).toBeVisible();
  const file = page.locator("pre");
  await expect(file).toContainText('format_version: "1.0"');
  await expect(file).toContainText("hardware: Apache-2.0");
  await expect(file).toContainText("category: # choose one:");
  await expect(
    page.getByRole("button", { name: "Copy the file" }),
  ).toBeVisible();
  await expectNoA11yViolations(page);

  // Nobody else sees it.
  const url = page.url();
  await context.clearCookies();
  await signInAs(context, "bob");
  const other = await page.goto(url);
  expect(other?.status()).toBe(404);
});
