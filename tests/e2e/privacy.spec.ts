import { expect, test, type TestInfo } from "@playwright/test";
import { type Person, pool, signInAs } from "./support/session";

// Phase 6: Google sign-in, the account page, "Download my data", "Delete my
// account" and the privacy page. Each test has its own people (desktop and
// phone run in parallel).

// The dev server compiles a page or action on first use.
const SLOW = { timeout: 30_000 };

const created: string[] = [];
const person = (info: TestInfo, name: string, extra: Partial<Person> = {}) => {
  const id = `e2e-${name.toLowerCase()}-${info.project.name}`;
  created.push(id);
  return { id, name, email: `${id}@example.com`, ...extra } as Person;
};

test.afterAll(async () => {
  await pool.query(`DELETE FROM "user" WHERE id = ANY($1)`, [created]);
});

test("the privacy page is linked from every page and explains download and delete", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Privacy" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Privacy",
    SLOW,
  );
  await expect(page.getByText("Download my data:")).toBeVisible();
  await expect(page.getByText("Delete my account:")).toBeVisible();
  await expect(
    // The wording since 2026-11-06 (the click counter's daily totals).
    page.getByText(/no ads, no tracking cookies and no\s+analytics service/),
  ).toBeVisible();
  // The build assistant's section (approved by the owner, 2026-10-23).
  await expect(
    page.getByRole("heading", { name: "When you ask the build assistant" }),
  ).toBeVisible();
  await expect(
    page.getByText(/A Robotheca administrator may read them/),
  ).toBeVisible();
  // "I'd build this" (track A, B13; the owner's yes, 2026-11-11).
  await expect(
    page.getByText(/shows how many people marked each robot, never\s+who/),
  ).toBeVisible();
  // "Suggest a correction" (track A, B12; the owner's yes, 2026-11-08).
  await expect(
    page.getByRole("heading", { name: "When you suggest a correction" }),
  ).toBeVisible();
  await expect(
    page.getByText(/A credit on a page stays until you delete your\s+account/),
  ).toBeVisible();
});

// The public beta's legal pages (2026-10-11): terms (DSA Art. 14) and the
// legal notice with the contact points (Art. 11 and 12), from every page.
test("the terms and the legal notice are linked from every page", async ({
  page,
}) => {
  await page.goto("/explore");
  const footer = page.getByRole("contentinfo");
  await expect(footer.getByRole("link", { name: "Contact" })).toHaveAttribute(
    "href",
    "mailto:contact@robotheca.org",
  );

  await footer.getByRole("link", { name: "Terms of use" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Terms of use",
    SLOW,
  );
  await expect(
    page.getByRole("heading", { name: "How content is checked, and removed" }),
  ).toBeVisible();

  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Legal notice" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Legal notice",
    SLOW,
  );
  await expect(
    page.getByRole("heading", { name: "Contact points" }),
  ).toBeVisible();
  await expect(page.getByText(/Hetzner Online GmbH/).first()).toBeVisible();
  await expect(page.locator('section[lang="fr"]')).toContainText(
    "Mentions légales",
  );
});

test("the sign-in page offers GitHub and Google, with no passwords", async ({
  page,
}) => {
  await page.goto("/login");
  await expect(
    page.getByRole("button", { name: "Continue with GitHub" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Continue with Google" }),
  ).toBeVisible();
  await expect(page.getByLabel(/password/i)).toHaveCount(0);
});

test("a Google-only account can suggest, and is asked to link GitHub to publish", async ({
  page,
  context,
}, info) => {
  const gina = person(info, "Gina", { googleId: "g-1" });
  await signInAs(context, gina);

  await page.goto("/account");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Your account",
  );
  const methods = page.getByRole("region", { name: "How you sign in" });
  await expect(methods).toContainText("Google: linked");
  await expect(methods).toContainText("GitHub: not linked");
  await expect(
    methods.getByRole("button", { name: "Link your GitHub account" }),
  ).toBeVisible();

  // The menu shows the name (no GitHub login to show).
  await expect(
    page.locator("summary").filter({ hasText: "Account menu for" }),
  ).toContainText("Gina");

  await page.goto("/import");
  await expect(
    page
      .getByRole("note")
      .filter({ hasText: "You are signed in without GitHub" }),
  ).toBeVisible();
  await expect(page.getByLabel("GitHub repository")).toBeVisible();
});

test("Download my data gives a JSON file without sign-in tokens", async ({
  page,
  context,
}, info) => {
  const dana = person(info, "Dana", { googleId: "g-2" });
  await signInAs(context, dana);
  await pool.query(
    `UPDATE "account" SET "accessToken" = 'secret-access-token' WHERE "userId" = $1`,
    [dana.id],
  );
  await page.goto("/account");
  const link = page.getByRole("link", { name: "Download my data" });
  const response = await page.request.get((await link.getAttribute("href"))!);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-disposition"]).toMatch(
    /^attachment; filename="robotheca-my-data-\d{4}-\d{2}-\d{2}\.json"$/,
  );
  const text = await response.text();
  expect(text).not.toContain("secret-access-token");
  const data = JSON.parse(text);
  expect(data.profile).toMatchObject({ id: dana.id, email: dana.email });
  expect(data.signInMethods).toEqual([
    expect.objectContaining({ provider: "google", accountId: "g-2" }),
  ]);
  expect(data.sessions.length).toBeGreaterThan(0);

  // Signed out: nothing.
  await context.clearCookies();
  expect((await page.request.get("/account/data")).status()).toBe(401);
});

test("Delete my account removes the person and keeps the robots they managed", async ({
  page,
  context,
}, info) => {
  const eve = person(info, "Eve", {
    login: "eve",
    githubId: `77${info.workerIndex}`,
  });
  await signInAs(context, eve);
  // A robot she manages (one per project: they run in parallel) and an
  // import of hers. Seed robots have no owner, as after the deletion.
  const slug = info.project.name === "phone" ? "parol6" : "koch-v1-1";
  await pool.query(`UPDATE "Robot" SET "ownerId" = $1 WHERE slug = $2`, [
    eve.id,
    slug,
  ]);
  await pool.query(
    `INSERT INTO "ImportJob" (id, "userId", "repoUrl", "repoOwner", "repoName", status, "aiFields", "createdAt", "updatedAt")
     VALUES ($1, $2, 'https://github.com/eve/arm', 'eve', 'arm', 'FAILED', '{}', now(), now())`,
    [`${eve.id}-job`, eve.id],
  );

  await page.goto("/account");
  const form = page.getByRole("region", { name: "Delete your account" });
  await form.getByLabel(/Delete my account: my profile/).check();
  await form.getByRole("button", { name: "Delete my account" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Your account was deleted",
    { timeout: 30_000 },
  );

  const count = async (sql: string) =>
    Number((await pool.query(sql, [eve.id])).rows[0].n);
  expect(await count(`SELECT count(*) AS n FROM "user" WHERE id = $1`)).toBe(0);
  expect(
    await count(`SELECT count(*) AS n FROM "session" WHERE "userId" = $1`),
  ).toBe(0);
  expect(
    await count(`SELECT count(*) AS n FROM "account" WHERE "userId" = $1`),
  ).toBe(0);
  expect(
    await count(`SELECT count(*) AS n FROM "ImportJob" WHERE "userId" = $1`),
  ).toBe(0);
  const robot = await pool.query(
    `SELECT "ownerId", status FROM "Robot" WHERE slug = $1`,
    [slug],
  );
  expect(robot.rows[0]).toEqual({ ownerId: null, status: "PUBLISHED" });

  // Signed out: the account page asks to sign in.
  await page.goto("/account");
  await expect(page).toHaveURL(
    /\/login\?next=%2Faccount|\/login\?next=\/account/,
  );
});

test("deleting an account needs a recent sign-in", async ({
  page,
  context,
}, info) => {
  const finn = person(info, "Finn", { googleId: "g-3" });
  await signInAs(context, finn);
  // The session was created two days ago (before any page reads it).
  await pool.query(
    `UPDATE "session" SET "createdAt" = now() - interval '2 days' WHERE "userId" = $1`,
    [finn.id],
  );
  await page.goto("/account");
  const form = page.getByRole("region", { name: "Delete your account" });
  await form.getByLabel(/Delete my account: my profile/).check();
  await form.getByRole("button", { name: "Delete my account" }).click();
  await expect(form.getByRole("alert")).toContainText(
    "needs a recent sign-in",
    SLOW,
  );
  await expect(
    form.getByRole("button", { name: "Sign in again" }),
  ).toBeVisible();
  expect(
    (await pool.query(`SELECT id FROM "user" WHERE id = $1`, [finn.id]))
      .rowCount,
  ).toBe(1);
});
