/*
  Warnings:

  - Added the required column `kind` to the `ImportJob` table without a default value. This is not possible if the table is not empty.
  - Added the required column `repoName` to the `ImportJob` table without a default value. This is not possible if the table is not empty.
  - Added the required column `repoOwner` to the `ImportJob` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ImportKind" AS ENUM ('OWNER', 'SUGGESTION');

-- CreateEnum
CREATE TYPE "RobotOrigin" AS ENUM ('SEED', 'OWNER', 'SUGGESTION');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ImportStatus" ADD VALUE 'SUBMITTED';
ALTER TYPE "ImportStatus" ADD VALUE 'REJECTED';

-- DropIndex
DROP INDEX "ImportJob_userId_idx";

-- AlterTable
ALTER TABLE "ImportJob" ADD COLUMN     "kind" "ImportKind" NOT NULL,
ADD COLUMN     "llmUsage" JSONB,
ADD COLUMN     "ref" TEXT,
ADD COLUMN     "repoName" TEXT NOT NULL,
ADD COLUMN     "repoOwner" TEXT NOT NULL,
ADD COLUMN     "reviewNote" TEXT,
ADD COLUMN     "reviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewedById" TEXT,
ADD COLUMN     "robotId" TEXT;

-- AlterTable
ALTER TABLE "Robot" ADD COLUMN     "addedVia" "RobotOrigin" NOT NULL DEFAULT 'SEED',
ADD COLUMN     "licenseSources" JSONB,
ADD COLUMN     "suggestedById" TEXT;

-- CreateIndex
CREATE INDEX "ImportJob_userId_createdAt_idx" ON "ImportJob"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "ImportJob_status_idx" ON "ImportJob"("status");

-- AddForeignKey
ALTER TABLE "Robot" ADD CONSTRAINT "Robot_suggestedById_fkey" FOREIGN KEY ("suggestedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ImportJob" ADD CONSTRAINT "ImportJob_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE SET NULL ON UPDATE CASCADE;
