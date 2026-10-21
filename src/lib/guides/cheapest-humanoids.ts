// "The cheapest open-source humanoids to build" (/guides/cheapest-humanoids),
// approved by the owner on 2026-10-21 (docs/drafts/cheapest-humanoids.md).
// Every cost is quoted word for word from the creator's own README, parts
// list, paper or project page, checked on 2026-10-21; none is computed by
// Robotheca. Cheapest first by the euro amount (ECB rate of 21 October
// 2026, for comparison only). Change a line only after reading its source.

export const GUIDE_UPDATED = "2026-10-21";

export interface GuideEntry {
  /** The robot's page on Robotheca; null when it is not on Robotheca. */
  slug: string | null;
  name: string;
  /** Where else to read about it (a robot not on Robotheca). */
  href?: string;
  /** A short label next to the name. */
  tag?: string;
  size: string;
  /** The creator's words, as written. */
  quote: string;
  /** Where the words are: "README", "parts list", "paper"… */
  source: string;
  /** About this much in euros, for the order and for comparison only. */
  eur: string;
  license: string;
  /** Anything a builder should know before choosing it. */
  note?: string;
}

export const CHEAPEST_HUMANOIDS: GuideEntry[] = [
  {
    slug: "roboprime",
    name: "RoboPrime",
    size: "21 joints",
    quote: "The total cost is about $60-$100",
    source: "README",
    eur: "53–89",
    license: "GPL-3.0",
    note: "Its repository includes a Windows program (AnimHelper.exe); its page says so.",
  },
  {
    slug: "bambot",
    name: "Bambot",
    size: "",
    quote: "low-cost humanoid ($300)",
    source: "README",
    eur: "267",
    license: "Apache-2.0",
  },
  {
    slug: "open-duck-mini-v2",
    name: "Open Duck Mini v2",
    tag: "two-legged duck",
    size: "42 cm",
    quote: "The full BOM cost should be under $400",
    source: "README",
    eur: "under 356",
    license: "Apache-2.0",
  },
  {
    slug: null,
    name: "PhoneBot",
    href: "/news/phonebot",
    tag: "not on Robotheca yet",
    size: "48 cm, 1.8 kg",
    quote: "approximately $400 excluding the phone",
    source: "project page",
    eur: "356 + a phone",
    license: "CC BY-NC 4.0 (hardware)",
  },
  {
    slug: "microban",
    name: "Microban",
    size: "30 cm",
    quote: "the total cost of the robot is kept relatively low ($550-$600)",
    source: "README",
    eur: "489–534",
    license: "CC BY-NC-SA 4.0",
  },
  {
    slug: "endeavor-ii",
    name: "Endeavor II",
    size: "50 cm, 4 kg",
    quote: "the cost of this robot ranges between $600 to $800",
    source: "README",
    eur: "534–712",
    license: "MIT",
  },
  {
    slug: "nanoloong-bipedal",
    name: "NanoLoong",
    size: "60 cm",
    quote: "The cost of the whole machine is less than 15,000 RMB",
    source: "README",
    eur: "under 2,000",
    license: "Apache-2.0",
  },
  {
    slug: "toddlerbot",
    name: "ToddlerBot",
    size: "56 cm, 3.4 kg",
    quote: "keeping the total cost under 6,000 USD",
    source: "paper, arXiv 2502.00893",
    eur: "under 5,340",
    license: "MIT",
  },
  {
    slug: "roboto-origin",
    name: "Roboto Origin",
    size: "full size",
    quote: "TOTAL: 49713 CNY",
    source: "parts list",
    eur: "6,630",
    license: "CERN-OHL-W-2.0 / GPL-3.0",
  },
  {
    slug: "poppy-humanoid",
    name: "Poppy Humanoid",
    size: "",
    quote: "Building a complete Poppy Humanoid costs $8000-9000",
    source: "README",
    eur: "7,120–8,010",
    license: "CC-BY-SA-4.0 / GPL-3.0",
  },
];
