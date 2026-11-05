-- "Report outdated info" (item 22.16b, the owner's yes of 2026-11-05): a
-- new table, nothing else changes.

-- CreateEnum
CREATE TYPE "CorrectionStatus" AS ENUM ('NEW', 'DONE');

-- CreateTable
CREATE TABLE "Correction" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "robotId" TEXT,
    "robotSlug" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "email" TEXT,
    "userId" TEXT,
    "status" "CorrectionStatus" NOT NULL DEFAULT 'NEW',
    "doneAt" TIMESTAMP(3),
    "doneById" TEXT,

    CONSTRAINT "Correction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Correction_status_createdAt_idx" ON "Correction"("status", "createdAt");

-- CreateIndex
CREATE INDEX "Correction_createdAt_idx" ON "Correction"("createdAt");

-- AddForeignKey
ALTER TABLE "Correction" ADD CONSTRAINT "Correction_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Correction" ADD CONSTRAINT "Correction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
