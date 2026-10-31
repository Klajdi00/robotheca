import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { refreshPages } from "./support/refresh";
import { type Person, pool, signInAs } from "./support/session";

// Favourites (docs/ACCOUNTS_PLAN.md a): the heart on robot, software and AI
// model cards and pages. Signed out it asks to sign in and comes back;
// signed in it saves at once, the list shows what was saved in three tabs,
// and "Download my data" holds it. The desktop and phone projects run at
// the same time: each has its own person and entries, named after it.

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

function mine(project = test.info().project.name) {
  return {
    person: {
      id: `e2e-fav-${project}`,
      name: `Fav ${project}`,
      googleId: `g-fav-${project}`,
    } satisfies Person,
    tool: { slug: `e2e-fav-tool-${project}`, name: `E2E Fav Tool ${project}` },
    model: {
      slug: `e2e-fav-model-${project}`,
      name: `E2E Fav Model ${project}`,
    },
  };
}

// One worker per project runs this file in order (beforeAll runs in every
// worker).
test.describe.configure({ mode: "default" });

async function clean(project: string) {
  const { person, tool, model } = mine(project);
  // Favourites go with the person and the entries (onDelete: Cascade).
  await pool.query(`DELETE FROM "user" WHERE id = $1`, [person.id]);
  await pool.query(`DELETE FROM "Software" WHERE slug = ANY($1)`, [
    [tool.slug, model.slug],
  ]);
}

test.beforeAll(async ({}, info) => {
  const project = info.project.name;
  const { tool, model } = mine(project);
  await clean(project);
  for (const [entry, kind, type] of [
    [tool, "SOFTWARE", "LIBRARY"],
    [model, "AI_MODEL", "AI_MODEL"],
  ] as const) {
    await pool.query(
      `INSERT INTO "Software" (id, slug, status, "publishedAt", name, summary, category, type, kind, "sourceUrl", platform, "lastCommitAt", "updatedAt")
       VALUES ($1, $1, 'PUBLISHED', now(), $2, 'An entry for the favourites tests.', 'NAVIGATION_MAPPING', $3, $4, $5, 'GITHUB', now(), now())`,
      [
        entry.slug,
        entry.name,
        type,
        kind,
        `https://github.com/example/${entry.slug}`,
      ],
    );
  }
  // The rows above went in with SQL: the pages' ready copies are made again.
  await refreshPages();
});

test.afterAll(async ({}, info) => clean(info.project.name));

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

/** The page's own heart, once the page knows who is signed in. */
async function pageHeart(page: Page) {
  const heart = page.getByRole("button", { name: "Favourite", exact: true });
  await expect(heart).toHaveAttribute("data-favourite", "ready");
  return heart;
}

/** Taps a heart and waits for the server to keep the change. */
async function tap(page: Page, heart: ReturnType<Page["getByRole"]>) {
  const saved = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/favourites") && r.request().method() === "POST",
  );
  await heart.click();
  expect((await saved).status()).toBe(200);
}

test("signed out, a heart asks to sign in and comes back to the page", async ({
  page,
}) => {
  await page.goto("/robots/so-101");
  const heart = await pageHeart(page);
  await expect(heart).toHaveAttribute("aria-pressed", "false");
  await heart.click();
  const panel = page.getByRole("dialog", { name: "Sign in to save this" });
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("such as SO-101");
  await expect(panel.getByRole("link", { name: "Sign in" })).toHaveAttribute(
    "href",
    "/login?next=%2Frobots%2Fso-101",
  );
  await expectNoAxeErrors(page);
  await panel.getByRole("button", { name: "Not now" }).click();
  await expect(panel).toBeHidden();
  await expect(heart).toHaveAttribute("aria-pressed", "false");

  // The list itself needs an account.
  await page.goto("/account/favourites");
  await expect(page).toHaveURL(/\/login\?next=\/account\/favourites$/);
});

test("signed in, hearts save robots, software and AI models, and the list shows them", async ({
  page,
  context,
}) => {
  const { person, tool, model } = mine();
  await signInAs(context, person);

  await page.goto("/robots/so-101");
  const robotHeart = await pageHeart(page);
  await tap(page, robotHeart);
  await expect(robotHeart).toHaveAttribute("aria-pressed", "true");

  await page.goto(`/software/${tool.slug}`);
  await tap(page, await pageHeart(page));

  // The heart on a catalogue row.
  await page.goto("/ai-models");
  const row = page.getByRole("button", { name: `Favourite: ${model.name}` });
  await expect(row).toHaveAttribute("data-favourite", "ready");
  await tap(page, row);
  await expect(row).toHaveAttribute("aria-pressed", "true");

  // Kept: the robot's page shows it after a new visit.
  await page.goto("/robots/so-101");
  await expect(await pageHeart(page)).toHaveAttribute("aria-pressed", "true");

  // The list, three tabs.
  await page.goto("/account/favourites");
  await expect(
    page.getByRole("heading", { level: 1, name: "Your favourites" }),
  ).toBeVisible();
  const tabs = page.getByRole("navigation", { name: "Favourites" });
  await expect(tabs.getByRole("link", { name: /^Robots 1/ })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(
    page.getByRole("heading", { level: 2, name: "SO-101" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Favourite: SO-101" }),
  ).toHaveAttribute("aria-pressed", "true");
  await expectNoAxeErrors(page);
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(page.viewportSize()!.width);

  await tabs.getByRole("link", { name: /^Software 1/ }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: tool.name }),
  ).toBeVisible();
  await tabs.getByRole("link", { name: /^AI models 1/ }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: model.name }),
  ).toBeVisible();

  // In "Download my data".
  const data = await (await page.request.get("/account/data")).json();
  expect(data.favourites).toEqual(
    expect.arrayContaining([
      { robot: "so-101", at: expect.any(String) },
      { software: tool.slug, at: expect.any(String) },
      { aiModel: model.slug, at: expect.any(String) },
    ]),
  );

  // Removed from the list: the card stays until the next visit.
  await page.goto("/account/favourites");
  const listHeart = page.getByRole("button", { name: "Favourite: SO-101" });
  await expect(listHeart).toHaveAttribute("data-favourite", "ready");
  await tap(page, listHeart);
  await expect(listHeart).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(
    page.getByText("Tap the heart on any robot to keep it here."),
  ).toBeVisible();
});

test("only the site's own pages, signed in, can change favourites", async ({
  page,
  context,
}) => {
  const change = { kind: "robot", slug: "so-101", on: true };
  // Signed out.
  expect(
    (await page.request.post("/api/favourites", { data: change })).status(),
  ).toBe(401);
  expect((await page.request.get("/api/favourites")).status()).toBe(401);

  const { person } = mine();
  await signInAs(context, person);
  // From another site, or not as JSON.
  expect(
    (
      await page.request.post("/api/favourites", {
        data: change,
        headers: { origin: "https://example.org" },
      })
    ).status(),
  ).toBe(403);
  expect(
    (
      await page.request.post("/api/favourites", {
        data: JSON.stringify(change),
        headers: { "content-type": "text/plain" },
      })
    ).status(),
  ).toBe(403);
  // A page that does not exist, or a draft.
  expect(
    (
      await page.request.post("/api/favourites", {
        data: { ...change, slug: "no-such-robot" },
      })
    ).status(),
  ).toBe(404);
  expect(
    (await (await page.request.get("/api/favourites")).json()).robots,
  ).not.toContain("no-such-robot");
});
