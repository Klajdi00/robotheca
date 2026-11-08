import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import type { Budget } from "@/lib/workshop";
import type { ToolId } from "@/lib/parts/tools";

// My workshop's saves (track C): the budget in Workshop, the tools in
// OwnedParts beside the parts "What can I build?" saves. An empty budget is
// no budget, and an empty list (no parts, no tools) is no list: nothing is
// kept.

type Db = PrismaClient | Prisma.TransactionClient;

export async function saveWorkshop(
  db: Db,
  userId: string,
  { budget, tools }: { budget: Budget | null; tools: ToolId[] },
): Promise<void> {
  if (budget) {
    const data = {
      budgetAmount: budget.amount,
      budgetCurrency: budget.currency,
    };
    await db.workshop.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
  } else {
    await db.workshop.deleteMany({ where: { userId } });
  }

  const owned = await db.ownedParts.findUnique({ where: { userId } });
  const parts = Array.isArray(owned?.parts) ? owned.parts : [];
  if (parts.length === 0 && tools.length === 0) {
    await db.ownedParts.deleteMany({ where: { userId } });
    return;
  }
  await db.ownedParts.upsert({
    where: { userId },
    create: { userId, parts: [], tools },
    update: { tools },
  });
}
