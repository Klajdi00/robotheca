-- Track C (one migration): My workshop's budget (docs/ACCOUNTS_PLAN.md b),
-- removed with the account. Nothing shows it before the owner approves its
-- /privacy line (src/lib/workshop.ts, WORKSHOP_LIVE).

-- CreateTable
CREATE TABLE "Workshop" (
    "userId" TEXT NOT NULL,
    "budgetAmount" INTEGER NOT NULL,
    "budgetCurrency" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Workshop_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "Workshop" ADD CONSTRAINT "Workshop_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
