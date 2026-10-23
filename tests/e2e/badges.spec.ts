import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

// README badges (docs/RELIABILITY_PLAN.md, step A3, 2026-10-23): two SVGs
// per robot, the score one saying the page's own label and score, never
// cached by GitHub's image proxy, and the snippet on the robot page.

const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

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

test("a robot's badges are SVGs, never cached, the score as on its page", async ({
  page,
  request,
}) => {
  const listed = await request.get("/robots/so-101/badge.svg");
  expect(listed.status()).toBe(200);
  expect(listed.headers()["content-type"]).toContain("image/svg+xml");
  expect(listed.headers()["cache-control"]).toContain("no-cache");
  expect(listed.headers()["x-content-type-options"]).toBe("nosniff");
  expect(await listed.text()).toContain(">Listed on</text>");

  const score = await (await request.get("/robots/so-101/score.svg")).text();
  const [, message] = score.match(/<title>Robotheca: (.+?)<\/title>/) ?? [];
  expect(message).toMatch(/^.+ \d+\/100$|^not scored yet$/);

  // The page says the same label and score.
  await page.goto("/robots/so-101");
  if (message !== "not scored yet") {
    const [, label, total] = message.match(/^(.+) (\d+)\/100$/) ?? [];
    const body = await page.locator("main").innerText();
    expect(body).toContain(label);
    expect(body).toContain(total);
  }

  const missing = await request.get("/robots/not-a-robot/score.svg");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain(">not listed</text>");
});

test("the robot page offers the README snippet", async ({ page }) => {
  await page.goto("/robots/so-101");
  const section = page.getByRole("region", {
    name: "Add a badge to your README",
  });
  await section.getByText("Add a badge to your README").click();
  const snippet = section.locator("pre");
  await expect(snippet).toContainText("/robots/so-101/badge.svg");
  await expect(snippet).toContainText("/robots/so-101/score.svg");
  await expect(snippet).toContainText("[![Listed on Robotheca](");
  await expect(
    section.getByRole("img", { name: "Robotheca buildability" }),
  ).toBeVisible();
  await expectNoA11yViolations(page);
});

test("a robot's share card is a 1200x630 PNG", async ({ request }) => {
  const page = await request.get("/robots/so-101");
  const html = await page.text();
  const [, url] = html.match(/property="og:image" content="([^"]+)"/) ?? [];
  expect(url).toMatch(/\/robots\/so-101\/opengraph-image/);
  const image = await request.get(new URL(url).pathname + new URL(url).search);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toBe("image/png");
  const bytes = await image.body();
  // PNG header, then the width and height of its first chunk.
  expect(bytes.subarray(0, 4).toString("hex")).toBe("89504e47");
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(630);
});
