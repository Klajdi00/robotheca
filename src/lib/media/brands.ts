// The companies whose parts Robotheca's robots use most (B14, the media
// kit): each brand is matched in the parts lists' line names and shops
// (BomItem.name, BomItem.supplier), and counted once per robot. A list of
// names and patterns, read by a person; a brand not listed is not counted.
// Pure: tests and the script read it.

export interface Brand {
  name: string;
  /** Matched against a part's name and its shop, ignoring case. */
  pattern: RegExp;
}

export const BRANDS: Brand[] = [
  {
    name: "Feetech (servos)",
    pattern: /\bfeetech\b|\bsts\s?3215\b|\bsts\s?3250\b|\bscs\s?0009\b/i,
  },
  {
    name: "ROBOTIS (Dynamixel)",
    pattern: /\brobotis\b|\bdynamixel\b|\bxl330\b|\bxl430\b|\bxm430\b/i,
  },
  {
    name: "Raspberry Pi",
    pattern: /\braspberry\s?pi\b|\brpi\s?[345]\b|\bpico\b/i,
  },
  { name: "Arduino", pattern: /\barduino\b/i },
  {
    name: "Espressif (ESP32)",
    pattern: /\bespressif\b|\besp32\b|\besp8266\b/i,
  },
  { name: "NVIDIA (Jetson)", pattern: /\bnvidia\b|\bjetson\b/i },
  { name: "Seeed Studio", pattern: /\bseeed\b|\bxiao\b/i },
  { name: "Adafruit", pattern: /\badafruit\b/i },
  { name: "SparkFun", pattern: /\bsparkfun\b/i },
  { name: "Pololu", pattern: /\bpololu\b/i },
  { name: "Waveshare", pattern: /\bwaveshare\b/i },
  { name: "DFRobot", pattern: /\bdfrobot\b/i },
  { name: "STMicroelectronics (STM32)", pattern: /\bstm32\b|\bstmicro/i },
  { name: "Intel RealSense", pattern: /\brealsense\b/i },
  {
    name: "Hiwonder (LewanSoul)",
    pattern: /\bhiwonder\b|\blewansoul\b|\blx-?16a\b/i,
  },
  { name: "PJRC (Teensy)", pattern: /\bteensy\b|\bpjrc\b/i },
  { name: "ODrive", pattern: /\bodrive\b/i },
  { name: "mjbots (moteus)", pattern: /\bmjbots\b|\bmoteus\b/i },
  { name: "T-Motor (CubeMars)", pattern: /\bcubemars\b|\bt-?motor\b/i },
  {
    name: "Damiao (DM motors)",
    pattern: /\bdamiao\b|\bdm-?j?43\d\d\b|\bdm-?h?6006\b/i,
  },
];

export interface BrandCount {
  name: string;
  /** Robots with at least one part of this brand. */
  robots: number;
}

/**
 * How many robots use each brand, most first (ties by name). `parts`: each
 * robot's parts lines, name and shop.
 */
export function brandCounts(
  parts: Array<{ robotId: string; name: string; supplier: string | null }>,
  brands: Brand[] = BRANDS,
): BrandCount[] {
  const robots = new Map<string, Set<string>>();
  for (const part of parts) {
    const text = `${part.name} ${part.supplier ?? ""}`;
    for (const brand of brands) {
      if (!brand.pattern.test(text)) continue;
      const set = robots.get(brand.name) ?? new Set<string>();
      set.add(part.robotId);
      robots.set(brand.name, set);
    }
  }
  return [...robots]
    .map(([name, set]) => ({ name, robots: set.size }))
    .sort((a, b) => b.robots - a.robots || a.name.localeCompare(b.name));
}
