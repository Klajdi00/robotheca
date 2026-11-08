import { type CurrencyCode, fromEur, isCurrency } from "@/lib/money/currencies";
import { isToolId, type ToolId } from "@/lib/parts/tools";
import { testMode } from "@/lib/test-mode";

// My workshop (track C, docs/ACCOUNTS_PLAN.md b): a signed-in person's
// tools and parts (OwnedParts, as "What can I build?" saves them) and their
// budget (Workshop). "What can I build?" shows first the robots within the
// budget. Pure rules here; the page and the action use them.

/**
 * Nothing of My workshop shows until the owner approves its /privacy line
 * (docs/tracks/c-site.md, 2026-11-08). WORKSHOP_PREVIEW=1 shows it on a
 * local preview, and the browser tests see it (test mode); the server sets
 * neither.
 */
export const WORKSHOP_LIVE = false;

export function workshopShown(): boolean {
  return WORKSHOP_LIVE || process.env.WORKSHOP_PREVIEW === "1" || testMode();
}

export const MAX_BUDGET = 1_000_000;

export interface Budget {
  amount: number;
  currency: CurrencyCode;
}

/** A budget from untrusted input (a form); null if it isn't one. */
export function readBudget(amount: unknown, currency: unknown): Budget | null {
  const n =
    typeof amount === "string"
      ? Number(amount.trim().replace(/[\s,]/g, ""))
      : amount;
  if (
    typeof n !== "number" ||
    !Number.isInteger(n) ||
    n < 1 ||
    n > MAX_BUDGET ||
    !isCurrency(currency)
  ) {
    return null;
  }
  return { amount: n, currency };
}

/** The budget in euros, at the ECB rates (per euro); null without a rate. */
export function budgetEur(
  budget: Budget,
  perEur: Partial<Record<string, number>>,
): number | null {
  if (budget.currency === "EUR") return budget.amount;
  const toOne = fromEur(1, budget.currency, perEur);
  return toOne ? budget.amount / toOne : null;
}

export type BudgetFit = "within" | "unknown" | "over";

/** Where a robot's cost (in euros, null when unknown) stands. */
export function budgetFit(costEur: number | null, budget: number): BudgetFit {
  if (costEur === null) return "unknown";
  return costEur <= budget ? "within" : "over";
}

const RANK: Record<BudgetFit, number> = { within: 0, unknown: 1, over: 2 };

/**
 * The robots within the budget first, then those with no known cost, then
 * those over it, each group in its given order.
 */
export function byBudget<T>(
  items: T[],
  costEurOf: (item: T) => number | null,
  budget: number | null,
): Array<{ item: T; fit: BudgetFit | null }> {
  const fitted = items.map((item) => ({
    item,
    fit: budget === null ? null : budgetFit(costEurOf(item), budget),
  }));
  if (budget === null) return fitted;
  return fitted
    .map((f, i) => ({ f, i }))
    .sort((a, b) => RANK[a.f.fit!] - RANK[b.f.fit!] || a.i - b.i)
    .map(({ f }) => f);
}

export type WorkshopForm =
  | { ok: true; budget: Budget | null; tools: ToolId[] }
  | { ok: false; error: "budget" };

/**
 * The workshop form's fields: an empty budget clears it; unknown tools are
 * dropped (src/lib/parts/tools.ts).
 */
export function readWorkshopForm(fields: {
  budget: unknown;
  currency: unknown;
  tools: unknown[];
}): WorkshopForm {
  const tools = [
    ...new Set(fields.tools.filter((t): t is string => typeof t === "string")),
  ].filter(isToolId);
  const empty =
    fields.budget === null ||
    fields.budget === undefined ||
    (typeof fields.budget === "string" && fields.budget.trim() === "");
  if (empty) return { ok: true, budget: null, tools };
  const budget = readBudget(fields.budget, fields.currency);
  return budget ? { ok: true, budget, tools } : { ok: false, error: "budget" };
}
