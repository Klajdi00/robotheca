import { afterEach, describe, expect, it, vi } from "vitest";
import { BRANDS } from "@/lib/media/brands";
import {
  type Candidate,
  frameworkKey,
  MAIN_PARTS,
  mainPartsIn,
  pickRelated,
  reasonFor,
  RELATED_MAX,
  RELATED_OPEN,
  relatedShown,
} from "@/lib/related/pick";

// "Related robots" (track A, B13): the same framework first, then a shared
// servo or motor brand, then a shared controller brand; each with its
// reason; nothing when a robot shares nothing.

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

describe("the main parts of a parts list", () => {
  it("are read with the media kit's brand patterns", () => {
    expect(
      mainPartsIn([
        { name: "STS3215 servo, 12 V", supplier: null },
        { name: "Raspberry Pi 5 (8 GB)", supplier: "Pimoroni" },
        { name: "M3 screws", supplier: "Arduino store" },
      ]),
    ).toEqual(["Feetech (servos)", "Raspberry Pi", "Arduino"]);
    expect(mainPartsIn([{ name: "M3 screws", supplier: null }])).toEqual([]);
  });

  it("each names a brand of the list, with words for every one", () => {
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
      "Also uses an NVIDIA Jetson",
      "Also uses a Raspberry Pi",
      "Also uses an ESP32",
      "Also uses an STM32",
      "Also uses a Teensy",
      "Also uses an Arduino",
    ]);
    expect(reasonFor("lerobot", null)).toBe("Also runs LeRobot");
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
      "NVIDIA (Jetson)": ["Jetson Orin Nano", "NVIDIA Jetson"],
      "Raspberry Pi": ["Raspberry Pi 5", "RPi 4", "Pico W"],
      "Espressif (ESP32)": ["ESP32-S3 DevKit", "ESP8266"],
      "STMicroelectronics (STM32)": [
        "STM32 Nucleo board",
        "STMicroelectronics board",
      ],
      "PJRC (Teensy)": ["Teensy 4.1", "PJRC audio board"],
      Arduino: ["Arduino Nano"],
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
  const self = {
    slug: "so-101",
    framework: "lerobot",
    parts: ["Feetech (servos)", "Raspberry Pi"],
  };

  it("puts the framework first, then servos, then the controller, each with its reason", () => {
    const list = pickRelated(self, [
      candidate({ slug: "pi-rover", parts: ["Raspberry Pi"], score: 99 }),
      candidate({ slug: "feetech-hand", parts: ["Feetech (servos)"] }),
      candidate({ slug: "lekiwi", framework: "LeRobot", score: 60 }),
      candidate({
        slug: "koch",
        framework: "lerobot",
        parts: ["ROBOTIS (Dynamixel)", "Feetech (servos)"],
        score: 10,
      }),
      candidate({ slug: "other", framework: "ros2", parts: ["Arduino"] }),
      candidate({ slug: "so-101", framework: "lerobot" }),
    ]);
    expect(list.map((r) => [r.slug, r.reason])).toEqual([
      ["koch", "Also runs LeRobot and uses Feetech servos"],
      ["lekiwi", "Also runs LeRobot"],
      ["feetech-hand", "Also uses Feetech servos"],
      ["pi-rover", "Also uses a Raspberry Pi"],
    ]);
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
    const list = pickRelated(self, many);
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
      pickRelated({ slug: "x", framework: null, parts: [] }, [
        candidate({ slug: "a", framework: "lerobot", parts: ["Arduino"] }),
      ]),
    ).toEqual([]);
    expect(pickRelated(self, [candidate({ slug: "a" })])).toEqual([]);
  });

  it("reads a framework whatever its capitals or dashes", () => {
    expect(frameworkKey("LeRobot")).toBe("lerobot");
    expect(frameworkKey(" ros-2 ")).toBe("ros2");
    expect(frameworkKey("")).toBeNull();
    expect(frameworkKey(undefined)).toBeNull();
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
