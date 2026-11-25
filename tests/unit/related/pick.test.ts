import { afterEach, describe, expect, it, vi } from "vitest";
import { BRANDS } from "@/lib/media/brands";
import {
  type Candidate,
  frameworkKey,
  LINK_FRAMEWORKS,
  linkFramework,
  MAIN_PARTS,
  mainPartsIn,
  pickRelated,
  reasonFor,
  RELATED_MAX,
  RELATED_OPEN,
  relatedShown,
} from "@/lib/related/pick";

// "Related robots" (track A, B13; the owner's rule of 2026-11-21): only
// LeRobot, ROS, ROS 2 and a shared servo or motor brand link two robots;
// robots of the same kind come first; ROS or ROS 2 alone links only robots
// of the same kind; no list is better than one that is not really related.

afterEach(() => vi.unstubAllEnvs());

const candidate = (
  extra: Partial<Candidate> & { slug: string },
): Candidate => ({
  name: extra.slug,
  category: "arm",
  score: 50,
  framework: null,
  parts: [],
  ...extra,
});

describe("what links two robots", () => {
  it("is LeRobot, ROS or ROS 2, and nothing else among frameworks", () => {
    expect(Object.keys(LINK_FRAMEWORKS)).toEqual(["lerobot", "ros", "ros2"]);
    expect(linkFramework("LeRobot")).toBe("lerobot");
    expect(linkFramework(" ROS-2 ")).toBe("ros2");
    expect(linkFramework("ros")).toBe("ros");
    for (const other of [
      "arduino",
      "openframeworks",
      "micropython",
      "",
      null,
    ]) {
      expect([other, linkFramework(other)]).toEqual([other, null]);
    }
    expect(frameworkKey("ros_2")).toBe("ros2");
  });

  it("is a servo or motor brand, never a controller", () => {
    expect(
      mainPartsIn([
        { name: "STS3215 servo, 12 V", supplier: null },
        { name: "Raspberry Pi 5 (8 GB)", supplier: "Pimoroni" },
        { name: "Arduino Nano", supplier: null },
        { name: "Jetson Orin Nano", supplier: null },
        { name: "ESP32-S3", supplier: null },
      ]),
    ).toEqual(["Feetech (servos)"]);
    expect(MAIN_PARTS.map((p) => p.brand)).toEqual([
      "Feetech (servos)",
      "ROBOTIS (Dynamixel)",
      "Hiwonder (LewanSoul)",
      "ODrive",
      "mjbots (moteus)",
      "T-Motor (CubeMars)",
      "Damiao (DM motors)",
    ]);
  });

  it("each brand is one of the media kit's list, with its words", () => {
    const brands = new Set(BRANDS.map((b) => b.name));
    for (const part of MAIN_PARTS) {
      expect([part.brand, brands.has(part.brand)]).toEqual([part.brand, true]);
      expect(part.keywords.length).toBeGreaterThan(0);
    }
    // Every sentence the page can show, read once.
    expect(MAIN_PARTS.map((p) => reasonFor(null, p.brand))).toEqual([
      "Also uses Feetech servos",
      "Also uses Dynamixel servos",
      "Also uses Hiwonder servos",
      "Also uses ODrive motor controllers",
      "Also uses mjbots motor controllers",
      "Also uses T-Motor or CubeMars motors",
      "Also uses Damiao motors",
    ]);
    expect(reasonFor("lerobot", null)).toBe("Also runs LeRobot");
    expect(reasonFor("ros", null)).toBe("Also runs ROS");
    expect(reasonFor("ros2", "ROBOTIS (Dynamixel)")).toBe(
      "Also runs ROS 2 and uses Dynamixel servos",
    );
  });

  it("a part the brand's pattern matches holds one of its keywords", () => {
    // The database is searched with the keywords, then the pattern decides:
    // a real part the keywords would miss would never be found.
    const samples: Record<string, string[]> = {
      "Feetech (servos)": ["Feetech STS3215", "STS 3250 servo", "SCS0009"],
      "ROBOTIS (Dynamixel)": ["Dynamixel XL330-M288", "ROBOTIS U2D2", "XM430"],
      "Hiwonder (LewanSoul)": ["Hiwonder LX-16A", "LewanSoul LX16A"],
      ODrive: ["ODrive S1"],
      "mjbots (moteus)": ["mjbots qdd100", "moteus r4.11"],
      "T-Motor (CubeMars)": ["CubeMars AK80-9", "T-Motor U8", "TMotor AK60"],
      "Damiao (DM motors)": ["Damiao DM-J4310", "DM4340", "DM-H6006"],
    };
    for (const part of MAIN_PARTS) {
      const pattern = BRANDS.find((b) => b.name === part.brand)!.pattern;
      for (const sample of samples[part.brand]) {
        expect([sample, pattern.test(sample)]).toEqual([sample, true]);
        expect([
          sample,
          part.keywords.some((k) => sample.toLowerCase().includes(k)),
        ]).toEqual([sample, true]);
      }
    }
  });
});

describe("the related list", () => {
  const arm = {
    slug: "so-101",
    category: "arm",
    framework: "lerobot",
    parts: ["Feetech (servos)"],
  };

  it("puts robots of the same kind first, then the strongest link", () => {
    const list = pickRelated(arm, [
      // Another kind, the strongest link: after every arm.
      candidate({
        slug: "lekiwi",
        category: "rover",
        framework: "LeRobot",
        parts: ["Feetech (servos)"],
        score: 99,
      }),
      candidate({ slug: "arm-brand", parts: ["Feetech (servos)"], score: 90 }),
      candidate({ slug: "arm-framework", framework: "lerobot", score: 10 }),
      candidate({
        slug: "arm-both",
        framework: "lerobot",
        parts: ["ROBOTIS (Dynamixel)", "Feetech (servos)"],
        score: 5,
      }),
      candidate({ slug: "so-101", framework: "lerobot" }),
    ]);
    expect(list.map((r) => [r.slug, r.reason])).toEqual([
      ["arm-both", "Also runs LeRobot and uses Feetech servos"],
      ["arm-framework", "Also runs LeRobot"],
      ["arm-brand", "Also uses Feetech servos"],
      ["lekiwi", "Also runs LeRobot and uses Feetech servos"],
    ]);
  });

  it("links through ROS or ROS 2 alone only within a kind", () => {
    const dog = {
      slug: "dog",
      category: "quadruped",
      framework: "ros2",
      parts: ["ODrive"],
    };
    const list = pickRelated(dog, [
      candidate({ slug: "dog-2", category: "quadruped", framework: "ROS 2" }),
      // ROS 2 alone, another kind: not related.
      candidate({ slug: "ros-arm", category: "arm", framework: "ros2" }),
      // ROS 1 is another framework.
      candidate({ slug: "ros1-dog", category: "quadruped", framework: "ros" }),
      // A shared motor brand links across kinds, and the reason may say
      // ROS 2 too when both run it.
      candidate({
        slug: "odrive-arm",
        category: "arm",
        framework: "ros2",
        parts: ["ODrive"],
      }),
      candidate({ slug: "odrive-rover", category: "rover", parts: ["ODrive"] }),
    ]);
    expect(list.map((r) => [r.slug, r.reason])).toEqual([
      ["dog-2", "Also runs ROS 2"],
      ["odrive-arm", "Also runs ROS 2 and uses ODrive motor controllers"],
      ["odrive-rover", "Also uses ODrive motor controllers"],
    ]);
  });

  it("links LeRobot across kinds", () => {
    expect(
      pickRelated({ ...arm, parts: [] }, [
        candidate({ slug: "lekiwi", category: "rover", framework: "lerobot" }),
      ]).map((r) => r.slug),
    ).toEqual(["lekiwi"]);
  });

  it("never links through a controller or another framework", () => {
    expect(
      pickRelated(
        { slug: "x", category: "arm", framework: "arduino", parts: [] },
        [
          candidate({ slug: "a", framework: "arduino" }),
          candidate({ slug: "b", framework: "Arduino", parts: ["ODrive"] }),
        ],
      ),
    ).toEqual([]);
  });

  it("breaks ties by the score, then by name, and shows five at most", () => {
    const many = Array.from({ length: 8 }, (_, i) =>
      candidate({
        slug: `r${i}`,
        name: `Robot ${8 - i}`,
        framework: "lerobot",
        score: i < 2 ? 80 : null,
      }),
    );
    const list = pickRelated(arm, many);
    expect(list).toHaveLength(RELATED_MAX);
    expect(list.map((r) => r.name)).toEqual([
      "Robot 7",
      "Robot 8",
      "Robot 1",
      "Robot 2",
      "Robot 3",
    ]);
  });

  it("is empty for a robot that shares nothing", () => {
    expect(
      pickRelated({ slug: "x", category: "arm", framework: null, parts: [] }, [
        candidate({ slug: "a", framework: "lerobot", parts: ["ODrive"] }),
      ]),
    ).toEqual([]);
    expect(pickRelated(arm, [candidate({ slug: "a" })])).toEqual([]);
  });
});

describe("the switch", () => {
  it("is off until the lead has read the picks on the live data", () => {
    expect(RELATED_OPEN).toBe(false);
    vi.stubEnv("RELATED_PREVIEW", "");
    expect(relatedShown()).toBe(false);
    vi.stubEnv("RELATED_PREVIEW", "1");
    expect(relatedShown()).toBe(true);
  });
});
