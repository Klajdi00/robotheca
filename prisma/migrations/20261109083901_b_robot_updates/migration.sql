-- Track B: the weekly look at a robot's repository (src/lib/updates/weekly.ts).

-- CreateTable
CREATE TABLE "RobotUpdate" (
    "id" TEXT NOT NULL,
    "robotId" TEXT NOT NULL,
    "fromCommit" TEXT NOT NULL,
    "toCommit" TEXT,
    "outcome" TEXT NOT NULL,
    "reason" TEXT,
    "importJobId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RobotUpdate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RobotUpdate_robotId_createdAt_idx" ON "RobotUpdate"("robotId", "createdAt");

-- CreateIndex
CREATE INDEX "RobotUpdate_outcome_idx" ON "RobotUpdate"("outcome");
