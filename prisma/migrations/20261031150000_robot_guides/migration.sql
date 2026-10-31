-- Step-by-step guides written by Robotheca (docs/GUIDES_PLAN.md, the
-- owner's yes of 2026-10-31): a new table, nothing else changes.

-- CreateEnum
CREATE TYPE "RobotGuideStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'REJECTED', 'REPLACED');

-- CreateTable
CREATE TABLE "RobotGuide" (
    "id" TEXT NOT NULL,
    "robotId" TEXT NOT NULL,
    "status" "RobotGuideStatus" NOT NULL DEFAULT 'DRAFT',
    "sources" JSONB NOT NULL,
    "sections" JSONB NOT NULL,
    "licence" TEXT NOT NULL,
    "shareAlike" BOOLEAN NOT NULL,
    "model" TEXT NOT NULL,
    "costUsd" DOUBLE PRECISION NOT NULL,
    "blocking" INTEGER NOT NULL,
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "rejectReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RobotGuide_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RobotGuide_robotId_status_idx" ON "RobotGuide"("robotId", "status");

-- AddForeignKey
ALTER TABLE "RobotGuide" ADD CONSTRAINT "RobotGuide_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
