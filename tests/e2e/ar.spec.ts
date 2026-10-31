import { expect, test } from "@playwright/test";

// "View in your room" (Phase 8). Real AR needs a phone; here Chromium
// pretends to be Safari on an iPhone (rel="ar" links supported), so the
// Quick Look path runs for real: the preview becomes a USDZ in the browser,
// at real size.

test.describe("View in your room", () => {
  test.setTimeout(90_000);

  test("not offered where the browser can't do AR", async ({ page }) => {
    await page.goto("/robots/so-101");
    await expect(
      page.getByRole("button", { name: /^View the robot in 3D/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "View in your room" }),
    ).toHaveCount(0);
  });

  test("an iPhone gets SO-101 as a USDZ at real size", async ({ page }) => {
    await page.addInitScript(() => {
      const supports = DOMTokenList.prototype.supports;
      DOMTokenList.prototype.supports = function (token: string) {
        return token === "ar" || supports.call(this, token);
      };
      // Record the Quick Look link instead of following it.
      const w = window as unknown as { arLink?: { rel: string; href: string } };
      HTMLAnchorElement.prototype.click = function () {
        w.arLink = { rel: this.rel, href: this.href };
      };
    });
    await page.goto("/robots/so-101");
    await page.getByRole("button", { name: "View in your room" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Real size" }),
    ).toContainText(/Real size: \d+ × \d+ × \d+ cm/, { timeout: 60_000 });
    // The size shows once the preview is read; the USDZ is made after.
    await page.waitForFunction(() => "arLink" in window, null, {
      timeout: 60_000,
    });

    const usdz = await page.evaluate(async () => {
      const link = (
        window as unknown as { arLink: { rel: string; href: string } }
      ).arLink;
      const bytes = new Uint8Array(
        await (await fetch(link.href.split("#")[0])).arrayBuffer(),
      );
      const text = new TextDecoder().decode(bytes);
      return {
        rel: link.rel,
        noScaling: link.href.endsWith("#allowsContentScaling=0"),
        zip: String.fromCharCode(bytes[0], bytes[1]),
        metres: text.includes("metersPerUnit = 1"),
        yUp: text.includes('upAxis = "Y"'),
      };
    });
    expect(usdz).toEqual({
      rel: "ar",
      noScaling: true,
      zip: "PK",
      metres: true,
      yUp: true,
    });

    // SO-101 is a desk arm: every side between 5 cm and 80 cm.
    const text = await page
      .getByRole("status")
      .filter({ hasText: "Real size" })
      .innerText();
    const sides = [...text.matchAll(/\d+/g)].map((m) => Number(m[0]));
    for (const side of sides) {
      expect(side).toBeGreaterThanOrEqual(5);
      expect(side).toBeLessThanOrEqual(80);
    }
  });
});
