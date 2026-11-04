import { describe, expect, it } from "vitest";
import { robotCost } from "@/lib/robots/cost-corrections";
import {
  type FeaturedPhotoFacts,
  type FeaturedRobotFacts,
  featuredEligibility,
  featuredSchedule,
  featuredThisWeek,
  robotEligibility,
  typedSlug,
  weaponWords,
  weekIndex,
} from "@/lib/robots/featured";

// The owner, 2026-11-04: "LeKiwi" was refused on /admin/featured.
describe("the address an admin types", () => {
  it("accepts any capitalisation, stray spaces and a full address", () => {
    expect(typedSlug("LeKiwi")).toBe("lekiwi");
    expect(typedSlug("  lekiwi \n")).toBe("lekiwi");
    expect(typedSlug("https://robotheca.org/robots/LeKiwi")).toBe("lekiwi");
    expect(typedSlug("www.robotheca.org/robots/lekiwi/files?x=1#a")).toBe(
      "lekiwi",
    );
    expect(typedSlug("robotheca.org/robots/so-101/")).toBe("so-101");
    expect(typedSlug("/robots/so-101")).toBe("so-101");
    expect(typedSlug("Open Duck Mini v2")).toBe("open-duck-mini-v2");
  });
});
import { imageSize } from "@/lib/robots/image-size";
import { photoLicense } from "@/lib/robots/photo-licenses";

// The featured robot on the home page (the owner, 2026-10-25): picked by
// an admin, checked against the rules, one each week in turn.

// Roboto Origin as Robotheca holds it (2026-10-25).
const roboto = (
  over: Partial<FeaturedRobotFacts> = {},
): FeaturedRobotFacts => ({
  name: "Roboto Origin",
  summary:
    "A fully open-source DIY humanoid robot designed for walking, running, and customizable motion control.",
  labels: ["work_in_progress"],
  status: "PUBLISHED",
  localOnly: false,
  sourcePlatform: "GITHUB",
  sourceRef: "c71fd9287d28104dca111d7c25b908fa3f45f8e4",
  hardwareLicense: "CERN-OHL-W-2.0",
  softwareLicense: "GPL-3.0-only",
  commercialUse: "YES",
  previewOptOut: false,
  repoTree: [
    ["assets/1280X1280.JPEG", 113542],
    ["assets/demo.gif", 5_700_000],
    ["README.md", 9000],
  ],
  bomItems: 63,
  buildSteps: 2,
  ...over,
});

const photo = (over: Partial<FeaturedPhotoFacts> = {}): FeaturedPhotoFacts => ({
  path: "assets/1280X1280.JPEG",
  ref: "c71fd9287d28104dca111d7c25b908fa3f45f8e4",
  width: 1280,
  height: 634,
  alt: "Render of Roboto Origin laid out as a kit: the assembled white humanoid in the centre of a grey pegboard.",
  license: "GPL-3.0-only",
  ...over,
});

describe("the rules", () => {
  it("lets Roboto Origin and its parts-layout photo through", () => {
    expect(featuredEligibility(roboto(), photo())).toEqual({
      ok: true,
      reasons: [],
      warnings: [],
    });
  });

  it("says why a robot is refused, one reason per rule", () => {
    const refused = robotEligibility(
      roboto({
        status: "DRAFT",
        hardwareLicense: "NONE",
        softwareLicense: "LicenseRef-unread-thing",
        commercialUse: "UNKNOWN",
        bomItems: 0,
        buildSteps: 0,
      }),
    );
    expect(refused.ok).toBe(false);
    expect(refused.reasons).toEqual([
      "It is not published.",
      "Its hardware license is unknown (NONE).",
      "Its licenses do not allow commercial use, so Robotheca shows no photo of it.",
      "It has no parts list and no build steps.",
    ]);
  });

  it("refuses a robot hosted outside GitHub, and a creator's opt-out", () => {
    expect(
      robotEligibility(roboto({ sourcePlatform: "OSHWHUB" })).reasons,
    ).toEqual([
      "Its files are not on GitHub, so Robotheca has no photo file to show.",
    ]);
    expect(robotEligibility(roboto({ previewOptOut: true })).reasons).toEqual([
      "Its creator asked Robotheca not to show previews.",
    ]);
  });

  it("checks the photo: in the tree, not a GIF, its license, its size, its words", () => {
    const reasons = featuredEligibility(
      roboto(),
      photo({
        path: "assets/demo.gif",
        license: "CC-BY-NC-4.0",
        width: 0,
        alt: "A photo",
      }),
    ).reasons;
    expect(reasons).toEqual([
      "The photo must be a JPEG, PNG or WebP file (no GIF: too heavy for the home page).",
      "The photo's license (CC-BY-NC-4.0) does not allow commercial use, so Robotheca may not show it.",
      "The photo's size could not be read.",
      "Describe what the photo shows in 20 to 250 characters.",
    ]);
    expect(
      featuredEligibility(roboto(), photo({ path: "assets/gone.jpg" })).reasons,
    ).toEqual(["The photo is not in the repository at the pinned commit."]);
    expect(
      featuredEligibility(roboto({ sourceRef: "newer" }), photo()).reasons,
    ).toEqual([
      "The robot was pinned to a newer commit since the photo was chosen: choose the photo again.",
    ]);
  });
});

describe("weapons and fighting robots", () => {
  // From the 475 published robots' summaries (2026-10-25).
  it("blocks the two fighting robots", () => {
    expect(
      weaponWords(
        "Holy Guacamole: a 3 lb combat robot whose main weapon is a spinning meltybrain.",
      ).block,
    ).toEqual(["combat", "weapon", "meltybrain"]);
    expect(
      robotEligibility(
        roboto({ name: "Combat Robot", summary: "An antweight." }),
      ).reasons,
    ).toEqual([
      "Its name or description says “combat”: weapons and fighting robots are never featured.",
      "Its name or description says “antweight”: weapons and fighting robots are never featured.",
    ]);
  });

  it("only asks for a look at the false alarms", () => {
    const rescue = robotEligibility(
      roboto({ summary: "An explorer robot for bomb disposal and rescue." }),
    );
    expect(rescue.ok).toBe(true);
    expect(rescue.warnings).toHaveLength(1);
    expect(weaponWords("A mini-sumo robot on a RoboMaster board.")).toEqual({
      block: [],
      look: ["sumo", "robomaster"],
    });
    // A tool, not a weapon.
    expect(weaponWords("Assembled with a hot glue gun.").block).toEqual([]);
  });
});

describe("the weeks", () => {
  it("changes on Monday at 00:00 UTC", () => {
    const sunday = new Date("2026-11-01T23:59:59Z");
    const monday = new Date("2026-11-02T00:00:00Z");
    expect(weekIndex(monday) - weekIndex(sunday)).toBe(1);
    expect(weekIndex(new Date("2026-11-08T23:59:59Z"))).toBe(weekIndex(monday));
  });

  it("takes the picks in turn, and none when nothing is picked", () => {
    const picks = ["a", "b", "c"];
    const now = new Date("2026-11-02T10:00:00Z");
    expect(featuredSchedule(picks, now).map((w) => w.pick)).toHaveLength(4);
    const order = featuredSchedule(picks, now, 6).map((w) => w.pick);
    expect(order.slice(3)).toEqual(order.slice(0, 3));
    expect(new Set(order.slice(0, 3))).toEqual(new Set(picks));
    expect(featuredThisWeek([], now)).toBeNull();
    expect(featuredThisWeek(["only"], now)).toBe("only");
    expect(featuredSchedule(picks, now)[0].start.toISOString()).toBe(
      "2026-11-02T00:00:00.000Z",
    );
  });
});

describe("imageSize", () => {
  it("reads a PNG's header", () => {
    const png = new Uint8Array(24);
    png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    png.set([0x49, 0x48, 0x44, 0x52], 12); // IHDR
    png.set([0, 0, 0x05, 0x00, 0, 0, 0x02, 0x7a], 16); // 1280 × 634
    expect(imageSize(png)).toEqual({ width: 1280, height: 634, type: "png" });
  });

  it("finds a JPEG's frame after other markers", () => {
    const jpeg = new Uint8Array([
      0xff,
      0xd8, // start
      0xff,
      0xe0,
      0x00,
      0x04,
      0x4a,
      0x46, // APP0, length 4
      0xff,
      0xc0,
      0x00,
      0x11,
      0x08,
      0x02,
      0x7a,
      0x05,
      0x00,
      0x03, // SOF0: 634 × 1280
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
    ]);
    expect(imageSize(jpeg)).toEqual({ width: 1280, height: 634, type: "jpeg" });
  });

  it("refuses what it does not know", () => {
    expect(
      imageSize(new TextEncoder().encode("GIF89a and more bytes")),
    ).toBeNull();
  });
});

describe("photo licenses", () => {
  it("credits a folder's own license where the creator gives one", () => {
    const robot = {
      sourceRepo: "https://github.com/Roboparty/roboto_origin",
      hardwareLicense: "CERN-OHL-W-2.0",
    };
    expect(photoLicense(robot, "assets/1280X1280.JPEG").license).toBe(
      "GPL-3.0-only",
    );
    expect(photoLicense(robot, "modules/x.png").license).toBe("CERN-OHL-W-2.0");
  });
});

describe("cost corrections", () => {
  const robot = (sourceRepo: string, over: object = {}) => ({
    sourceRepo,
    estimatedCost: null,
    estimatedCostCurrency: null,
    statedCost: null,
    ...over,
  });

  it("keeps a wrong figure off the page even if a re-read brings it back", () => {
    expect(
      robotCost(
        robot("https://github.com/gigalgi/open-yta-hand", {
          estimatedCost: 8,
          estimatedCostCurrency: "USD",
        }),
        [],
      ),
    ).toBeNull();
    // HACK-FLY-32's "less than 1$" (the frame's reprint) never comes back:
    // its creator's total shows instead, with what it leaves out
    // (decision 4, 2026-10-30).
    expect(
      robotCost(
        robot("https://github.com/minhazislamnafi/HACK-FLY-32", {
          statedCost: {
            min: 0,
            max: 1,
            under: true,
            currency: "USD",
            path: "README.md",
          },
        }),
        [],
      ),
    ).toMatchObject({
      amount: 105,
      currency: "USD",
      leavesOut:
        "without the battery, the FPV camera and the radio you fly it with",
    });
    expect(
      robotCost(
        robot("https://github.com/mangdangroboticsclub/QuadrupedRobot", {
          estimatedCost: 500,
          estimatedCostCurrency: "USD",
        }),
        [],
      ),
    ).toMatchObject({ amount: 800, currency: "USD" });
  });

  it("explains Koch's two arms added up", () => {
    expect(
      robotCost(
        robot("https://github.com/jess-moss/koch-v1-1", {
          estimatedCost: 673,
          estimatedCostCurrency: "EUR",
        }),
        [],
      ),
    ).toMatchObject({
      amount: 673,
      label: expect.stringContaining("follower arm (368€) added up"),
    });
  });

  it("adds Woodpecker's controller to its parts", () => {
    expect(
      robotCost(
        robot("https://github.com/toddzhoufeng/woodpecker---writing-machine", {
          estimatedCost: 25.8,
          estimatedCostCurrency: "CNY",
        }),
        [],
      ),
    ).toMatchObject({
      amount: 95.8,
      currency: "CNY",
      label: expect.stringContaining("the controller (about ¥70)"),
    });
  });

  it("keeps a figure that leaves out a part, saying which", () => {
    expect(
      robotCost(
        robot("https://github.com/covao/TatamiRacer", {
          estimatedCost: 6000,
          estimatedCostCurrency: "JPY",
        }),
        [],
      ),
    ).toMatchObject({
      amount: 6000,
      leavesOut: "without the Raspberry Pi and micro SD card",
    });
    expect(
      robotCost(
        robot("https://github.com/ob-f/OpenBot", {
          estimatedCost: 50,
          estimatedCostCurrency: "USD",
        }),
        [{ quantity: 2, unitPrice: null, totalPrice: null, currency: null }],
      ),
    ).toMatchObject({
      amount: 50,
      leavesOut: "+ your smartphone (not included)",
    });
  });

  it("shows a creator's cost read outside the repository, with its source (decision 3)", () => {
    expect(
      robotCost(robot("https://github.com/pollen-robotics/AmazingHand"), []),
    ).toMatchObject({
      amount: 200,
      currency: "EUR",
      under: true,
      label: expect.stringContaining("Pollen Robotics"),
      sourceLink: {
        text: "their blog post",
        url: "https://huggingface.co/blog/pollen-robotics/amazing-hand",
      },
    });
    expect(
      robotCost(robot("https://github.com/SYSU-RoboticsLab/RAPID-Hand"), []),
    ).toMatchObject({
      amount: 3500,
      currency: "USD",
      sourceLink: { url: "https://arxiv.org/abs/2506.07490" },
    });
  });
});
