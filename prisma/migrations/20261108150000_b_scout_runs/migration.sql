-- Track B: the scout's daily runs (BUILD_PLAN 2c), for the server check's
-- alert when one fails.

-- CreateTable
CREATE TABLE "ScoutRun" (
    "id" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "ok" BOOLEAN,
    "error" TEXT,
    "report" JSONB,

    CONSTRAINT "ScoutRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ScoutRun_day_idx" ON "ScoutRun"("day");
