-- CreateEnum
CREATE TYPE "ModerationAction" AS ENUM ('NO_ACTION', 'UNPUBLISH', 'OTHER', 'RESTORE');

-- CreateEnum
CREATE TYPE "ModerationGround" AS ENUM ('ILLEGAL', 'TERMS');

-- CreateTable
CREATE TABLE "ModerationDecision" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "robotId" TEXT,
    "robotSlug" TEXT NOT NULL,
    "reportId" TEXT,
    "decidedById" TEXT,
    "action" "ModerationAction" NOT NULL,
    "change" TEXT,
    "ground" "ModerationGround",
    "groundDetail" TEXT,
    "facts" TEXT NOT NULL,
    "recipientEmail" TEXT,
    "statementSentAt" TIMESTAMP(3),
    "reporterNotifiedAt" TIMESTAMP(3),

    CONSTRAINT "ModerationDecision_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ModerationDecision_reportId_key" ON "ModerationDecision"("reportId");

-- CreateIndex
CREATE INDEX "ModerationDecision_createdAt_idx" ON "ModerationDecision"("createdAt");

-- AddForeignKey
ALTER TABLE "ModerationDecision" ADD CONSTRAINT "ModerationDecision_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModerationDecision" ADD CONSTRAINT "ModerationDecision_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "Report"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ModerationDecision" ADD CONSTRAINT "ModerationDecision_decidedById_fkey" FOREIGN KEY ("decidedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
