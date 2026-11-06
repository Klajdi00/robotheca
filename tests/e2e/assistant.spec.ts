import { readFileSync } from "node:fs";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { pool, signInAs } from "./support/session";

// The build assistant during the owner's test (ASSISTANT_ENABLED="admins"
// in the test environment): admins see the mascot button on every page,
// nobody else does. Answers stream from the fixture model
// (tests/fixtures/llm/assistant_chat*.txt); pieces without vectors are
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
  // Its catalogue piece, for "What can I build?" (2026-10-24).
  await pool.query(
    `INSERT INTO "AssistantPiece" (id, "robotId", position, kind, heading, text, path, "commitSha", language, tokens, "textHash", meta)
     VALUES ('e2e-lekiwi-catalogue', $1, 950, 'catalogue', 'LeKiwi', $2, NULL, $3, 'en', 60, 'e2e-lekiwi-catalogue', $4)
     ON CONFLICT DO NOTHING`,
    [
      robot.id,
      "LeKiwi: wheeled robot. A low-cost mobile manipulator.\nLevel: intermediate.\nCost: €537.65 (total of its parts list).\nBuildability: Ready to build (89/100).\nMain parts: Raspberry Pi 5; STS3215 Servo × 9.\nRobot page: /robots/lekiwi",
      robot.sourceRef,
      JSON.stringify({
        slug: "lekiwi",
        name: "LeKiwi",
        category: "rover",
        level: "intermediate",
        summary: "A low-cost mobile manipulator.",
        cost: { amount: 537.65, currency: "EUR", source: "parts" },
        label: "Ready to build",
        score: 89,
        parts: ["Raspberry Pi 5", "STS3215 Servo × 9"],
        filesOn: null,
      }),
    ],
  );
});

// The mascot button (the owner, 2026-10-24): on every page for admins, a
// chat panel loaded on the first click, about the robot on a robot page and
// "What can I build?" elsewhere.
const launcher = (page: Page) =>
  page.getByRole("button", { name: "Ask the Robotheca assistant" });

/** A finished AI answer (its copy button comes with the final response). */
const finalAnswer = (chat: Locator) =>
  chat
    .locator("[data-ai-generated='true']")
    .filter({ has: chat.page().getByRole("button", { name: /^Copy/ }) });

/** No bubble: as on a second page of the same visit. */
async function bubbleAlreadySeen(page: Page) {
  await page.addInitScript(() =>
    sessionStorage.setItem("robotheca-assistant-bubble", "1"),
  );
}

test("an admin asks about a robot from the mascot button", async ({
  page,
  context,
}) => {
  await signInAs(context, "admin");
  await bubbleAlreadySeen(page);
  await page.goto("/robots/lekiwi");
  await expect(launcher(page)).toBeVisible();
  const box = await launcher(page).boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(60);
  // One way to chat: no box on the page, and no chat until the click.
  await expect(page.getByLabel("Your question")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // The chat's code is fetched on the first click only (page speed).
  await page.waitForLoadState("networkidle");
  const scripts: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "script") scripts.push(r.url());
  });

  await launcher(page).click();
  const chat = page.getByRole("dialog", { name: "Ask about LeKiwi" });
  await expect(chat).toBeVisible();
  expect(scripts.length).toBeGreaterThan(0);
  await expect(
    chat.getByText("AI assistant. You are chatting with an AI, not a person."),
  ).toBeVisible();
  await expect(chat).toContainText(
    "Please don't include personal or sensitive information.",
  );

  await chat
    .getByLabel("Your question")
    .fill("How is the Raspberry Pi 5 powered?");
  await chat.getByRole("button", { name: "Ask", exact: true }).click();
  const answer = finalAnswer(chat);
  await expect(answer).toBeVisible();
  await expect(answer.getByText("AI-generated answer")).toBeVisible();
  await expect(answer).toContainText("12V to 5V USB-C converter");
  // General knowledge in its own box, never as the robot's documents.
  await expect(
    answer.getByRole("complementary", { name: "General tip" }),
  ).toContainText("general knowledge, not from this robot's files");
  // Robotheca's fixed battery warning, above the answer.
  await expect(answer.getByRole("note")).toContainText(
    "Lithium batteries can catch fire.",
  );
  await expect(
    answer.getByRole("link", { name: "README.md · Compute" }),
  ).toHaveAttribute("href", "/robots/lekiwi/files/README.md");
  await expect(answer).toContainText("Admins only: answered by fake.");

  // A follow-up button sends at once, with the earlier exchange, so
  // "what do the parts cost?" follows on (the owner, 2026-10-25).
  const followUp = page.waitForRequest("**/api/assistant");
  await chat.getByRole("button", { name: "What do the parts cost?" }).click();
  const sent = (await followUp).postDataJSON() as {
    question: string;
    history: Array<{ question: string; answer: string }>;
  };
  expect(sent.question).toBe("What do the parts cost?");
  expect(sent.history).toEqual([
    {
      question: "How is the Raspberry Pi 5 powered?",
      answer: expect.stringContaining("12V to 5V USB-C converter"),
    },
  ]);
  await expect(finalAnswer(chat)).toHaveCount(2);
  // Buttons under the newest answer only.
  await expect(
    chat.getByRole("button", { name: "What do the parts cost?" }),
  ).toHaveCount(1);
  // Asking is not a navigation: the question stays out of the address and
  // the page is not dimmed (a GET form did both, 2026-10-23).
  expect(page.url()).not.toContain("question");
  expect(await page.locator("html").getAttribute("data-navigating")).toBeNull();
  await expectNoA11yViolations(page);

  // Focus stays in the panel; Escape closes it and focus comes back.
  for (let i = 0; i < 8; i++) await page.keyboard.press("Tab");
  expect(
    await chat.evaluate((dialog) => dialog.contains(document.activeElement)),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(launcher(page)).toBeFocused();

  // "Ask the assistant" on the page (under the header on phones, in the
  // side column on desktop: item 21) opens the same panel.
  await page
    .getByRole("button", { name: "Ask the assistant", exact: true })
    .click();
  await expect(chat).toBeVisible();
  await chat.getByRole("button", { name: "Close the assistant" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(launcher(page)).toBeFocused();
});

test("people who are not admins do not see it yet", async ({
  page,
  context,
}) => {
  await page.goto("/robots/lekiwi");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(launcher(page)).toHaveCount(0);

  await signInAs(context, "bob");
  await page.goto("/robots/lekiwi");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(launcher(page)).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Ask the assistant" }),
  ).toHaveCount(0);
  const response = await page.request.post("/api/assistant", {
    data: { question: "How is the Raspberry Pi 5 powered?", robot: "lekiwi" },
  });
  expect(response.status()).toBe(404);
});

test('elsewhere it is the "What can I build?" assistant', async ({
  page,
  context,
}) => {
  await signInAs(context, "admin");
  await bubbleAlreadySeen(page);
  await page.goto("/parts");
  await launcher(page).click();
  const chat = page.getByRole("dialog", { name: "Ask the assistant" });
  await expect(chat).toBeVisible();
  await expect(chat.getByLabel("Your question")).toHaveAttribute(
    "placeholder",
    /budget/,
  );
  await page.keyboard.press("Escape");
  // The button never hides the footer: at the bottom of the page, no
  // footer link sits under it.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const button = (await launcher(page).boundingBox())!;
  for (const link of await page
    .getByRole("contentinfo")
    .getByRole("link")
    .all()) {
    const b = (await link.boundingBox())!;
    const apart =
      b.x + b.width <= button.x ||
      button.x + button.width <= b.x ||
      b.y + b.height <= button.y ||
      button.y + button.height <= b.y;
    expect(apart, (await link.textContent()) ?? "").toBe(true);
  }
});

test("the bubble shows once per visit, and never opens the chat", async ({
  page,
  context,
}) => {
  await signInAs(context, "admin");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/robots/lekiwi");
  const bubble = page.getByText("Ask me about this robot");
  await expect(bubble).toBeVisible({ timeout: 5_000 });
  await expect(page.getByRole("dialog")).toHaveCount(0);
  // Reduced motion: it appears without moving.
  expect(
    await bubble.evaluate((el) => getComputedStyle(el).animationName),
  ).toBe("none");
  await page.reload();
  await page.waitForTimeout(2_500);
  await expect(page.getByText("Ask me about this robot")).toHaveCount(0);
});

// The owner's test of 2026-10-24: "Hi" on "What can I build?" went to the
// model, which answered with its own field names. Now: a fixed welcome, a
// catalogue to recommend from, and Robotheca's own "I couldn't find…".
test.describe("small talk, the catalogue, and nothing found", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  const SHOTS = "test-results/assistant";

  async function ask(page: Page, name: string, question: string) {
    await launcher(page).click();
    const chat = page.getByRole("dialog", { name });
    await chat.getByLabel("Your question").fill(question);
    await chat.getByRole("button", { name: "Ask", exact: true }).click();
    return chat;
  }

  test("a greeting gets the welcome, and an example is asked at once", async ({
    page,
    context,
  }, testInfo) => {
    await signInAs(context, "admin");
    await bubbleAlreadySeen(page);
    await page.goto("/parts");
    const chat = await ask(page, "Ask the assistant", "Hi");
    await expect(chat).toContainText(
      "Hi! I'm Robotheca's build assistant. I help you choose a robot to build",
    );
    const example = chat.getByRole("button", {
      name: "Best robot under €200 for a beginner?",
    });
    await expect(example).toBeVisible();
    await expect(chat).not.toContainText("not_in_documents");
    if (testInfo.project.name === "desktop") {
      await chat.screenshot({ path: `${SHOTS}/phone-welcome.png` });
    }
    await example.click();
    // Nothing fits the test catalogue: one short question back, with
    // quick answers as buttons.
    await expect(chat).toContainText(
      "What's your budget, and do you have a 3D printer?",
    );
    await expect(
      chat.getByRole("button", { name: "Under €100" }),
    ).toBeVisible();
    await expect(chat.getByLabel("Your question")).toHaveValue("");
  });

  test('"What can I build?" recommends robots from the catalogue', async ({
    page,
    context,
  }, testInfo) => {
    await signInAs(context, "admin");
    await bubbleAlreadySeen(page);
    await page.goto("/parts");
    const chat = await ask(
      page,
      "Ask the assistant",
      "I have a Raspberry Pi 5, what can I build?",
    );
    const answer = finalAnswer(chat);
    await expect(answer).toContainText("On Robotheca, LeKiwi fits");
    await expect(answer.getByRole("link", { name: "LeKiwi" })).toHaveAttribute(
      "href",
      "/robots/lekiwi",
    );
    if (testInfo.project.name === "desktop") {
      await chat.screenshot({ path: `${SHOTS}/phone-catalogue.png` });
    }
  });

  test("nothing found: Robotheca's own text and the Issues page", async ({
    page,
    context,
  }, testInfo) => {
    await signInAs(context, "admin");
    await bubbleAlreadySeen(page);
    await page.goto("/robots/lekiwi");
    const chat = await ask(page, "Ask about LeKiwi", "Sourdough bread recipe?");
    await expect(chat).toContainText(
      "I couldn't find that in this robot's documents. You can ask the creator on their Issues page.",
    );
    await expect(
      chat.getByRole("link", { name: "Issues page" }),
    ).toHaveAttribute("href", /github\.com\/.+\/issues$/);
    if (testInfo.project.name === "desktop") {
      await chat.screenshot({ path: `${SHOTS}/phone-not-found.png` });
    }
  });
});

// Screenshots for the owner, before any deploy (the owner, 2026-10-24):
// closed, with the bubble, and open, at phone width and on a desktop.
for (const [name, viewport] of [
  ["phone", { width: 390, height: 844 }],
  ["desktop", { width: 1280, height: 800 }],
] as const) {
  test.describe(`screenshots, ${name}`, () => {
    test.use({ viewport });
    const SHOTS = "test-results/assistant";

    test(`closed, bubble and open (${name})`, async ({ page, context }) => {
      test.skip(
        test.info().project.name !== "desktop",
        "one set of screenshots",
      );
      await signInAs(context, "admin");
      await page.goto("/robots/lekiwi");
      await expect(page.getByText("Ask me about this robot")).toBeVisible({
        timeout: 5_000,
      });
      await page.screenshot({ path: `${SHOTS}/${name}-bubble.png` });
      await expect(page.getByText("Ask me about this robot")).toHaveCount(0, {
        timeout: 12_000,
      });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await page.screenshot({ path: `${SHOTS}/${name}-closed.png` });
      await launcher(page).click();
      const chat = page.getByRole("dialog", { name: "Ask about LeKiwi" });
      await chat
        .getByLabel("Your question")
        .fill("How is the Raspberry Pi 5 powered?");
      await chat.getByRole("button", { name: "Ask", exact: true }).click();
      await expect(finalAnswer(chat)).toBeVisible();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${SHOTS}/${name}-open.png` });
      // A follow-up, as a conversation (2026-10-25).
      await chat
        .getByRole("button", { name: "What do the parts cost?" })
        .click();
      await expect(finalAnswer(chat)).toHaveCount(2);
      // Only the chat scrolls: the panel's title and close button stay in
      // sight (on a phone the whole panel slid up, 2026-10-25), and the new
      // question sits at the top of the chat.
      await expect(
        chat.getByRole("button", { name: "Close the assistant" }),
      ).toBeInViewport();
      expect(await chat.evaluate((dialog) => dialog.scrollTop)).toBe(0);
      await expect(
        chat.getByText("You: What do the parts cost?", { exact: true }),
      ).toBeInViewport();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${SHOTS}/${name}-conversation.png` });
    });
  });
}
