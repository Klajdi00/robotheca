// Which cost a robot page shows (decided 2026-10-04):
// - When the parts list is complete (every line priced, one currency), the
//   cost is the parts total. If the README figure (robot.yaml estimated_cost)
//   differs, a note says so: "The README states €545.80".
// - Otherwise the README figure, if there is one, with a note when parts
//   have no price: "5 parts have no listed price; the real cost may be higher".
// Amounts keep their own currency; nothing is converted here.

import { formatMoney } from "@/lib/money/format";

export interface CostLine {
  quantity: number | null;
  unitPrice: number | null;
  totalPrice: number | null;
  currency: string | null;
}

export interface Money {
  amount: number;
  currency: string;
}

export interface DisplayedCost extends Money {
  source: "parts" | "readme";
  /**
   * Parts total: set when the README figure differs. README figure: set
   * when some parts have no price (the real cost may be higher).
   */
  note?: string;
}

const cents = (n: number) => Math.round(n * 100) / 100;

/** Total of a complete parts list, or null if any line lacks a price. */
export function partsTotal(lines: CostLine[]): Money | null {
  if (lines.length === 0) return null;
  const currency = lines[0].currency;
  if (!currency) return null;
  let total = 0;
  for (const line of lines) {
    if (line.currency !== currency) return null;
    if (line.totalPrice !== null) total += line.totalPrice;
    else if (line.unitPrice !== null && line.quantity !== null) {
      total += line.unitPrice * line.quantity;
    } else return null;
  }
  return { amount: cents(total), currency };
}

export function displayedCost(
  readme: Money | null,
  lines: CostLine[],
): DisplayedCost | null {
  const parts = partsTotal(lines);
  if (parts) {
    const differs =
      readme !== null &&
      (readme.currency !== parts.currency ||
        Math.abs(readme.amount - parts.amount) >= 0.005);
    return {
      ...parts,
      source: "parts",
      ...(differs && {
        note: `The README states ${formatMoney(readme.amount, readme.currency)}`,
      }),
    };
  }
  if (!readme) return null;
  // The README figure, but the parts list shows prices are missing.
  const unpriced = lines.filter(
    (l) => l.unitPrice === null && l.totalPrice === null,
  ).length;
  return {
    ...readme,
    source: "readme",
    ...(unpriced > 0 && {
      note:
        unpriced === 1
          ? "1 part has no listed price; the real cost may be higher"
          : `${unpriced} parts have no listed price; the real cost may be higher`,
    }),
  };
}
