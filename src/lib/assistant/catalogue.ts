import { type EurRates, toEur } from "@/lib/money/ecb";
import { formatCostAmount } from "@/lib/money/format";
import {
  type CostLine,
  displayedCost,
  type StatedCost,
} from "@/lib/robots/cost";
import { labelFacts, scoreLabel } from "@/lib/score/buildability";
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
  } | null;
  /** "Ready to build" and the others (scoreLabel); null: not measured. */
  label: string | null;
  score: number | null;
  /** The needed parts that name a model, with their quantity. */
  parts: string[];
  /** A listing's platform ("OSHWHub"); null on GitHub. */
  filesOn: string | null;
}

export interface CatalogueRobot {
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
  const readme =
    robot.estimatedCost !== null && robot.estimatedCostCurrency
      ? { amount: robot.estimatedCost, currency: robot.estimatedCostCurrency }
      : null;
  const cost = displayedCost(
    readme,
    robot.bomItems,
    robot.statedCost as StatedCost | null,
  );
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
    },
    label:
      score === null
        ? null
        : scoreLabel(score, { ...labelFacts(robot), noCost: cost === null }),
    score,
    parts,
    filesOn: PLATFORMS[robot.sourcePlatform] ?? null,
  };
}

function costWords(cost: NonNullable<CatalogueEntry["cost"]>): string {
  const amount = formatCostAmount(
    cost.amount,
    cost.currency,
    cost.min,
    cost.under,
  );
  return cost.source === "parts"
    ? `${cost.partial ? "from " : ""}${amount} (${cost.partial ? "its priced parts" : "total of its parts list"})`
    : `${amount} (as stated by its creator)`;
}

/** The robot's catalogue piece: what "What can I build?" recommends from. */
export function cataloguePiece(entry: CatalogueEntry): Piece {
  const lines = [
    `${entry.name}: ${TYPES[entry.category] ?? "robot"}. ${entry.summary}`,
    `Level: ${entry.level}.`,
    entry.cost ? `Cost: ${costWords(entry.cost)}.` : "Cost: not stated.",
    entry.label
      ? `Buildability: ${entry.label} (${entry.score}/100).`
      : "Buildability: not measured.",
    entry.parts.length > 0 ? `Main parts: ${entry.parts.join("; ")}.` : null,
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
}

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
  return { budget, level, parts: [...parts] };
}

export const anyWish = (w: Wishes) =>
  w.budget !== null || w.level !== null || w.parts.length > 0;

const squeeze = (text: string) => text.toLowerCase().replace(/[\s-]+/g, "");

/** The cost a budget is compared with: the high end; null when unknown. */
function costInEur(entry: CatalogueEntry, rates: EurRates | null) {
  if (!entry.cost || entry.cost.partial) return null;
  return toEur(entry.cost.amount, entry.cost.currency, rates);
}

export const MAX_CHOSEN = 8;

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
    const eur = costInEur(entry, rates);
    if (budgetEur !== null && (eur === null || eur > budgetEur)) return [];
    const text = squeeze(entry.parts.join(" "));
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
