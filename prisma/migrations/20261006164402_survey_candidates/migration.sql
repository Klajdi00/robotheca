-- CreateEnum
CREATE TYPE "CandidateStatus" AS ENUM ('NEW', 'QUEUED', 'IMPORTED', 'SKIPPED');

-- AlterTable
ALTER TABLE "ImportJob" ADD COLUMN     "labels" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "Robot" ADD COLUMN     "labels" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "Candidate" (
    "id" TEXT NOT NULL,
    "survey" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT,
    "license" TEXT,
    "stars" INTEGER,
    "progress" TEXT,
    "summary" TEXT,
    "notes" TEXT,
    "status" "CandidateStatus" NOT NULL DEFAULT 'NEW',
    "importJobId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Candidate_url_key" ON "Candidate"("url");

-- CreateIndex
CREATE INDEX "Candidate_survey_status_idx" ON "Candidate"("survey", "status");
