import { describe, expect, it } from "vitest";
import {
  hoursText,
  idCard,
  type IdCardInput,
  rbtLabel,
} from "@/lib/robots/id-card";
import { qrPath } from "@/lib/qr";

// The Robot ID card's front (brief 4): what it says, and what it leaves
// out (src/lib/robots/id-card.ts).

const base: IdCardInput = {
  slug: "so-101",
  name: "SO-101",
  summary: "A low-cost robot arm.",
  category: "arm",
  difficulty: "beginner",
  rbtNumber: 42,
  specs: { dof: 6 },
  sensorTags: [],
  handsOnHours: 6,
  printHours: 30,
  cost: { amount: 226.3, currency: "EUR", source: "parts" },
  hardwareLicense: "Apache-2.0",
  softwareLicense: "Apache-2.0",
  commercialUse: "YES",
  sourceRef: "a".repeat(40),
  buildability: { total: 98, commitSha: "a".repeat(40) },
  scoreLabel: "Ready to build",
  readAt: new Date("2026-11-04T10:00:00Z"),
  photo: { src: "/p.jpg" },
};

describe("rbtLabel", () => {
  it("writes six digits", () => {
    expect(rbtLabel(1)).toBe("RBT-000001");
    expect(rbtLabel(4321)).toBe("RBT-004321");
    expect(rbtLabel(999_999)).toBe("RBT-999999");
  });

  it("refuses what is not a number Robotheca gives", () => {
    for (const n of [0, -1, 1.5, 1_000_000, Number.NaN]) {
      expect(() => rbtLabel(n)).toThrow();
    }
  });
});

describe("idCard", () => {
  it("says the facts Robotheca holds, in the page's words", () => {
    const card = idCard(base);
    expect(card.rbt).toBe("RBT-000042");
    expect(card.facts).toEqual([
      { term: "Type", value: "Robot arm" },
      { term: "Level", value: "Beginner" },
      { term: "Joints", value: "6" },
      { term: "Cost", value: "€226.30" },
      { term: "Hands-on", value: "6 h" },
      { term: "Printing", value: "30 h" },
    ]);
    expect(card.licence).toEqual({
      hardware: "Apache-2.0",
      software: "Apache-2.0",
      same: true,
      stated: null,
    });
    expect(card.commercialUse).toBe("Allowed");
    expect(card.score).toEqual({
      total: 98,
      label: "Ready to build",
      segments: [],
    });
    expect(card.seal).toBe(
      "Licences read from the files, checked by Robotheca on 4 Nov 2026",
    );
    expect(card.path).toBe("/robots/so-101");
  });

  it("leaves out what it does not hold, never a placeholder", () => {
    const card = idCard({
      ...base,
      rbtNumber: null,
      specs: { dof: "six" },
      handsOnHours: null,
      printHours: null,
      cost: null,
      readAt: null,
      photo: null,
    });
    expect(card.rbt).toBeNull();
    expect(card.facts.map((f) => f.term)).toEqual(["Type", "Level"]);
    // No date stored: the commit, never an invented date.
    expect(card.seal).toBe("Licences read from the files at commit aaaaaaa");
    expect(card.photo).toBeNull();
  });

  it("shows the score only when measured at the pinned commit", () => {
    expect(
      idCard({
        ...base,
        buildability: { total: 98, commitSha: "b".repeat(40) },
      }).score,
    ).toBeNull();
    expect(idCard({ ...base, buildability: null }).score).toBeNull();
  });

  it("names the brain when a Runs on tag says it, and a partial cost as from", () => {
    const card = idCard({
      ...base,
      sensorTags: ["nvidia_jetson", "lidar"],
      cost: { amount: 41, currency: "USD", source: "parts", partial: true },
    });
    expect(card.facts).toContainEqual({
      term: "Brain",
      value: "NVIDIA Jetson",
    });
    expect(card.facts).toContainEqual({ term: "Cost", value: "From $41" });
  });
});

describe("hoursText and qrPath", () => {
  it("writes hours and minutes", () => {
    expect(hoursText(6)).toBe("6 h");
    expect(hoursText(1.25)).toBe("1.3 h");
    expect(hoursText(0.5)).toBe("30 min");
  });

  it("encodes the page's address as a square of modules", () => {
    const qr = qrPath("https://robotheca.org/robots/so-101");
    expect(qr.size).toBeGreaterThanOrEqual(21);
    expect((qr.size - 17) % 4).toBe(0);
    expect(qr.d).toMatch(/^(M\d+ \d+h1v1h-1z)+$/);
  });
});

describe("SO-101's card, from its live facts (exported 2026-11-11)", () => {
  it("says what the live page says, and nothing more", async () => {
    const { readFileSync } = await import("node:fs");
    const { robot: r } = JSON.parse(
      readFileSync(
        "tests/fixtures/id-card/so-101-live-2026-11-11.json",
        "utf8",
      ),
    );
    const card = idCard({
      slug: r.slug,
      name: r.name,
      summary: r.summary,
      category: r.category,
      difficulty: r.difficulty,
      rbtNumber: null,
      specs: r.specs,
      sensorTags: r.sensorTags,
      handsOnHours: r.handsOnHours,
      printHours: r.printHours,
      cost: r.cost,
      hardwareLicense: r.hardwareLicense,
      softwareLicense: r.softwareLicense,
      commercialUse: r.commercialUse,
      sourceRef: r.sourceRef,
      buildability: r.buildability,
      scoreLabel: "Ready to build",
      readAt: r.reading ? new Date(r.reading.readAt) : null,
      photo: r.photo,
    });
    expect(card.facts).toEqual([
      { term: "Type", value: "Robot arm" },
      { term: "Level", value: "Beginner" },
      { term: "Cost", value: "€226.30" },
    ]);
    expect(card.score?.total).toBe(98);
    expect(card.seal).toBe("Licences read from the files at commit 5f6d2b8");
    expect(card.licence.same).toBe(true);
    expect(card.commercialUse).toBe("Allowed");
  });
});

describe("barWidths (the share image's score bar)", () => {
  it("shares the width by each part's points, fills by points earned", async () => {
    const { barWidths } = await import("@/lib/share/id-card-image");
    const widths = barWidths(
      [
        { max: 20, points: 20 },
        { max: 15, points: 13 },
        { max: 5, points: 0 },
      ],
      250,
    );
    expect(widths.map((w) => w.part)).toEqual([120, 90, 30]);
    expect(widths.map((w) => w.fill)).toEqual([120, 78, 0]);
    const total = widths.reduce((s, w) => s + w.part, 0) + 3 * widths.length;
    expect(total).toBeLessThanOrEqual(250);
    expect(barWidths([], 250)).toEqual([]);
  });
});

// The card says what the page says (the owner, 2026-11-11: Otto's
// commercial use in its creator's words, license-notes.ts).
describe("the card's commercial use", () => {
  it("takes the page's own words when it has them", () => {
    expect(
      idCard({
        ...base,
        commercialUse: "NO",
        commercialUseWords: "Requires separate permission from the author",
      }).commercialUse,
    ).toBe("Requires separate permission from the author");
    expect(idCard({ ...base, commercialUse: "NO" }).commercialUse).toBe(
      "Not allowed",
    );
  });
});

describe("a robot listed from another site", () => {
  it("says its licence is as the site states it, with the day its facts were read", () => {
    const card = idCard({
      ...base,
      sourceRef: "",
      listedOn: "OSHWHub",
      readAt: new Date("2026-10-24T00:00:00Z"),
      photo: null,
    });
    expect(card.seal).toBe(
      "Licence as OSHWHub states it; facts read on 24 Oct 2026",
    );
    // One licence, in the site's own words (the listing page's).
    expect(
      idCard({
        ...base,
        sourceRef: "",
        listedOn: "OSHWHub",
        licenceAsStated: "CC BY-NC-SA 3.0",
        readAt: null,
      }).licence.stated,
    ).toBe("CC BY-NC-SA 3.0");
    expect(idCard(base).licence.stated).toBeNull();
    expect(
      idCard({ ...base, sourceRef: "", listedOn: "OSHWHub", readAt: null })
        .seal,
    ).toBe("Licence as OSHWHub states it");
  });
});
