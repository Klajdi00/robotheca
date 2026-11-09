import { expect, test } from "@playwright/test";
import { mainNav, socialLinks } from "../../src/lib/site";

test("home page shows the layout shell", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("link", { name: "Robotheca" }).first(),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Build your own robot. The plans are free.",
  );
  await expect(page.getByRole("contentinfo")).toBeVisible();
});

// Robotheca's accounts (the owner, 2026-10-24): icons in every footer that
// open in a new tab, "sameAs" on the home page, and nothing loaded from
// those platforms.
test("the footer links to Robotheca's accounts, links only", async ({
  page,
}, testInfo) => {
  await page.goto("/explore");
  const list = page
    .getByRole("contentinfo")
    .getByRole("list", { name: "Robotheca elsewhere" });
  await expect(list.getByRole("link")).toHaveCount(socialLinks.length);
  for (const { name, href } of socialLinks) {
    const link = list.getByRole("link", {
      name: `Robotheca on ${name} (opens in a new tab)`,
    });
    await expect(link).toHaveAttribute("href", href);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener me");
    const box = await link.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  // No script or frame from anywhere but Robotheca.
  const foreign = await page.evaluate(() => [
    ...[...document.querySelectorAll<HTMLScriptElement>("script[src]")]
      .map((s) => new URL(s.src, location.href))
      .filter((u) => u.origin !== location.origin)
      .map((u) => u.href),
    ...[...document.querySelectorAll("iframe")].map((f) => f.outerHTML),
  ]);
  expect(foreign).toEqual([]);
  await list.scrollIntoViewIfNeeded();
  await page.getByRole("contentinfo").screenshot({
    path: `test-results/social/${testInfo.project.name}-footer.png`,
  });

  await page.goto("/");
  const data = JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ??
      "{}",
  );
  // Organization and WebSite, the site's name for search results
  // (2026-11-06).
  const [org, site] = data["@graph"];
  expect(org["@type"]).toBe("Organization");
  expect(org.name).toBe("Robotheca");
  expect(org.sameAs).toEqual(socialLinks.map((l) => l.href));
  expect(site["@type"]).toBe("WebSite");
  expect(site.name).toBe("Robotheca");
  expect(site.url).toBe(org.url);
  await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
    "content",
    "Robotheca",
  );
});

// Public beta steps 5 and 7 (2026-10-14): the Beta label, a feedback link,
// and the security contact (RFC 9116).
test("the beta says so, takes feedback, and has a security contact", async ({
  page,
  request,
}) => {
  await page.goto("/explore");
  await expect(
    page.getByRole("banner").getByText("Beta", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("contentinfo").getByRole("link", { name: "Send feedback" }),
  ).toHaveAttribute(
    "href",
    "mailto:contact@robotheca.org?subject=Robotheca%20beta%20feedback",
  );
  const res = await request.get("/.well-known/security.txt");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toMatch(/^text\/plain/i);
  expect(await res.text()).toContain("Contact: mailto:contact@robotheca.org");
});

test("the menu lists only pages that exist", async ({ page }, testInfo) => {
  await page.goto("/");
  if (testInfo.project.name === "phone") {
    // Below 1100px the links are in the Menu (the redesign's header).
    await page.getByRole("button", { name: "Menu" }).click();
    const links = page.getByRole("navigation", { name: "Menu" });
    for (const item of mainNav) {
      await expect(
        links.getByRole("link", { name: item.label, exact: true }),
      ).toHaveAttribute("href", item.href);
    }
    return;
  }
  const links = page
    .getByRole("navigation", { name: "Main" })
    .getByRole("link");
  await expect(links).toHaveCount(mainNav.length);
});

// Light by default, dark when the visitor chooses it (the redesign, the
// owner, 2026-10-28): set before the page paints, kept in this browser.
test("the theme button switches to dark and the choice stays", async ({
  page,
}, testInfo) => {
  await page.goto("/explore");
  const root = page.locator("html");
  await expect(root).not.toHaveAttribute("data-theme", "dark");
  // The page's colour is on <html> (globals.css).
  const light = await page.evaluate(
    () => getComputedStyle(document.documentElement).backgroundColor,
  );
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(
    page.getByRole("button", { name: "Switch to light theme" }),
  ).toBeVisible();
  const dark = await page.evaluate(
    () => getComputedStyle(document.documentElement).backgroundColor,
  );
  expect(dark).not.toBe(light);
  // A new page opens dark, from the first paint.
  await page.goto("/terms");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.screenshot({
    path: `test-results/theme/${testInfo.project.name}-terms-dark.png`,
  });
  // A missing robot's 404 is built in the browser (Next's error shell),
  // without the head script: it turns dark too (2026-10-29).
  await page.goto("/robots/not-a-robot");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await page.goto("/terms");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(root).not.toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(root).not.toHaveAttribute("data-theme", "dark");
});

// A first visit follows the device's setting; the button's choice wins
// from then on (the owner, 2026-11-06).
test("a first visit follows the device's dark mode, and the choice wins", async ({
  browser,
}) => {
  const context = await browser.newContext({ colorScheme: "dark" });
  const page = await context.newPage();
  await page.goto("/");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-theme", "dark");
  const background = () =>
    page.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    );
  expect(await background()).not.toBe("rgb(250, 249, 245)");
  // The visitor chooses light: it stays light on this dark device.
  await page
    .getByRole("button", { name: "Switch to light theme" })
    .first()
    .click();
  await expect(root).not.toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(root).not.toHaveAttribute("data-theme", "dark");
  // Paper #FAF9F5, the light theme's page colour.
  expect(await background()).toBe("rgb(250, 249, 245)");
  // A missing page (built in the browser) follows the same rule.
  await page.goto("/this-page-does-not-exist");
  await expect(root).not.toHaveAttribute("data-theme", "dark");
  await context.close();

  // A device in light mode gets the light theme first.
  const light = await browser.newContext({ colorScheme: "light" });
  const lightPage = await light.newPage();
  await lightPage.goto("/");
  await expect(lightPage.locator("html")).not.toHaveAttribute(
    "data-theme",
    "dark",
  );
  await light.close();
});

for (const start of [
  "/",
  "/explore",
  "/explore/robot-arms",
  "/collections",
  "/robots/lekiwi",
  "/import",
  "/login",
  "/privacy",
  "/bot",
  "/this-page-does-not-exist",
]) {
  test(`no link on ${start} leads to a 404`, async ({ page, request }) => {
    // Requests every linked page in turn: slower than other tests.
    test.setTimeout(120_000);
    await page.goto(start);
    const hrefs = await page.evaluate(() => [
      ...new Set(
        [...document.querySelectorAll<HTMLAnchorElement>("a[href]")]
          .filter((a) => a.origin === location.origin)
          .filter((a) => !a.getAttribute("href")?.startsWith("#"))
          .map((a) => a.pathname),
      ),
    ]);
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
      const response = await request.get(href);
      expect(response.status(), href).toBeLessThan(400);
    }
  });
}

for (const path of [
  "/",
  "/explore",
  "/explore/robot-arms",
  "/explore?view=list",
  "/robots/rebot-devarm-b601-dm",
  "/import",
  "/login",
  "/privacy",
  "/bot",
]) {
  test(`no horizontal scroll on ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

for (const path of [
  "/",
  "/explore",
  "/explore/robot-arms",
  "/explore?view=list",
  "/robots/lekiwi",
]) {
  test(`links and buttons on ${path} are at least 44px tall`, async ({
    page,
  }) => {
    await page.goto(path);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("a, button")]
        .filter((el) => el.offsetParent !== null)
        // Exempt: links inside a sentence (WCAG 2.5.8 inline exception) and
        // card links stretched over the whole card.
        .filter((el) => !el.closest("p") && !el.hasAttribute("data-stretched"))
        .filter((el) => {
          const { width, height } = el.getBoundingClientRect();
          // width <= 1: visually hidden until focused (skip link)
          return width > 1 && height < 44;
        })
        .map((el) => el.textContent?.trim() || el.getAttribute("aria-label")),
    );
    expect(small).toEqual([]);
  });
}

test("keyboard focus is visible", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();

  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const style = getComputedStyle(el);
    return { width: style.outlineWidth, style: style.outlineStyle };
  });
  expect(outline).toEqual({ width: "2px", style: "solid" });
});

test("unknown pages get the styled 404", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  await expect(page).toHaveTitle("Page not found · Robotheca");
  // The search starts with the address's words, and searches the site.
  const box = page.getByRole("searchbox", {
    name: "Search robots, software and AI models",
  });
  await expect(box).toHaveValue("this page does not exist");
  await box.fill("arm");
  await box.press("Enter");
  await expect(page).toHaveURL(/\/search\?q=arm$/);
});

test("a robot that is not on Robotheca gets the 404 with its words", async ({
  page,
}) => {
  const response = await page.goto("/robots/no-such-robot-arm");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("searchbox", {
      name: "Search robots, software and AI models",
    }),
  ).toHaveValue("no such robot arm");
  await expect(
    page.getByRole("navigation", { name: "Main pages" }).getByRole("link"),
  ).toHaveCount(5);
});

// A click answers at once (2026-10-11): a bar runs along the top while the
// next page renders, and stops when it shows.
test("a click answers at once, until the next page shows", async ({ page }) => {
  await page.goto("/explore");
  // The page's code is running (a click before that is a full page load).
  await page.locator("html[data-navigation-ready]").waitFor({
    state: "attached",
    timeout: 30_000,
  });
  // Hold the next page back, so the bar can be seen.
  await page.route("**/robots/lekiwi**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await route.continue();
  });
  await page.getByRole("link", { name: "LeKiwi" }).first().click();
  await expect(page.locator(".navigation-progress")).toBeAttached();
  await expect(page).toHaveURL(/\/robots\/lekiwi$/, { timeout: 30_000 });
  await expect(page.locator(".navigation-progress")).toHaveCount(0);
});
