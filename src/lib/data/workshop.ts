import "server-only";
import { db } from "@/lib/db";
import { type Budget, readBudget } from "@/lib/workshop";

// My workshop (track C): a signed-in person's budget, or null.

export async function getBudget(userId: string): Promise<Budget | null> {
  const row = await db.workshop.findUnique({ where: { userId } });
  return row ? readBudget(row.budgetAmount, row.budgetCurrency) : null;
}
