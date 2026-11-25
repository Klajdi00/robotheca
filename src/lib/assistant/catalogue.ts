import { type EurRates, toEur } from "@/lib/money/ecb";
import { formatCostAmount } from "@/lib/money/format";
import {
  type CostLine,
  costSource,
  hasPrintedParts,
  leavesOutFilament,
} from "@/lib/robots/cost";
import { robotCost } from "@/lib/robots/cost-corrections";
import { hasBuildPhoto } from "@/lib/robots/photos";
import {
  hasPrintableParts,
  labelFacts,
  scoreLabel,
} from "@/lib/score/buildability";
import type { StoredBuildability } from "@/lib/score/store";
import type { Piece } from "./pieces";

// "What can I build?" (the owner, 2026-10-24): one catalogue piece per
// published robot (its name, type, level, cost, buildability, main parts and
// page), and the robots a question asks for: a budget, a level, the parts
// the person already has. Only robots from the catalogue reach the model:
// it never invents one.

export interface CatalogueEntry {
  slug: string;
  name: string;
  category: string;
  level: string;
  summary: string;
  /** As the robot page shows it; never converted here. */
  cost: {
    amount: number;
    currency: string;
    min?: number;
    under?: boolean;
    partial?: boolean;
    source: string;
    /** "without the Raspberry Pi…" (cost-corrections.ts). */
    leavesOut?: string;
    /** "excluding 3D-printing filament", as the page says it. */
    filament?: boolean;
    /**
     * Where the figure comes from, in the page's words (costSource);
     * absent in pieces made before 2026-11-10.
     */
    says?: string;
  } | null;
  /** How many lines its parts list has; absent in older pieces. */
  partsLines?: number;
  /** "Ready to build" and the others (scoreLabel); null: not measured. */
  label: string | null;
  score: number | null;
  /** The needed parts that name a model, with their quantity. */
  parts: string[];
  /** A listing's platform ("OSHWHub"); null on GitHub. */
  filesOn: string | null;
  /**
   * Whether building it needs a 3D printer (printable parts or the tool
   * named); null: not known (2026-10-25). Absent in older pieces.
   */
  printer?: boolean | null;
  /** The card's tools; absent in older pieces. */
  tools?: string[];
}

export interface CatalogueRobot {
  /** For the hand corrections of costs (cost-corrections.ts). */
  sourceRepo?: string | null;
  /** Its folder, when its repository holds several robots (listKey). */
  folder?: string | null;
  /** Its photo, for "Ready to build" (hasBuildPhoto); absent: not known. */
  files?: unknown;
  commercialUse?: "YES" | "NO" | "UNKNOWN";
  previewOptOut?: boolean;
  /** The card's tools ("3D printer", "Soldering iron"). */
  tools?: string[];
  /** For "excluding 3D-printing filament"; absent: not said. */
  printHours?: number | null;
  /** A listing's facts (listing.ts): its offers say whether parts are printed. */
  listing?: unknown;
  slug: string;
  name: string;
  summary: string;
  category: string;
  difficulty: string;
  estimatedCost: number | null;
  estimatedCostCurrency: string | null;
  statedCost: unknown;
  buildability: unknown;
  sourceRef: string;
  sourcePlatform: string;
  hardwareLicense: string;
  softwareLicense: string;
  projectStatus: string | null;
  labels: string[];
  bomItems: Array<CostLine & { name: string }>;
}

const TYPES: Record<string, string> = {
  arm: "robot arm",
  rover: "wheeled robot",
  humanoid: "humanoid robot",
  quadruped: "four-legged robot",
  hexapod: "six-legged robot",
  drone: "drone",
  self_driving_scale: "small self-driving car",
  home: "home robot",
  other: "robot",
};

const PLATFORMS: Record<string, string> = {
  OSHWHUB: "OSHWHub",
  MAKERWORLD: "MakerWorld",
};

/** A part name that names a model: letters and digits together (SG90, STS3215). */
const MODEL =
  /\b(?=[A-Za-z0-9-]*\d)(?=[A-Za-z0-9-]*[A-Za-z])[A-Za-z0-9-]{3,}\b/;

const MAX_PARTS = 8;

export function catalogueEntry(robot: CatalogueRobot): CatalogueEntry {
  // The robot pages' cost, with the hand corrections (2026-10-25).
  const cost = robotCost(robot, robot.bomItems);
  const stored = robot.buildability as StoredBuildability | null;
  const score =
    robot.sourcePlatform === "GITHUB" && stored?.commitSha === robot.sourceRef
      ? stored.total
      : null;
  const needed = robot.bomItems.filter((i) => !i.group);
  const parts = needed
    .filter(
      (i) =>
        MODEL.test(i.name) ||
        NAMED_PARTS.some((n) => i.name.toLowerCase().includes(n)),
    )
    .slice(0, MAX_PARTS)
    .map((i) => {
      const name = i.name.replace(/\s+/g, " ").trim().slice(0, 60);
      return i.quantity && i.quantity > 1 ? `${name} × ${i.quantity}` : name;
    });
  return {
    slug: robot.slug,
    name: robot.name,
    category: robot.category,
    level: robot.difficulty,
    summary: robot.summary,
    cost: cost && {
      amount: cost.amount,
      currency: cost.currency,
      ...(cost.min !== undefined ? { min: cost.min } : {}),
      ...(cost.under ? { under: true } : {}),
      ...(cost.partial ? { partial: true } : {}),
      source: cost.source,
      ...(cost.leavesOut ? { leavesOut: cost.leavesOut } : {}),
      // The page's two lines under the figure (src/app/robots/[slug]).
      ...(robot.printHours !== undefined &&
      leavesOutFilament(
        robot.printHours,
        robot.bomItems,
        hasPrintedParts(
          hasPrintableParts(
            stored?.commitSha === robot.sourceRef ? stored : null,
            robot.tools ?? [],
          ),
          robot.tools ?? [],
        ),
      )
        ? { filament: true }
        : {}),
      says: costSource(cost),
    },
    partsLines: robot.bomItems.length,
    label:
      score === null
        ? null
        : scoreLabel(score, {
            ...labelFacts(robot),
            noCost: cost === null,
            ...(robot.files !== undefined &&
              robot.commercialUse !== undefined && {
                noBuildPhoto: !hasBuildPhoto({
                  files: robot.files,
                  sourceRepo: robot.sourceRepo ?? "",
                  folder: robot.folder ?? null,
                  commercialUse: robot.commercialUse,
                  previewOptOut: robot.previewOptOut ?? false,
                }),
              }),
          }),
    score,
    parts,
    filesOn: PLATFORMS[robot.sourcePlatform] ?? null,
    printer: needsPrinter(robot, score === null ? null : stored),
    tools: robot.tools ?? [],
  };
}

/**
 * The tool named, the summary's "3D-printed" or printed parts: yes;
 * measured and none: no; else unknown. The tool comes first: 106 of 475
 * robots name a 3D printer while their score counted only CAD sources
 * (LibreRover, 2026-10-25).
 */
function needsPrinter(
  robot: CatalogueRobot,
  score: StoredBuildability | null,
): boolean | null {
  const tools = robot.tools ?? [];
  if (tools.some((t) => /3d print/i.test(t))) return true;
  if (/\b3d[- ]printed\b/i.test(robot.summary)) return true;
  if (score) return hasPrintableParts(score, tools);
  const offers = (robot.listing as { offers?: string[] } | null)?.offers;
  if (offers) {
    return offers.some((o) =>
      ["printable_parts", "3d_files", "print_profile"].includes(o),
    );
  }
  return null;
}

function costWords(cost: NonNullable<CatalogueEntry["cost"]>): string {
  const amount = formatCostAmount(
    cost.amount,
    cost.currency,
    cost.min,
    cost.under,
  );
  if (cost.says === undefined) {
    // A piece made before 2026-11-10: its words then.
    const words =
      cost.source === "parts"
        ? `${cost.partial ? "from " : ""}${amount} (${cost.partial ? "its priced parts" : "total of its parts list"})`
        : `${amount} (as stated by its creator)`;
    return `${cost.leavesOut ? `${words}, ${cost.leavesOut}` : words}.`;
  }
  const figure = [
    `${cost.partial ? "from " : ""}${amount}`,
    cost.leavesOut,
    cost.filament ? "excluding 3D-printing filament" : undefined,
  ]
    .filter(Boolean)
    .join(", ");
  return `${figure}. ${cost.says}`;
}

/**
 * The cost as the robot page gives it, figure and sentence: "Cost:
 * €545.80, excluding 3D-printing filament. As the creator totals it in
 * BOM.md, for the 12V version."
 */
export function costLine(entry: CatalogueEntry): string {
  return entry.cost ? `Cost: ${costWords(entry.cost)}` : "Cost: not stated.";
}

/** "Parts list: 31 lines.", so a shortened list can say it is one. */
export function partsListLine(lines: number | undefined): string | null {
  if (!lines) return null;
  return `Parts list: ${lines} ${lines === 1 ? "line" : "lines"}.`;
}

/** The robot's catalogue piece: what "What can I build?" recommends from. */
export function cataloguePiece(entry: CatalogueEntry): Piece {
  const lines = [
    `${entry.name}: ${TYPES[entry.category] ?? "robot"}. ${entry.summary}`,
    `Level: ${entry.level}.`,
    costLine(entry),
    entry.label
      ? `Buildability: ${entry.label} (${entry.score}/100).`
      : "Buildability: not measured.",
    entry.parts.length > 0 ? `Main parts: ${entry.parts.join("; ")}.` : null,
    partsListLine(entry.partsLines),
    entry.printer === true
      ? "3D printer: needed (printed parts)."
      : entry.printer === false
        ? "3D printer: not needed."
        : null,
    entry.tools?.length ? `Tools: ${entry.tools.join(", ")}.` : null,
    entry.filesOn ? `Its files are on ${entry.filesOn}.` : null,
    `Robot page: /robots/${entry.slug}`,
  ].filter(Boolean);
  return {
    kind: "catalogue",
    heading: entry.name,
    text: lines.join("\n"),
    path: null,
    language: "en",
    translated: false,
  };
}

export interface Wishes {
  /** The budget, in the currency the person wrote. */
  budget: { amount: number; currency: string } | null;
  level: "beginner" | "intermediate" | "advanced" | null;
  /** Parts named by model, lower case without spaces ("sg90", "esp32"). */
  parts: string[];
  /** Whether the person has a 3D printer; null: not said. */
  printer: boolean | null;
  /** A robot that walks (legs) asked for; null: not said. */
  walking: true | null;
}

const WALKING =
  /\b(?:walk(?:s|ing)?|legged|legs|biped(?:al)?|quadrupeds?|hexapods?|robot dogs?)\b|marche|jambes|quadrupède|bipède|hexapode|行走|步行|四足|双足|歩行|二足|보행|사족|이족/i;
/** What the robot is, read from its type and summary. */
const WALKS =
  /\b(?:walk(?:s|ing)?|legged|biped(?:al)?|quadrupeds?|hexapods?)\b/i;

const walks = (entry: CatalogueEntry) =>
  entry.category === "quadruped" ||
  entry.category === "hexapod" ||
  entry.category === "humanoid" ||
  WALKS.test(entry.summary);

const NO_PRINTER =
  /\b(?:no|don'?t have an?|do not have an?|haven'?t got an?|without an?|without)\s+3d[- ]?printer|pas d'imprimante 3d|sans imprimante 3d|没有\s*3d\s*打印机|3d\s*プリンター(?:は|が|を)?\s*(?:ない|持っていない|なし)|3d\s*프린터(?:가|는)?\s*없/i;
const HAS_PRINTER =
  /\b(?:i have|i've got|i own|we have|got)\s+an?\s+3d[- ]?printer|j'ai une imprimante 3d|我有\s*3d\s*打印机|3d\s*プリンター(?:を)?\s*持って(?:い)?ます|3d\s*프린터(?:가|를)?\s*(?:있|가지고)/i;

const CURRENCIES: Array<[RegExp, string]> = [
  [/^(€|eur|euro|euros|欧元|ユーロ|유로)$/i, "EUR"],
  [/^(\$|usd|dollar|dollars|美元|ドル|달러)$/i, "USD"],
  [/^(£|gbp|pound|pounds)$/i, "GBP"],
  [/^(元|cny|rmb|yuan|人民币|块)$/i, "CNY"],
  [/^(円|jpy|yen)$/i, "JPY"],
  [/^(원|krw|won)$/i, "KRW"],
];
const CURRENCY_WORD =
  "€|\\$|£|¥|eur|euros?|usd|dollars?|gbp|pounds?|cny|rmb|yuan|元|块|人民币|欧元|美元|円|yen|jpy|원|krw|won|ユーロ|ドル|유로|달러";
const AMOUNT = "(\\d{1,3}(?:[ ,.]\\d{3})+|\\d+(?:[.,]\\d+)?)";
const BUDGET_AFTER = new RegExp(`(${CURRENCY_WORD})\\s?${AMOUNT}`, "iu");
const BUDGET_BEFORE = new RegExp(`${AMOUNT}\\s?(${CURRENCY_WORD})`, "iu");

function currencyOf(word: string): string | null {
  if (word === "¥") return "CNY";
  return CURRENCIES.find(([re]) => re.test(word))?.[1] ?? null;
}

const number = (text: string) => {
  const digits = /^\d{1,3}([ ,.]\d{3})+$/.test(text)
    ? text.replace(/[ ,.]/g, "")
    : text.replace(",", ".");
  return Number(digits);
};

const LEVELS: Array<[RegExp, Wishes["level"]]> = [
  [
    /beginner|novice|first robot|easy|débutant|debutant|débuter|debuter|facile|初学者|新手|入门|初心者|초보|입문/i,
    "beginner",
  ],
  [/intermediate|intermédiaire|intermediaire|中级|中級|중급/i, "intermediate"],
  [/advanced|expert|avancé|avance|高级|上級|고급/i, "advanced"],
];

/** Part names that carry no model number. */
const NAMED_PARTS = [
  "raspberry pi",
  "arduino",
  "jetson",
  "micro:bit",
  "esp32",
  "stm32",
];

/** What a question asks for: a budget, a level, parts by model. */
export function wishesOf(question: string): Wishes {
  const after = BUDGET_AFTER.exec(question);
  const before = BUDGET_BEFORE.exec(question);
  const found = after
    ? { amount: number(after[2]), currency: currencyOf(after[1]) }
    : before
      ? { amount: number(before[1]), currency: currencyOf(before[2]) }
      : null;
  const budget =
    found?.currency && Number.isFinite(found.amount) && found.amount > 0
      ? { amount: found.amount, currency: found.currency }
      : null;
  const level = LEVELS.find(([re]) => re.test(question))?.[1] ?? null;
  const parts = new Set<string>();
  const lower = question.toLowerCase();
  for (const named of NAMED_PARTS) {
    if (lower.includes(named)) parts.add(named.replace(/\s+/g, ""));
  }
  for (const m of question.matchAll(new RegExp(MODEL.source, "g"))) {
    const token = m[0].toLowerCase();
    // An amount with its currency ("200eur") or a quantity is not a part.
    if (/^\d+[a-z]{0,3}$/.test(token) || /^\d/.test(token)) continue;
    parts.add(token.replace(/-/g, ""));
  }
  const printer = NO_PRINTER.test(question)
    ? false
    : HAS_PRINTER.test(question)
      ? true
      : null;
  const walking = WALKING.test(question) ? true : null;
  return { budget, level, parts: [...parts], printer, walking };
}

/**
 * The wishes of a whole conversation (2026-10-25): "my first robot", then
 * "I have 100 euros", then "no 3D printer". The latest budget, level and
 * printer win; parts add up.
 */
export function wishesOfConversation(questions: string[]): Wishes {
  const all = questions.map(wishesOf);
  const latest = <T>(pick: (w: Wishes) => T | null) =>
    all
      .map(pick)
      .filter((v): v is T => v !== null)
      .at(-1) ?? null;
  return {
    budget: latest((w) => w.budget),
    level: latest((w) => w.level),
    printer: latest((w) => w.printer),
    walking: latest((w) => w.walking),
    parts: [...new Set(all.flatMap((w) => w.parts))],
  };
}

export const anyWish = (w: Wishes) =>
  w.budget !== null ||
  w.level !== null ||
  w.printer !== null ||
  w.walking !== null ||
  w.parts.length > 0;

const squeeze = (text: string) => text.toLowerCase().replace(/[\s-]+/g, "");

/** The cost a budget is compared with: the high end; null when unknown. */
function costInEur(entry: CatalogueEntry, rates: EurRates | null) {
  if (!entry.cost || entry.cost.partial) return null;
  return toEur(entry.cost.amount, entry.cost.currency, rates);
}

export const MAX_CHOSEN = 8;

/**
 * Which of the person's parts a robot lists, as Robotheca reads it, for
 * the model to say instead of guessing ("an ESP8266, compatible with your
 * ESP32", 2026-10-25). Added to the piece at question time; null when the
 * person named no parts.
 */
export function partsNote(
  entry: CatalogueEntry,
  wishes: Wishes,
): string | null {
  if (wishes.parts.length === 0) return null;
  const said = wishes.parts.map((p) => {
    const listed = entry.parts.find((name) => squeeze(name).includes(p));
    if (listed) return `${p}: in its parts list (${listed})`;
    if (squeeze(entry.summary).includes(p)) return `${p}: named in its summary`;
    return `${p}: not in its parts list`;
  });
  return `The person's parts, as Robotheca reads them: ${said.join("; ")}. A different model or board is a different part.`;
}

/**
 * The robots that fit the wishes, best first: the most parts the person
 * has, then Ready to build, then the score, then the cost. A budget leaves
 * out robots whose cost is unknown or only "from"; a level keeps that level.
 */
export function chooseRobots(
  entries: CatalogueEntry[],
  wishes: Wishes,
  rates: EurRates | null,
): CatalogueEntry[] {
  const budgetEur = wishes.budget
    ? toEur(wishes.budget.amount, wishes.budget.currency, rates)
    : null;
  const scored = entries.flatMap((entry) => {
    if (wishes.level && entry.level !== wishes.level) return [];
    // No 3D printer: robots with printed parts are left out.
    if (wishes.printer === false && entry.printer === true) return [];
    if (wishes.walking && !walks(entry)) return [];
    const eur = costInEur(entry, rates);
    if (budgetEur !== null && (eur === null || eur > budgetEur)) return [];
    // The summary too: Niko's "four SG90 micro-servos" is in no parts list.
    const text = squeeze([...entry.parts, entry.summary].join(" "));
    const has = wishes.parts.filter((p) => text.includes(p)).length;
    if (wishes.parts.length > 0 && has === 0) return [];
    return [{ entry, has, eur }];
  });
  scored.sort(
    (a, b) =>
      b.has - a.has ||
      Number(b.entry.label === "Ready to build") -
        Number(a.entry.label === "Ready to build") ||
      (b.entry.score ?? -1) - (a.entry.score ?? -1) ||
      (a.eur ?? Infinity) - (b.eur ?? Infinity) ||
      a.entry.name.localeCompare(b.entry.name),
  );
  return scored.slice(0, MAX_CHOSEN).map((s) => s.entry);
}
