// Which cost a robot page shows (decided 2026-10-04, revised 2026-10-21 after
// the first mission tests):
// - The parts total counts the parts the robot needs, plus the cheapest of
//   the creator's options ("Wiring Option A/B/C"); optional parts and tools
//   are left out (src/lib/bom/parse.ts BomGroup).
// - When those parts are all priced, in one currency, the cost is the parts
//   total, unless the creator's own figure (robot.yaml estimated_cost, or
//   the one in prose) differs: then the creator's figure comes first and a
//   note gives the parts total and the gap, "The parts list adds up to
//   €537.65, €8.15 less" (the owner, 2026-11-04). If it differs a lot (more
//   than half again, or less than two thirds), the note says the list may
//   count packs, spares or prices per line (Microban: $7,442 against $600).
// - Otherwise the README figure, if there is one, with a note when parts
//   have no price: "5 parts have no listed price; the real cost may be higher".
// - Otherwise the cost the creator writes in prose (Robot.statedCost): a
//   range in the README ("$50-60") or the parts list's stated total, with
//   the file it comes from. It also stands for the README figure in the
//   checks above when robot.yaml has none.
// - Otherwise, when at least three quarters of the needed parts (and at
//   least three) are priced: the total of those, shown as "from" (partial).
// Amounts keep their own currency; nothing is converted here.

import { formatMoney } from "@/lib/money/format";

export interface CostLine {
  quantity: number | null;
  unitPrice: number | null;
  totalPrice: number | null;
  currency: string | null;
  /** BomLine.group: "optional", "tools", "option"; null: a needed part. */
  group?: string | null;
  section?: string | null;
  /** For an option: the heading above it; one choice per heading. */
  choice?: string | null;
}

export interface Money {
  amount: number;
  currency: string;
}

export interface PartsTotal extends Money {
  /** Some needed parts have no price: the total of those that have one. */
  partial?: { priced: number; of: number };
  /** The creator's options counted (the cheapest of each choice). */
  option?: string;
}

/** The cost the creator writes in prose (Robot.statedCost). */
export interface StatedCost {
  min: number;
  max: number;
  currency: string;
  /** The file it was read from, at the pinned commit. */
  path: string;
  /** An upper bound only ("under $400"): min is 0. */
  under?: boolean;
}

export interface DisplayedCost extends Money {
  source: "parts" | "readme" | "stated";
  /** A range ("$50–60"): its low end; `amount` is the high end. */
  min?: number;
  /** "under $400, as stated by its creator": `amount` is the bound. */
  under?: boolean;
  /** Stated: the file the figure comes from. */
  path?: string;
  /** The total of the priced parts only: shown as "from". */
  partial?: boolean;
  /**
   * Parts total: set when the README figure differs, or an option was
   * chosen. README figure: set when some parts have no price, or when the
   * parts total is far from it. Partial: how many parts are priced.
   */
  note?: string;
  /**
   * Shown instead of "As stated by the creator." when a figure needed
   * explaining (cost-corrections.ts, 2026-10-25).
   */
  label?: string;
  /**
   * What the figure leaves out, shown right after it wherever it shows
   * ("+ your smartphone (not included)"); such a cost never stands for the
   * home page's "From …" (cost-corrections.ts, the owner, 2026-10-30).
   */
  leavesOut?: string;
  /**
   * A figure the creator states outside the repository: where it was read,
   * linked after the label (cost-corrections.ts, the owner, 2026-10-30).
   */
  sourceLink?: { text: string; url: string };
}

/**
 * Where a cost comes from, in the robot page's words ("How we got this
 * number"): its label, else the creator's file, else the parts list. The
 * build assistant gives the same sentence (the owner, 2026-11-10: the
 * assistant gave LeKiwi's parts-list sum, €537.65, where the page shows
 * the creator's €545.80). A reader's correction is said by the page only.
 */
export function costSource(cost: DisplayedCost): string {
  if (cost.label) return cost.label;
  if (cost.source === "stated")
    return `As stated by the creator in ${cost.path}.`;
  if (cost.source === "readme") return "As stated by the creator.";
  return cost.partial
    ? "Total of the priced parts."
    : "Total of the parts list.";
}

const cents = (n: number) => Math.round(n * 100) / 100;

/**
 * A line's price, or null when it has none. With `lots`, a line priced
 * without a count ("Jumper Wires | Several | 3.80 €") is one lot (item 17,
 * decision 5, the owner, 2026-10-30): counted only when the creator states
 * no figure of their own, which otherwise stays the cost shown.
 */
function linePrice(line: CostLine, lots = false): number | null {
  // Any price without a count is a lot, its line total or not.
  if (line.quantity === null) {
    return lots ? (line.totalPrice ?? line.unitPrice) : null;
  }
  if (line.totalPrice !== null) return line.totalPrice;
  if (line.unitPrice !== null) return line.unitPrice * line.quantity;
  return null;
}

/**
 * The parts total: complete when every needed part (and every line of at
 * least one option) is priced in one currency; partial when three quarters
 * of the needed parts are; otherwise null.
 */
export function partsTotal(lines: CostLine[], lots = false): PartsTotal | null {
  const needed = lines.filter((l) => !l.group);
  // Options by choice (the heading above them), then by option (section).
  const choices = new Map<string, Map<string, CostLine[]>>();
  for (const line of lines) {
    if (line.group !== "option") continue;
    const choice = choices.get(line.choice ?? "") ?? new Map();
    const key = line.section ?? "";
    choice.set(key, [...(choice.get(key) ?? []), line]);
    choices.set(line.choice ?? "", choice);
  }
  if (needed.length === 0 && choices.size === 0) return null;

  const counted = [
    ...needed,
    ...[...choices.values()].flatMap((c) => [...c.values()].flat()),
  ];
  const currencies = new Set(
    counted.filter((l) => linePrice(l, lots) !== null).map((l) => l.currency),
  );
  if (currencies.size !== 1) return null;
  const [currency] = [...currencies];
  if (!currency) return null;

  let total = 0;
  let priced = 0;
  for (const line of needed) {
    const price = linePrice(line, lots);
    if (price === null) continue;
    total += price;
    priced++;
  }

  // Each choice counts once: its cheapest option whose lines are all priced.
  const chosen: string[] = [];
  for (const options of choices.values()) {
    let best: { name: string; total: number } | null = null;
    for (const [name, optionLines] of options) {
      const prices = optionLines.map((l) => linePrice(l, lots));
      if (prices.some((p) => p === null)) continue;
      const sum = prices.reduce<number>((n, p) => n + (p ?? 0), 0);
      if (!best || sum < best.total) best = { name, total: sum };
    }
    if (!best) continue;
    total += best.total;
    priced++;
    if (options.size > 1 && best.name) chosen.push(best.name);
  }
  const of = needed.length + choices.size;

  if (priced === of) {
    return {
      amount: cents(total),
      currency,
      ...(chosen.length > 0 && { option: chosen.join("; ") }),
    };
  }
  if (priced >= 3 && priced * 4 >= of * 3) {
    return { amount: cents(total), currency, partial: { priced, of } };
  }
  return null;
}

/**
 * Whether a parts total is far from the creator's figure (one currency):
 * above half again its high end, or under two thirds of its low end.
 */
function farFrom(total: number, creator: StatedCost): boolean {
  return total > creator.max * 1.5 || total * 1.5 < creator.min;
}

/** The creator's figure: robot.yaml's, or else the one written in prose. */
interface Creator extends StatedCost {
  source: "readme" | "stated";
}

function creatorOf(
  readme: Money | null,
  stated: StatedCost | null,
): Creator | null {
  // robot.yaml's figure, unless the creator wrote it as an upper bound
  // ("less than 15,000 RMB"): their words win.
  const bound =
    stated?.under &&
    (!readme ||
      (readme.currency === stated.currency && readme.amount === stated.max));
  if (readme && !bound) {
    return {
      min: readme.amount,
      max: readme.amount,
      currency: readme.currency,
      path: "",
      source: "readme",
    };
  }
  return stated && stated.max > 0 ? { ...stated, source: "stated" } : null;
}

/** The creator's figure as the cost shown: a range keeps its low end. */
function shown(creator: Creator): DisplayedCost {
  return {
    amount: creator.max,
    currency: creator.currency,
    source: creator.source,
    ...(creator.under
      ? { under: true }
      : creator.min < creator.max && { min: creator.min }),
    ...(creator.source === "stated" && { path: creator.path }),
  };
}

/** Whether an amount is the creator's figure (or within their range). */
function within(amount: number, currency: string, creator: Creator): boolean {
  return (
    currency === creator.currency &&
    amount >= creator.min - 0.005 &&
    amount <= creator.max + 0.005
  );
}

/**
 * What the parts list adds up to beside the creator's figure, and the gap
 * when the list explains it: the optional parts and tools the creator
 * counted too. A gap checked by hand is added by cost-corrections.ts.
 */
function gapNote(
  parts: PartsTotal,
  creator: Creator,
  lines: CostLine[],
): string {
  const sum = `The parts list adds up to ${formatMoney(parts.amount, parts.currency)}${
    parts.option ? ` with the cheapest options (${parts.option})` : ""
  }`;
  if (parts.currency !== creator.currency) return sum;
  const less = parts.amount < creator.min;
  const gap = cents(
    less ? creator.min - parts.amount : parts.amount - creator.max,
  );
  const everything = partsTotal(
    lines.map((l) =>
      l.group === "optional" || l.group === "tools" ? { ...l, group: null } : l,
    ),
  );
  const extras =
    everything !== null &&
    !everything.partial &&
    everything.amount !== parts.amount &&
    within(everything.amount, everything.currency, creator);
  return `${sum}, ${formatMoney(gap, parts.currency)} ${less ? "less" : "more"}${
    extras
      ? ": the creator's figure also counts the optional parts and tools"
      : ""
  }`;
}

/**
 * Whether lines priced without a count count as priced lots in the score
 * (decision 5): not when, with them, the list adds up to far less than the
 * creator's own total (Agrofelis: €485 of lots against €3,729.58, the
 * owner, 2026-10-30), the same "far" as the cost shown.
 */
export function lotsCount(
  readme: Money | null,
  lines: CostLine[],
  stated: StatedCost | null = null,
): boolean {
  const creator = creatorOf(readme, stated);
  if (!creator) return true;
  const parts = partsTotal(lines, true);
  if (!parts || parts.currency !== creator.currency) return true;
  return parts.amount * 1.5 >= creator.min;
}

export function displayedCost(
  readme: Money | null,
  lines: CostLine[],
  stated: StatedCost | null = null,
): DisplayedCost | null {
  const creator = creatorOf(readme, stated);
  // Lines priced without a count are lots only when the creator states no
  // figure: theirs stays the cost shown (the owner, 2026-10-30).
  const parts = partsTotal(lines, creator === null);
  if (parts && !parts.partial) {
    const parts$ = formatMoney(parts.amount, parts.currency);
    if (
      creator &&
      creator.currency === parts.currency &&
      farFrom(parts.amount, creator)
    ) {
      return {
        ...shown(creator),
        note: `The parts list adds up to ${parts$}; it may cover only part of the robot, or count packs, spares or prices per line`,
      };
    }
    if (creator && !within(parts.amount, parts.currency, creator)) {
      // The creator's own total first, then what the list adds up to (the
      // owner, 2026-11-04: LeKiwi showed its list's €537.65 before its
      // creator's €545.80).
      return { ...shown(creator), note: gapNote(parts, creator, lines) };
    }
    return {
      amount: parts.amount,
      currency: parts.currency,
      source: "parts",
      ...(parts.option && {
        note: `With the cheapest options: ${parts.option}`,
      }),
    };
  }
  if (creator) {
    // The creator's figure, but the parts list shows prices are missing.
    const unpriced = lines.filter(
      (l) => !l.group && l.unitPrice === null && l.totalPrice === null,
    ).length;
    return {
      ...shown(creator),
      ...(unpriced > 0 && {
        note:
          unpriced === 1
            ? "1 part has no listed price; the real cost may be higher"
            : `${unpriced} parts have no listed price; the real cost may be higher`,
      }),
    };
  }
  if (parts?.partial) {
    return {
      amount: parts.amount,
      currency: parts.currency,
      source: "parts",
      partial: true,
      note: `${parts.partial.priced} of ${parts.partial.of} parts have a price; the real cost is higher`,
    };
  }
  return null;
}

/** A line that prices the printing filament ("PLA filament 1 kg"). */
const FILAMENT_LINE =
  /filament|\bPLA\b|\bPETG\b|\bABS\b|\bTPU\b|\bASA\b|print(?:ing)? material/i;

/**
 * Whether the cost leaves out the 3D-printing filament: the robot has a
 * print time or printed parts, and its parts list prices no filament (the
 * owner, 2026-11-04: LeKiwi's 34 hours of printing are in no total; then
 * yes for every robot with printed parts, though no print time is known).
 */
export function leavesOutFilament(
  printHours: number | null,
  lines: Array<{ name: string }>,
  printedParts = false,
): boolean {
  return (
    (printHours !== null || printedParts) &&
    !lines.some((l) => FILAMENT_LINE.test(l.name))
  );
}

/**
 * Whether a robot has parts to print: its tools name a 3D printer (the
 * explicit fact, first), or its score counted STL or 3MF parts.
 */
export function hasPrintedParts(
  printable: boolean,
  tools: string[] | null,
): boolean {
  return printable || (tools ?? []).some((t) => /3d\s*print/i.test(t));
}
