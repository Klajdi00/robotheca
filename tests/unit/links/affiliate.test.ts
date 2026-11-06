import { describe, expect, it } from "vitest";
import {
  carriesCode,
  checkCode,
  isShortLink,
  shownLink,
  type ShopCode,
  withoutTracking,
} from "@/lib/links/affiliate";

// Shop links as Robotheca shows them (the owner, 2026-11-06;
// docs/REVIEW_RULES.md 6). Each link is a real one from a live parts list.

const AMAZON_FR: ShopCode = {
  shop: "Amazon.fr",
  hosts: ["amazon.fr"],
  kind: "param",
  param: "tag",
  value: "robotheca-21",
};
const REICHELT: ShopCode = {
  shop: "reichelt",
  hosts: ["reichelt.de"],
  kind: "wrap",
  template:
    "https://www.awin1.com/cread.php?awinmid=14954&awinaffid=000000&ued={url}",
};

describe("shop links", () => {
  it("keeps a creator's affiliate code exactly as written, and never adds ours", () => {
    for (const href of [
      "https://www.omc-stepperonline.com/nema-17-bipolar-1-8deg-16ncm-17hs08-1004s?tracking=6543849d6ff69",
      "https://www.drone-fpv-racer.com/flywoo-m3-clinch-nuts-20-pcs-7965.html?aff=64&id_campaign=13#/1063-couleur-titane",
      "https://s.click.aliexpress.com/e/_DmSq7Ft",
      "https://www.amazon.fr/dp/B07BR3F9N6?tag=someone-21",
    ]) {
      expect(carriesCode(href), href).toBe(true);
      const shown = shownLink(href, [AMAZON_FR]);
      expect(shown).toEqual({ href, ours: false, creatorCode: true });
    }
  });

  it("removes tracking that pays no one, and keeps the rest", () => {
    expect(
      withoutTracking(
        "https://www.pololu.com/product/2135?utm_source=x&utm_medium=y&gclid=abc&id=7",
      ),
    ).toBe("https://www.pololu.com/product/2135?id=7");
    expect(
      withoutTracking(
        "https://www.aliexpress.com/item/1005001.html?spm=a2g0o.productlist.0.0",
      ),
    ).toBe("https://www.aliexpress.com/item/1005001.html");
    // Nothing to remove: the creator's address, character for character.
    const plain = "https://www.adafruit.com/product/3405";
    expect(withoutTracking(plain)).toBe(plain);
  });

  it("adds Robotheca's code only to a link of that shop that carries none", () => {
    expect(
      shownLink("https://www.amazon.fr/dp/B0CRCWCGNW/", [AMAZON_FR]),
    ).toEqual({
      href: "https://www.amazon.fr/dp/B0CRCWCGNW/?tag=robotheca-21",
      ours: true,
      creatorCode: false,
    });
    // Another store of the same company is another programme.
    expect(
      shownLink("https://www.amazon.com/dp/B0CRCWCGNW/", [AMAZON_FR]).ours,
    ).toBe(false);
    // Through a network's deep link, the shop's link encoded inside it.
    expect(
      shownLink("https://www.reichelt.de/raspberry-pi-5-p361260.html", [
        REICHELT,
      ]).href,
    ).toBe(
      "https://www.awin1.com/cread.php?awinmid=14954&awinaffid=000000&ued=https%3A%2F%2Fwww.reichelt.de%2Fraspberry-pi-5-p361260.html",
    );
  });

  it("is switched off while a shop's code is empty", () => {
    const empty: ShopCode = { ...AMAZON_FR, value: "" };
    const href = "https://www.amazon.fr/dp/B0CRCWCGNW/";
    expect(shownLink(href, [empty])).toEqual({
      href,
      ours: false,
      creatorCode: false,
    });
    expect(shownLink(href, [])).toEqual({
      href,
      ours: false,
      creatorCode: false,
    });
  });

  it("never changes a short link, whose target is not visible", () => {
    for (const href of [
      "https://amzn.to/3xYz",
      "https://a.co/d/abc",
      "https://e.tb.cn/h.abc",
    ]) {
      expect(isShortLink(href)).toBe(true);
      expect(shownLink(href, [AMAZON_FR]).href).toBe(href);
      expect(shownLink(href, [AMAZON_FR]).ours).toBe(false);
    }
  });

  it("checks the admin form's code", () => {
    expect(
      checkCode({
        shop: "Amazon.fr",
        hosts: "https://www.amazon.fr/, amazon.fr",
        kind: "param",
        param: "tag",
        value: "robotheca-21",
        template: "",
      }),
    ).toEqual({
      ok: true,
      code: { ...AMAZON_FR, template: null },
    });
    expect(
      checkCode({
        shop: "reichelt",
        hosts: "reichelt.de",
        kind: "wrap",
        param: "",
        value: "",
        template: "https://www.awin1.com/cread.php?awinmid=14954",
      }),
    ).toMatchObject({ ok: false });
    expect(
      checkCode({
        shop: "x",
        hosts: "not a host",
        kind: "param",
        param: "tag",
        value: "a",
        template: "",
      }),
    ).toMatchObject({ ok: false });
  });
});
