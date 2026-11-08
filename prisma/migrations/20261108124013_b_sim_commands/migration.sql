-- Track B: the copy-paste simulation commands (BUILD_PLAN 2b).

-- CreateTable
CREATE TABLE "SimCommand" (
    "id" TEXT NOT NULL,
    "tool" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "label" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "sourceRepo" TEXT NOT NULL,
    "sourcePath" TEXT NOT NULL,
    "sourceCommit" TEXT NOT NULL,
    "lineStart" INTEGER NOT NULL,
    "lineEnd" INTEGER NOT NULL,
    "placeholder" TEXT,
    "checkedBy" TEXT NOT NULL,
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "approvedBy" TEXT,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SimCommand_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SimCommand_tool_status_idx" ON "SimCommand"("tool", "status");
