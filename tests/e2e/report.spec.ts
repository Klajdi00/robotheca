import { readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { pool, signInAs } from "./support/session";

// "Report" on every robot page (DSA Art. 16, public beta step 2): anyone
// reports, gets a confirmation of receipt, and the admins see the report.
// In test mode the server writes each email to .test-outbox/.

const OUTBOX = path.join(process.cwd(), ".test-outbox");
const SLOW = { timeout: 30_000 };
const MARK = "E2E report:";

async function emailsTo(address: string) {
  const files = await readdir(OUTBOX).catch(() => [] as string[]);
  const mine = files.filter((f) => f.startsWith(`${address}-`)).sort();
  return Promise.all(
    mine.map(
      async (f) =>
        JSON.parse(await readFile(path.join(OUTBOX, f), "utf8")) as {
          subject: string;
          text: string;
        },
    ),
  );
}

// Each Playwright worker removes only what its own tests created (another
// worker may still be using its reports and emails).
const explanations: string[] = [];
const addresses: string[] = [];

test.afterAll(async () => {
  await pool.query(`DELETE FROM "Report" WHERE explanation = ANY($1)`, [
    explanations,
  ]);
  const files = await readdir(OUTBOX).catch(() => [] as string[]);
  for (const f of files.filter((f) =>
    addresses.some((a) => f.startsWith(`${a}-`)),
  )) {
    await rm(path.join(OUTBOX, f), { force: true });
  }
});

test("anyone can report a robot, gets a receipt, and the admins see it", async ({
  page,
  browser,
}, info) => {
  const email = `e2e-report-${info.project.name}@example.com`;
  const explanation = `${MARK} ${info.project.name}: these photos are mine and were copied without permission.`;
  explanations.push(explanation);
  addresses.push(email);

  await page.goto("/robots/lekiwi");
  await page.getByRole("link", { name: "Report this robot" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Report this robot",
    SLOW,
  );

  // Nothing filled in: every missing element is named.
  await page.getByRole("button", { name: "Send the report" }).click();
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "Please check the fields marked below." }),
  ).toBeVisible(SLOW);
  await expect(page.getByText("Choose what is wrong.")).toBeVisible();
  await expect(
    page.getByText("Confirm that your report is accurate and complete."),
  ).toBeVisible();

  await page.getByRole("radio", { name: /Copyright or license/ }).check();
  await page.getByLabel(/A part, file or section/).fill("the photo");
  await page.getByLabel(/Why\? Explain/).fill(explanation);
  await page.getByLabel("Your name").fill("Ana");
  await page.getByLabel("Your email address").fill(email);
  await page.getByRole("checkbox", { name: /in good faith/ }).check();
  await page.getByRole("button", { name: "Send the report" }).click();

  await expect(
    page.getByRole("heading", { name: "Thank you: your report was sent" }),
  ).toBeVisible(SLOW);
  await expect(page.getByText(/We emailed you a confirmation/)).toBeVisible();
  await expect.poll(async () => (await emailsTo(email)).length).toBe(1);
  const [receipt] = await emailsTo(email);
  expect(receipt.subject).toBe("We received your report (Robotheca)");
  expect(receipt.text).toContain("/robots/lekiwi");

  // The admins' queue.
  const admin = await browser.newContext();
  await signInAs(admin, "admin");
  const queue = await admin.newPage();
  await queue.goto("/admin/reports");
  const card = queue.getByRole("listitem").filter({ hasText: explanation });
  await expect(card).toBeVisible(SLOW);
  await expect(card).toContainText("Waiting");
  await expect(card).toContainText(`Ana, ${email}`);
  await expect(card).toContainText("receipt sent");
  await admin.close();
});

test("child sexual abuse material can be reported without a name or email", async ({
  page,
}, info) => {
  await page.goto("/robots/lekiwi/report");
  await page
    .getByRole("radio", { name: "Child sexual abuse material" })
    .check();
  await expect(
    page.getByText("Your name (optional for this reason)"),
  ).toBeVisible();
  const explanation = `${MARK} ${info.project.name}: anonymous report for the test.`;
  explanations.push(explanation);
  await page.getByLabel(/Why\? Explain/).fill(explanation);
  await page.getByRole("checkbox", { name: /in good faith/ }).check();
  await page.getByRole("button", { name: "Send the report" }).click();
  await expect(
    page.getByRole("heading", { name: "Thank you: your report was sent" }),
  ).toBeVisible(SLOW);
  await expect(
    page.getByText(
      /We will email you our decision if you gave us your address/,
    ),
  ).toBeVisible();
});
