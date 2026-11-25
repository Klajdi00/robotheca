import { BRANDS } from "@/lib/media/brands";
import { frameworkName } from "@/lib/robots/frameworks";

// "Related robots" on a robot page (track A, B13). The owner's rule of
// 2026-11-21, after the first dry run on the live data: **no list is
// better than a list that is not really related.**
//
// - Only these count as a link: the frameworks LeRobot, ROS and ROS 2
//   (robotheca.yaml `software.framework`), and a shared servo or motor
//   brand (read from the parts lists with the media kit's brand list). A
//   controller (an Arduino, a Raspberry Pi) or any other framework links
//   nothing.
// - Robots of the same kind come first (an arm with arms).
// - A link through ROS or ROS 2 alone counts only between robots of the
//   same kind (a dog with dogs): ROS runs every sort of robot.
//
// Each item says why. The same type with no link is the row below ("Other
// arms"), unchanged. Pure: the page, the dry run and the tests read it.

/**
 * Off until the lead has read the picks on the live data again (lessons.md:
 * a rule that picks is run read-only on the live data first;
 * scripts/related-dry-run.ts). RELATED_PREVIEW=1 shows the list on a local
 * preview and in the browser tests.
 */
export const RELATED_OPEN = false;

export function relatedShown(): boolean {
  return RELATED_OPEN || process.env.RELATED_PREVIEW === "1";
}

/** Robots in the list. */
export const RELATED_MAX = 5;

/**
 * The frameworks that link two robots, as frameworkKey writes them.
 * `sameKindOnly`: alone, it links only robots of the same kind.
 */
export const LINK_FRAMEWORKS: Record<string, { sameKindOnly: boolean }> = {
  lerobot: { sameKindOnly: false },
  ros: { sameKindOnly: true },
  ros2: { sameKindOnly: true },
};

export interface MainPart {
  /** The brand's name in src/lib/media/brands.ts. */
  brand: string;
  /** After "Also uses": "Feetech servos". */
  words: string;
  /**
   * Plain words to find candidate parts lines in the database; the brand's
   * own pattern then decides (a keyword alone never counts).
   */
  keywords: string[];
}

/** The servo and motor brands that link two robots, the commonest first. */
export const MAIN_PARTS: MainPart[] = [
  {
    brand: "Feetech (servos)",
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
    words: "Dynamixel servos",
    keywords: ["robotis", "dynamixel", "xl330", "xl430", "xm430"],
  },
  {
    brand: "Hiwonder (LewanSoul)",
    words: "Hiwonder servos",
    keywords: ["hiwonder", "lewansoul", "lx16a", "lx-16a"],
  },
  {
    brand: "ODrive",
    words: "ODrive motor controllers",
    keywords: ["odrive"],
  },
  {
    brand: "mjbots (moteus)",
    words: "mjbots motor controllers",
    keywords: ["mjbots", "moteus"],
  },
  {
    brand: "T-Motor (CubeMars)",
    words: "T-Motor or CubeMars motors",
    keywords: ["cubemars", "t-motor", "tmotor"],
  },
  {
    brand: "Damiao (DM motors)",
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
];

const patternOf = new Map(BRANDS.map((b) => [b.name, b.pattern]));

export interface PartLine {
  name: string;
  supplier: string | null;
}

/** The servo and motor brands a parts list names, in MAIN_PARTS's order. */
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

/** The framework as a link, or null when it is not one that links robots. */
export function linkFramework(framework: unknown): string | null {
  const key = frameworkKey(framework);
  return key && key in LINK_FRAMEWORKS ? key : null;
}

export interface Candidate {
  slug: string;
  name: string;
  /** Its kind (robotheca.yaml `category`). */
  category: string;
  /** The buildability score, for ties. */
  score: number | null;
  /** software.framework as written. */
  framework: string | null;
  /** Its servo and motor brands (mainPartsIn). */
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
 * The robots related to `self`: robots of the same kind first, then the
 * strongest link (a framework and a brand, then a framework, then a
 * brand); ties by the buildability score, then by name (never the
 * database's order).
 */
export function pickRelated(
  self: {
    slug: string;
    category: string;
    framework: string | null;
    parts: string[];
  },
  candidates: Candidate[],
  max = RELATED_MAX,
): Related[] {
  const selfFramework = linkFramework(self.framework);
  const own = new Set(self.parts);
  const linked = candidates.flatMap((c) => {
    if (c.slug === self.slug) return [];
    const sameKind = c.category === self.category;
    // The link's own name ("lerobot"), however each file spells it.
    const framework =
      selfFramework && linkFramework(c.framework) === selfFramework
        ? selfFramework
        : null;
    // Its first shared brand, in MAIN_PARTS's order.
    const part =
      MAIN_PARTS.find((p) => own.has(p.brand) && c.parts.includes(p.brand)) ??
      null;
    if (!framework && !part) return [];
    // ROS or ROS 2 alone: only between robots of the same kind.
    if (
      framework &&
      !part &&
      LINK_FRAMEWORKS[selfFramework!].sameKindOnly &&
      !sameKind
    ) {
      return [];
    }
    const weight = (framework ? 2 : 0) + (part ? 1 : 0);
    return [
      {
        c,
        sameKind,
        weight,
        reason: reasonFor(framework, part?.brand ?? null),
      },
    ];
  });
  return linked
    .sort(
      (a, b) =>
        Number(b.sameKind) - Number(a.sameKind) ||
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
