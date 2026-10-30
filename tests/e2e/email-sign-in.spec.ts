import { readdir, readFile, rm } from "node:fs/promises";
import path from "node:path";
import { expect, type Page, test } from "@playwright/test";
import { pool, signInAs } from "./support/session";

// Email sign-in links (Phase 6). In test mode the server writes each email
// to .test-outbox/ instead of sending it (src/lib/mail).

const OUTBOX = path.join(process.cwd(), ".test-outbox");
const used: string[] = [];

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

/** A clean start: no email and no pending link for this address. */
async function fresh(address: string) {
  used.push(address);
  await pool.query(`DELETE FROM "verification" WHERE value LIKE $1`, [
    `%"email":"${address}"%`,
  ]);
  const files = await readdir(OUTBOX).catch(() => [] as string[]);
  for (const f of files.filter((f) => f.startsWith(`${address}-`))) {
    await rm(path.join(OUTBOX, f), { force: true });
  }
}

async function askForLink(page: Page, address: string) {
  await page.goto("/login?next=/explore");
  await page.getByLabel("Email address").fill(address);
  // People take more than 2 seconds (src/lib/mail/sign-in-form.ts).
  await page.waitForTimeout(2_100);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Check your email",
    { timeout: 30_000 },
  );
  await expect(page.getByRole("status")).toContainText(
    "If this address can sign in, we sent it a link.",
  );
}

const linkIn = (text: string) =>
  text.match(/https?:\/\/\S+\/magic-link\/verify\?\S+/)?.[0];

// Each Playwright worker removes only the people of its own tests (a wider
// delete removed Gina while another worker's test still used her).
test.afterAll(async () => {
  await pool.query(`DELETE FROM "user" WHERE email = ANY($1)`, [used]);
  for (const address of used) {
    const files = await readdir(OUTBOX).catch(() => [] as string[]);
    for (const f of files.filter((f) => f.startsWith(`${address}-`))) {
      await rm(path.join(OUTBOX, f), { force: true });
    }
  }
});

test("a link sent by email signs in once, within 10 minutes", async ({
  page,
}, info) => {
  const address = `e2e-mail-${info.project.name}@example.com`;
  await fresh(address);
  await askForLink(page, address);

  await expect.poll(async () => (await emailsTo(address)).length).toBe(1);
  const [email] = await emailsTo(address);
  expect(email.subject).toBe("Your Robotheca sign-in link");
  expect(email.text).toContain("within the next\n10 minutes");
  const link = linkIn(email.text)!;
  expect(link).toBeTruthy();

  await page.goto(link);
  await expect(page).toHaveURL(/\/explore$/, { timeout: 30_000 });
  await expect(
    page.locator("summary").filter({ hasText: "Account menu for" }),
  ).toContainText(`e2e-mail-${info.project.name}`);

  // The account page lists the email sign-in.
  await page.goto("/account");
  await expect(
    page.getByRole("region", { name: "How you sign in" }),
  ).toContainText(`Email link: sign-in links go to ${address}`);

  // A second use of the same link is refused.
  await page.context().clearCookies();
  await page.goto(link);
  await expect(
    page.getByRole("alert").filter({
      hasText: "This sign-in link has expired or was already used.",
    }),
  ).toBeVisible({ timeout: 30_000 });
});

test("at most three links per address at a time; the page says the same", async ({
  page,
}, info) => {
  const address = `e2e-limit-${info.project.name}@example.com`;
  await fresh(address);
  for (let i = 0; i < 4; i++) await askForLink(page, address);
  await expect.poll(async () => (await emailsTo(address)).length).toBe(3);
});

// Someone already signed in clicks a link sent to another address: the link
// opens that address's own account (here a new one), never theirs.
test("a link opens only the account of its own address, even when someone is signed in", async ({
  browser,
}, info) => {
  const ginaEmail = `e2e-linkowner-${info.project.name}@example.com`;
  const other = `e2e-linkother-${info.project.name}@example.com`;
  await fresh(ginaEmail);
  await fresh(other);
  const gina = await browser.newContext();
  await signInAs(gina, {
    id: `e2e-linkowner-${info.project.name}`,
    name: "Gina",
    email: ginaEmail,
    googleId: `g-link-${info.project.name}`,
  });

  // The link is asked for elsewhere (signed out), then opened in Gina's browser.
  const elsewhere = await browser.newPage();
  await askForLink(elsewhere, other);
  await expect.poll(async () => (await emailsTo(other)).length).toBe(1);
  const link = linkIn((await emailsTo(other))[0].text)!;
  await elsewhere.close();

  const page = await gina.newPage();
  await page.goto(link);
  await expect(page).toHaveURL(/\/explore$/, { timeout: 30_000 });
  await page.goto("/account");
  await expect(page.getByText(`· ${other}`)).toBeVisible();
  const owner = await pool.query(`SELECT email FROM "user" WHERE id = $1`, [
    `e2e-linkowner-${info.project.name}`,
  ]);
  expect(owner.rows[0].email).toBe(ginaEmail);

  // A used link, opened while signed in, is refused visibly.
  await page.goto(link);
  await expect(
    page.getByRole("alert").filter({
      hasText: "This sign-in link has expired or was already used.",
    }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(
    page.getByText(`You are still signed in as ${other}.`),
  ).toBeVisible();
  await gina.close();
});

// The checks against bots (src/lib/mail/sign-in-form.ts, the owner's yes
// of 2026-10-30): numbers only, per UTC day.
async function todaysCount(column: "formsStopped" | "throwaway") {
  const { rows } = await pool.query(
    `SELECT "${column}" AS n FROM "SignInDay"
      WHERE day = (now() AT TIME ZONE 'utc')::date`,
  );
  return Number(rows[0]?.n ?? 0);
}

/** The usual answer, whatever happened. */
async function checkEmailPage(page: Page) {
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Check your email",
    { timeout: 30_000 },
  );
}

test("a bot's form gets the usual answer and no email", async ({
  page,
}, info) => {
  const button = page.getByRole("button", { name: "Email me a sign-in link" });
  const stoppedBefore = await todaysCount("formsStopped");

  // The trap field, filled the way simple bots fill every field.
  const trapped = `e2e-trap-${info.project.name}@example.com`;
  await fresh(trapped);
  await page.goto("/login");
  await page.getByLabel("Email address").fill(trapped);
  await page
    .locator('input[name="website"]')
    .evaluate((el: HTMLInputElement) => (el.value = "https://spam.example"));
  await page.waitForTimeout(2_100);
  await button.click();
  await checkEmailPage(page);
  // The action sends before it answers: no email now means none at all.
  expect(await emailsTo(trapped)).toHaveLength(0);

  // Sent within 2 seconds of the page: a fresh stamp put in just before.
  const fast = `e2e-fast-${info.project.name}@example.com`;
  await fresh(fast);
  await page.goto("/login");
  const html = await (await page.request.get("/login")).text();
  const stamp = /name="shown" value="([^"]+)"/.exec(html)?.[1];
  expect(stamp).toBeTruthy();
  await page
    .locator('input[name="shown"]')
    .evaluate((el: HTMLInputElement, v) => (el.value = v), stamp!);
  await page.getByLabel("Email address").fill(fast);
  await button.click();
  await checkEmailPage(page);
  expect(await emailsTo(fast)).toHaveLength(0);

  // Without this site's signature.
  const unsigned = `e2e-unsigned-${info.project.name}@example.com`;
  await fresh(unsigned);
  await page.goto("/login");
  await page
    .locator('input[name="shown"]')
    .evaluate(
      (el: HTMLInputElement) => (el.value = `${Date.now() - 10_000}.x`),
    );
  await page.getByLabel("Email address").fill(unsigned);
  await page.waitForTimeout(2_100);
  await button.click();
  await checkEmailPage(page);
  expect(await emailsTo(unsigned)).toHaveLength(0);

  expect(await todaysCount("formsStopped")).toBeGreaterThanOrEqual(
    stoppedBefore + 3,
  );
});

test("a throwaway address is told plainly, and gets nothing", async ({
  page,
}, info) => {
  const address = `e2e-throwaway-${info.project.name}@mailinator.com`;
  await fresh(address);
  const before = await todaysCount("throwaway");
  await page.goto("/login?next=/explore");
  await page.getByLabel("Email address").fill(address);
  await page.waitForTimeout(2_100);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(
    page.getByRole("alert").filter({
      hasText:
        "Please use an email address you keep: throwaway addresses can't receive sign-in links here.",
    }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page).toHaveURL(/error=throwaway_email&next=%2Fexplore/);
  expect(await emailsTo(address)).toHaveLength(0);
  expect(await todaysCount("throwaway")).toBeGreaterThanOrEqual(before + 1);
});

test("links are asked for through the form only", async ({ page }, info) => {
  const address = `e2e-direct-${info.project.name}@example.com`;
  await fresh(address);
  const response = await page.request.post("/api/auth/sign-in/magic-link", {
    data: { email: address },
  });
  expect(response.status()).toBe(404);
  expect(await emailsTo(address)).toHaveLength(0);
});
