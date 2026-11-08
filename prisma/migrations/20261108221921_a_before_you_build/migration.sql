-- Track A, B12 (the owner's yes of 2026-11-08): when each robot's facts
-- were read (the "Before you build" card), and "Suggest a correction".
-- CreateTable
CREATE TABLE "RobotReading" (
    "robotId" TEXT NOT NULL,
    "commit" TEXT NOT NULL,
    "readAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RobotReading_pkey" PRIMARY KEY ("robotId")
);

-- CreateTable
CREATE TABLE "CorrectionSuggestion" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "robotId" TEXT NOT NULL,
    "robotSlug" TEXT NOT NULL,
    "field" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "source" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "credit" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "decidedAt" TIMESTAMP(3),
    "decidedById" TEXT,

    CONSTRAINT "CorrectionSuggestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CorrectionSuggestion_status_createdAt_idx" ON "CorrectionSuggestion"("status", "createdAt");

-- CreateIndex
CREATE INDEX "CorrectionSuggestion_robotId_status_idx" ON "CorrectionSuggestion"("robotId", "status");

-- CreateIndex
CREATE INDEX "CorrectionSuggestion_userId_idx" ON "CorrectionSuggestion"("userId");

