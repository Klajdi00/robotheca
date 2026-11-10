import { describe, expect, it } from "vitest";
import {
  type BeforeYouBuildFacts,
  unknownFacts,
} from "@/components/before-you-build/card";

// The card's facts not known share one line (track C, the owner's choice
// of 2026-11-09): which ones, and where "Suggest a missing fact" goes.

const known = <T>(value: T) => ({ known: true as const, value });
const unknown = { known: false as const, why: "Not stated." };

const facts = (over: Partial<BeforeYouBuildFacts>): BeforeYouBuildFacts => ({
  slug: "so-101",
  cost: known("€120"),
  shopLinks: known({
    total: 3,
    checked: 0,
    answered: 0,
    notChecked: 0,
    checkedAt: null,
  }),
  tools: known("3D printer"),
  level: "Beginner",
  time: known("6 hours hands-on"),
  licence: "MIT",
  readFrom: "commit abc1234",
  suggestionsOpen: true,
  ...over,
});

describe("unknownFacts", () => {
  it("is null when every fact is known", () => {
    expect(unknownFacts(facts({}))).toBeNull();
  });

  it("names one fact, and its own correction form", () => {
    expect(unknownFacts(facts({ time: unknown }))).toEqual({
      text: "Not stated in the creator's files: time.",
      field: "time",
      suggestable: true,
    });
  });

  it("names several in the card's order, with the list of corrections", () => {
    expect(
      unknownFacts(facts({ cost: unknown, shopLinks: unknown, time: unknown })),
    ).toEqual({
      text: "Not stated in the creator's files: total cost, shop links, time.",
      field: undefined,
      suggestable: true,
    });
  });

  it("offers no correction for shop links alone", () => {
    expect(unknownFacts(facts({ shopLinks: unknown }))).toEqual({
      text: "Not stated in the creator's files: shop links.",
      field: undefined,
      suggestable: false,
    });
  });
});
