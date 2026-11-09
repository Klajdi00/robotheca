import { describe, expect, it } from "vitest";
import { shopLinksText } from "@/components/before-you-build/card";
import { shopLinksSummary } from "@/lib/before-you-build/shop-links";

// "Parts still sold" (track A, B12): shop links that answered the weekly
// link check, never "in stock"; a link without a check is "not checked".

const at = new Date("2026-11-06T03:00:00Z");
const row = (
  url: string,
  lastResult: string | null,
  when: Date | null = at,
) => ({
  url,
  lastResult,
  lastCheckedAt: when,
});

describe("the shop links' summary", () => {
  it("is null without any shop link", () => {
    expect(shopLinksSummary([null, "", "not a link"], [])).toBeNull();
  });

  it("counts each link once, answered, checked and not checked", () => {
    const s = shopLinksSummary(
      [
        "https://a.example/1",
        "https://a.example/1",
        "https://a.example/2",
        "https://b.example/3",
        "https://c.example/4",
      ],
      [
        row("https://a.example/1", "ok"),
        row("https://a.example/2", "broken", new Date("2026-11-05T03:00:00Z")),
        row("https://b.example/3", "not_checked"),
      ],
    );
    expect(s).toEqual({
      total: 4,
      answered: 1,
      checked: 2,
      notChecked: 2,
      checkedAt: at,
    });
  });

  it("a row never checked (no date) counts as not checked", () => {
    expect(
      shopLinksSummary(
        ["https://a.example/1"],
        [row("https://a.example/1", "ok", null)],
      ),
    ).toMatchObject({ checked: 0, notChecked: 1, checkedAt: null });
  });
});

describe("its words on the card", () => {
  it("says how many answered, when, and that prices are the creator's", () => {
    expect(
      shopLinksText({
        total: 3,
        answered: 2,
        checked: 2,
        notChecked: 1,
        checkedAt: at,
      }),
    ).toEqual({
      main: "2 of 2 shop links answered",
      note: "Last checked on 6 Nov 2026; 1 not checked. Prices are as the creator listed them.",
    });
  });

  it("before any check, says so", () => {
    expect(
      shopLinksText({
        total: 1,
        answered: 0,
        checked: 0,
        notChecked: 1,
        checkedAt: null,
      }).main,
    ).toBe("1 shop link, not checked yet");
  });

  it("never says in stock", () => {
    const words = JSON.stringify([
      shopLinksText({
        total: 2,
        answered: 2,
        checked: 2,
        notChecked: 0,
        checkedAt: at,
      }),
      shopLinksText({
        total: 2,
        answered: 0,
        checked: 0,
        notChecked: 2,
        checkedAt: null,
      }),
    ]);
    expect(words).not.toMatch(/stock/i);
  });
});
