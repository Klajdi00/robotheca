// Which cost a robot page shows (decided 2026-10-04):
// - When the parts list is complete (every line priced, one currency), the
//   cost is the parts total. If the README figure (robot.yaml estimated_cost)
//   differs, a note says so: "The README states €545.80".
// - Otherwise the README figure, if there is one.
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
  /** Set when the parts total differs from the README figure. */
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
  return readme ? { ...readme, source: "readme" } : null;
}
