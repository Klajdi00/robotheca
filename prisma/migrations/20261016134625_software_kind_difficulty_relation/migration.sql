-- CreateEnum
CREATE TYPE "SoftwareKind" AS ENUM ('SOFTWARE', 'AI_MODEL');

-- CreateEnum
CREATE TYPE "SoftwareDifficulty" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'REFERENCE_STACK');

-- CreateEnum
CREATE TYPE "SoftwareLinkRelation" AS ENUM ('USES', 'CAN_RUN');

-- AlterTable
ALTER TABLE "RobotSoftware" ADD COLUMN     "reason" TEXT,
ADD COLUMN     "relation" "SoftwareLinkRelation" NOT NULL DEFAULT 'USES';

-- AlterTable
ALTER TABLE "Software" ADD COLUMN     "difficulty" "SoftwareDifficulty",
ADD COLUMN     "kind" "SoftwareKind" NOT NULL DEFAULT 'SOFTWARE';

-- Entries already typed as AI models are AI models (the owner's decision 12,
-- 2026-10-16); an editor can change an entry's kind afterwards.
UPDATE "Software" SET "kind" = 'AI_MODEL' WHERE "type" = 'AI_MODEL';
