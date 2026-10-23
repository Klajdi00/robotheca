import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { pool, signInAs } from "./support/session";

// The build assistant during the owner's test (ASSISTANT_ENABLED="admins"
// in the test environment): admins see it on robot pages and on "What can I
// build?", nobody else does. Answers come from the fixture model
// (tests/fixtures/llm/assistant_answer.json); pieces without vectors are
// found by keyword search.

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

async function expectNoA11yViolations(page: Page) {
  await page.addScriptTag({ content: AXE });
  const violations = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import("axe-core") }).axe;
    const result = await axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa"] },
    });
    // The colours axe measured, for a contrast problem.
    return result.violations.map(
      (v) =>
        `${v.id}: ${v.nodes[0]?.target} ${JSON.stringify(v.nodes[0]?.any[0]?.data ?? "")}`,
    );
  });
  expect(violations).toEqual([]);
}

// Two pieces of the seed robot LeKiwi, added once and never removed (other
// workers and the phone project share them).
test.beforeAll(async () => {
  const { rows } = await pool.query<{ id: string; sourceRef: string }>(
    `SELECT id, "sourceRef" FROM "Robot" WHERE slug = 'lekiwi'`,
  );
  const robot = rows[0];
  const piece = (
    position: number,
    kind: string,
    heading: string,
    text: string,
    path: string | null,
  ) =>
    pool.query(
      `INSERT INTO "AssistantPiece" (id, "robotId", position, kind, heading, text, path, "commitSha", language, tokens, "textHash")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'en', 40, $1)
       ON CONFLICT DO NOTHING`,
      [
        `e2e-lekiwi-${position}`,
        robot.id,
        900 + position,
        kind,
        heading,
        text,
        path,
        robot.sourceRef,
      ],
    );
  await piece(
    1,
    "facts",
    "About LeKiwi",
    "LeKiwi: a mobile base with a Raspberry Pi 5.",
    null,
  );
  await piece(
    2,
    "guide",
    "Compute",
    "The Raspberry Pi 5 is powered by the 12V to 5V USB-C converter from the battery.",
    "README.md",
  );
});

test("an admin asks a question on a robot page", async ({ page, context }) => {
  await signInAs(context, "admin");
  await page.goto("/robots/lekiwi");
  const panel = page.getByRole("region", { name: "Ask about this robot" });
  await expect(panel).toBeVisible();
  await expect(
    panel.getByText("AI assistant. You are chatting with an AI, not a person."),
  ).toBeVisible();
  await expect(panel).toContainText(
    "Please don't include personal or sensitive information.",
  );

  await panel
    .getByLabel("Your question")
    .fill("How is the Raspberry Pi 5 powered?");
  await panel.getByRole("button", { name: "Ask" }).click();

  const answer = panel.locator("article[data-ai-generated='true']");
  await expect(answer).toBeVisible();
  await expect(answer.getByText("AI-generated answer")).toBeVisible();
  await expect(answer).toContainText("12V to 5V USB-C converter");
  // Robotheca's fixed battery warning, above the answer.
  await expect(answer.getByRole("note")).toContainText(
    "Lithium batteries can catch fire.",
  );
  await expect(
    answer.getByRole("link", { name: "README.md · Compute" }),
  ).toHaveAttribute("href", "/robots/lekiwi/files/README.md");
  await expect(answer).toContainText("Admins only: answered by fake.");
  // Asking is not a navigation: the question stays out of the address and
  // the page is not dimmed (a GET form did both, 2026-10-23).
  expect(page.url()).not.toContain("question");
  expect(await page.locator("html").getAttribute("data-navigating")).toBeNull();
  await expectNoA11yViolations(page);
});

test("people who are not admins do not see it yet", async ({
  page,
  context,
}) => {
  await page.goto("/robots/lekiwi");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Ask about this robot" }),
  ).toHaveCount(0);

  await signInAs(context, "bob");
  await page.goto("/robots/lekiwi");
  await expect(
    page.getByRole("heading", { name: "Ask about this robot" }),
  ).toHaveCount(0);
  const response = await page.request.post("/api/assistant", {
    data: { question: "How is the Raspberry Pi 5 powered?", robot: "lekiwi" },
  });
  expect(response.status()).toBe(404);
});

test('the assistant is on "What can I build?" for admins', async ({
  page,
  context,
}) => {
  await signInAs(context, "admin");
  await page.goto("/parts");
  await expect(
    page.getByRole("region", { name: "Ask the assistant" }),
  ).toBeVisible();
});

// Screenshots at phone width for the owner, before any deploy (the owner,
// 2026-10-23): the panel before a question, with an answer, and on /parts.
test.describe("at phone width", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  const SHOTS = "test-results/assistant";

  test("the panel fits a phone, before and after a question", async ({
    page,
    context,
  }, testInfo) => {
    const project = testInfo.project.name;
    await signInAs(context, "admin");
    await page.goto("/robots/lekiwi");
    const panel = page.getByRole("region", { name: "Ask about this robot" });
    await panel.scrollIntoViewIfNeeded();
    // No sideways scroll on the page.
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await panel.screenshot({ path: `${SHOTS}/${project}-robot-panel.png` });

    await panel
      .getByLabel("Your question")
      .fill("How is the Raspberry Pi 5 powered?");
    await panel.getByRole("button", { name: "Ask" }).click();
    await expect(
      panel.locator("article[data-ai-generated='true']"),
    ).toBeVisible();
    await panel.screenshot({ path: `${SHOTS}/${project}-robot-answer.png` });

    await page.goto("/parts");
    const parts = page.getByRole("region", { name: "Ask the assistant" });
    await parts.scrollIntoViewIfNeeded();
    await parts.screenshot({ path: `${SHOTS}/${project}-parts-panel.png` });
  });
});
