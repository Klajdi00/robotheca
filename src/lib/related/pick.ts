import { BRANDS } from "@/lib/media/brands";
import { frameworkName } from "@/lib/robots/frameworks";

// "Related robots" on a robot page (track A, B13, the owner's yes of
// 2026-11-08): robots that are related for a reason the page can say, in
// this order: the same software framework (robotheca.yaml
// `software.framework`), then a shared main part (the same servo or motor
// brand, then the same controller brand, read from the parts lists with
// the media kit's brand list). The same type is the row below ("Other
// arms"), unchanged. Each item says why; a robot with no such link gets no
// list, never one padded with something else. Pure: the page, the dry run
// and the tests read it.

/**
 * Off until the lead has read the picks on the live data (lessons.md: a
 * rule that picks is run read-only on the live data first;
 * scripts/related-dry-run.ts). RELATED_PREVIEW=1 shows the list on a local
 * preview and in the browser tests.
 */
export const RELATED_OPEN = false;

export function relatedShown(): boolean {
  return RELATED_OPEN || process.env.RELATED_PREVIEW === "1";
}

/** Robots in the list. */
export const RELATED_MAX = 5;

export interface MainPart {
  /** The brand's name in src/lib/media/brands.ts. */
  brand: string;
  /** What moves the robot comes before what runs it. */
  kind: "motion" | "controller";
  /** After "Also uses": "Feetech servos", "a Raspberry Pi". */
  words: string;
  /**
   * Plain words to find candidate parts lines in the database; the brand's
   * own pattern then decides (a keyword alone never counts).
   */
  keywords: string[];
}

export const MAIN_PARTS: MainPart[] = [
  {
    brand: "Feetech (servos)",
    kind: "motion",
    words: "Feetech servos",
    keywords: [
      "feetech",
      "sts3215",
      "sts 3215",
      "sts3250",
      "sts 3250",
      "scs0009",
      "scs 0009",
    ],
  },
  {
    brand: "ROBOTIS (Dynamixel)",
    kind: "motion",
    words: "Dynamixel servos",
    keywords: ["robotis", "dynamixel", "xl330", "xl430", "xm430"],
  },
  {
    brand: "Hiwonder (LewanSoul)",
    kind: "motion",
    words: "Hiwonder servos",
    keywords: ["hiwonder", "lewansoul", "lx16a", "lx-16a"],
  },
  {
    brand: "ODrive",
    kind: "motion",
    words: "ODrive motor controllers",
    keywords: ["odrive"],
  },
  {
    brand: "mjbots (moteus)",
    kind: "motion",
    words: "mjbots motor controllers",
    keywords: ["mjbots", "moteus"],
  },
  {
    brand: "T-Motor (CubeMars)",
    kind: "motion",
    words: "T-Motor or CubeMars motors",
    keywords: ["cubemars", "t-motor", "tmotor"],
  },
  {
    brand: "Damiao (DM motors)",
    kind: "motion",
    words: "Damiao motors",
    keywords: [
      "damiao",
      "dm43",
      "dm-43",
      "dmj43",
      "dm-j43",
      "dm6006",
      "dm-6006",
      "dmh6006",
      "dm-h6006",
    ],
  },
  {
    brand: "NVIDIA (Jetson)",
    kind: "controller",
    words: "an NVIDIA Jetson",
    keywords: ["nvidia", "jetson"],
  },
  {
    brand: "Raspberry Pi",
    kind: "controller",
    words: "a Raspberry Pi",
    keywords: ["raspberry", "rpi", "pico"],
  },
  {
    brand: "Espressif (ESP32)",
    kind: "controller",
    words: "an ESP32",
    keywords: ["espressif", "esp32", "esp8266"],
  },
  {
    brand: "STMicroelectronics (STM32)",
    kind: "controller",
    words: "an STM32",
    keywords: ["stm32", "stmicro"],
  },
  {
    brand: "PJRC (Teensy)",
    kind: "controller",
    words: "a Teensy",
    keywords: ["teensy", "pjrc"],
  },
  {
    brand: "Arduino",
    kind: "controller",
    words: "an Arduino",
    keywords: ["arduino"],
  },
];

const patternOf = new Map(BRANDS.map((b) => [b.name, b.pattern]));

export interface PartLine {
  name: string;
  supplier: string | null;
}

/** The main parts a parts list names, in MAIN_PARTS's order. */
export function mainPartsIn(lines: PartLine[]): string[] {
  const texts = lines.map((l) => `${l.name} ${l.supplier ?? ""}`);
  return MAIN_PARTS.filter((part) => {
    const pattern = patternOf.get(part.brand);
    return !!pattern && texts.some((t) => pattern.test(t));
  }).map((part) => part.brand);
}

/** "LeRobot", "lerobot " and "LEROBOT" are the same framework. */
export function frameworkKey(framework: unknown): string | null {
  if (typeof framework !== "string") return null;
  return (
    framework
      .trim()
      .toLowerCase()
      .replace(/[\s_-]+/g, "") || null
  );
}

export interface Candidate {
  slug: string;
  name: string;
  category: string;
  /** The buildability score, for ties. */
  score: number | null;
  /** software.framework as written. */
  framework: string | null;
  /** Its main parts (mainPartsIn). */
  parts: string[];
}

export interface Related {
  slug: string;
  name: string;
  category: string;
  /** "Also runs LeRobot", "Also uses Feetech servos". */
  reason: string;
}

/** The reason in words, for the links two robots share. */
export function reasonFor(framework: string | null, part: string | null) {
  const runs = framework ? `runs ${frameworkName(framework)}` : null;
  const words = MAIN_PARTS.find((p) => p.brand === part)?.words;
  const uses = words ? `uses ${words}` : null;
  return `Also ${[runs, uses].filter(Boolean).join(" and ")}`;
}

/**
 * The robots related to `self`, the strongest link first: the framework
 * counts most, then a shared servo or motor brand, then a shared
 * controller brand; ties by the buildability score, then by name (never
 * the database's order).
 */
export function pickRelated(
  self: { slug: string; framework: string | null; parts: string[] },
  candidates: Candidate[],
  max = RELATED_MAX,
): Related[] {
  const selfFramework = frameworkKey(self.framework);
  const own = new Set(self.parts);
  const linked = candidates.flatMap((c) => {
    if (c.slug === self.slug) return [];
    const framework =
      selfFramework && frameworkKey(c.framework) === selfFramework
        ? self.framework
        : null;
    // Its strongest shared part: MAIN_PARTS lists motion before controllers.
    const part =
      MAIN_PARTS.find((p) => own.has(p.brand) && c.parts.includes(p.brand)) ??
      null;
    if (!framework && !part) return [];
    const weight =
      (framework ? 4 : 0) +
      (part?.kind === "motion" ? 2 : 0) +
      (part?.kind === "controller" ? 1 : 0);
    return [{ c, weight, reason: reasonFor(framework, part?.brand ?? null) }];
  });
  return linked
    .sort(
      (a, b) =>
        b.weight - a.weight ||
        (b.c.score ?? -1) - (a.c.score ?? -1) ||
        a.c.name.localeCompare(b.c.name, "en"),
    )
    .slice(0, max)
    .map(({ c, reason }) => ({
      slug: c.slug,
      name: c.name,
      category: c.category,
      reason,
    }));
}
