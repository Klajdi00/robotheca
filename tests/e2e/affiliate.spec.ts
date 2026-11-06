import { expect, test } from "@playwright/test";
import { refreshPages } from "./support/refresh";
import { pool, signInAs } from "./support/session";

// Robotheca as a professional site (the owner, 2026-11-06): a shop's code
// goes only on that shop's links that carry none; a creator's own code is
// kept and said so; the commission line shows beside a list with our code;
// outbound clicks are counted per site, with nothing about the visitor.
// Koch v1.1's parts list stands in: the links it shows are its EU shops'
// (mybotshop.de, amazon.fr), as the table shows a line's EU shop first.

const SLOW = { timeout: 30_000 };
const KOCH = "koch-v1-1";
const LINE = 8;
const CREATOR_CODE = "tag=creator-20";
let original = "";

test.describe.configure({ mode: "serial" });

test.beforeAll(async ({}, testInfo) => {
  const shop = `E2E MYBOTSHOP ${testInfo.project.name}`;
  await pool.query(
    `INSERT INTO "AffiliateCode" (id, shop, hosts, kind, param, value, "updatedAt")
     VALUES ($1, $2, ARRAY['mybotshop.de'], 'param', 'ref', 'robotheca-e2e', now())
     ON CONFLICT (shop) DO UPDATE SET value = 'robotheca-e2e'`,
    [`e2e-${testInfo.project.name}`, shop],
  );
  const { rows } = await pool.query(
    `SELECT b."euSupplierUrl" AS url FROM "BomItem" b JOIN "Robot" r ON r.id = b."robotId"
     WHERE r.slug = $1 AND b.position = $2`,
    [KOCH, LINE],
  );
  original = rows[0].url;
  await pool.query(
    `UPDATE "BomItem" b SET "euSupplierUrl" = $3 FROM "Robot" r
     WHERE r.id = b."robotId" AND r.slug = $1 AND b.position = $2`,
    [
      KOCH,
      LINE,
      `${original}${original.includes("?") ? "&" : "?"}${CREATOR_CODE}`,
    ],
  );
  await refreshPages();
});

test.afterAll(async ({}, testInfo) => {
  await pool.query(`DELETE FROM "AffiliateCode" WHERE id = $1`, [
    `e2e-${testInfo.project.name}`,
  ]);
  await pool.query(
    `UPDATE "BomItem" b SET "euSupplierUrl" = $3 FROM "Robot" r
     WHERE r.id = b."robotId" AND r.slug = $1 AND b.position = $2`,
    [KOCH, LINE, original],
  );
  await refreshPages();
});

test("our code goes only on links that carry none, and the page says so", async ({
  page,
}) => {
  test.setTimeout(90_000);
  await expect
    .poll(async () => {
      await refreshPages();
      await page.goto(`/robots/${KOCH}`);
      return page
        .getByText(
          "Some links earn Robotheca a small commission, at no extra cost to you.",
        )
        .count();
    }, SLOW)
    .toBeGreaterThan(0);
  await expect(
    page.getByText(
      "Some links in this list are the creator's own affiliate links.",
    ),
  ).toBeVisible();
  const hrefs = await page
    .locator("#bom a[href^='http']")
    .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  // MyBotShop's links get our code; the creator's coded link is left as written.
  expect(
    hrefs.some(
      (h) => h.includes("mybotshop.de") && h.includes("ref=robotheca-e2e"),
    ),
  ).toBe(true);
  const coded = hrefs.find((h) => h.includes(CREATOR_CODE));
  expect(coded).toBeTruthy();
  expect(coded).not.toContain("robotheca-e2e");
  // Short links are never changed.
  expect(
    hrefs
      .filter((h) => h.startsWith("https://a.co/"))
      .every((h) => !h.includes("robotheca")),
  ).toBe(true);
  await expect(
    page.getByRole("link", { name: "How Robotheca earns" }).first(),
  ).toHaveAttribute("href", "/how-robotheca-earns");
});

test("How Robotheca earns lists the shops whose code is on", async ({
  page,
}, testInfo) => {
  await expect
    .poll(async () => {
      await page.goto("/how-robotheca-earns");
      return page.getByText(`E2E MYBOTSHOP ${testInfo.project.name}`).count();
    }, SLOW)
    .toBeGreaterThan(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "How Robotheca earns",
  );
});

test("a click to a shop is counted, with the site's name only", async ({
  page,
  context,
}) => {
  test.setTimeout(90_000);
  await context.route(/mybotshop\.de/, (route) => route.abort());
  const before = await pool.query(
    `SELECT COALESCE(SUM(count), 0)::int AS n FROM "OutboundClickDay" WHERE host = 'mybotshop.de'`,
  );
  await page.goto(`/robots/${KOCH}`);
  // The counter listens once the page's script has run.
  await expect(page.locator("html")).toHaveAttribute(
    "data-outbound-clicks",
    "on",
    SLOW,
  );
  const shopLink = page
    // The table on desktop, the cards on phones: the one in view.
    .locator("#bom a[href*='mybotshop.de']:visible")
    .first();
  const popup = context.waitForEvent("page");
  await shopLink.click();
  await (await popup).close();
  await expect
    .poll(async () => {
      const { rows } = await pool.query(
        `SELECT COALESCE(SUM(count), 0)::int AS n, MIN(kind) AS kind FROM "OutboundClickDay" WHERE host = 'mybotshop.de'`,
      );
      return rows[0].n > before.rows[0].n ? rows[0].kind : null;
    }, SLOW)
    .toBe("shop");
  // A made-up site is never counted.
  await page.request.post("/api/out", {
    data: JSON.stringify({ href: "https://made-up-site.example/x" }),
  });
  const { rows } = await pool.query(
    `SELECT count(*)::int AS n FROM "OutboundClickDay" WHERE host = 'made-up-site.example'`,
  );
  expect(rows[0].n).toBe(0);
});

test("the legal notice names the publisher and the host", async ({ page }) => {
  await page.goto("/legal");
  await expect(
    page.getByText("SIREN 951 662 006", { exact: false }).first(),
  ).toBeVisible();
  await expect(
    page.getByText(/Directeur de la publication : Klajdi Haka/),
  ).toBeVisible();
  await expect(
    page.getByText(
      /Hetzner Online GmbH, Industriestr\. 25, 91710 Gunzenhausen, Germany/,
    ),
  ).toBeVisible();
});

test("the admin pages list the codes, the links that carry ours and the clicks", async ({
  page,
  context,
}, testInfo) => {
  test.setTimeout(90_000);
  await signInAs(context, "admin");
  await page.goto("/admin/affiliates");
  await expect(
    page.getByRole("heading", { level: 1, name: "Affiliate codes" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: /Links that carry Robotheca's code \([1-9]/,
    }),
  ).toBeVisible();
  await expect(page.getByText(/ref=robotheca-e2e/).first()).toBeVisible();
  await page.goto("/admin/clicks");
  await expect(
    page.getByRole("heading", { level: 1, name: "Outbound clicks" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Shops \(/ })).toBeVisible();

  // Screenshots for the owner (the owner, 2026-11-06: the pages at 390 px
  // and desktop before the deploy).
  const shots = `test-results/affiliate/${testInfo.project.name}`;
  for (const [name, path] of [
    ["admin-affiliates", "/admin/affiliates"],
    ["admin-clicks", "/admin/clicks"],
    ["legal", "/legal"],
    ["how-robotheca-earns", "/how-robotheca-earns"],
  ] as const) {
    await page.goto(path);
    await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });
  }
  await page.goto(`/robots/${KOCH}#bom`);
  await page.locator("#bom").screenshot({ path: `${shots}/robot-bom.png` });
});
