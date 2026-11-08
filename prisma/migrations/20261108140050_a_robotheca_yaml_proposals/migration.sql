-- Track A (one migration): robotheca.yaml proposals (the generator on
-- /robotheca-yaml; the owner's go of 2026-11-08), kept 7 days and removed
-- with the account; and robot page views per day (the manage page's visits
-- per week, counts only).
-- CreateTable
CREATE TABLE "RobothecaYamlProposal" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "repoUrl" TEXT NOT NULL,
    "repoOwner" TEXT NOT NULL,
    "repoName" TEXT NOT NULL,
    "ref" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "commitSha" TEXT,
    "text" TEXT,
    "toFill" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "fromCreator" BOOLEAN NOT NULL DEFAULT false,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RobothecaYamlProposal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RobotViewDay" (
    "day" DATE NOT NULL,
    "slug" TEXT NOT NULL,
    "views" INTEGER NOT NULL,

    CONSTRAINT "RobotViewDay_pkey" PRIMARY KEY ("day","slug")
);

-- CreateIndex
CREATE INDEX "RobothecaYamlProposal_userId_createdAt_idx" ON "RobothecaYamlProposal"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "RobothecaYamlProposal_createdAt_idx" ON "RobothecaYamlProposal"("createdAt");

-- CreateIndex
CREATE INDEX "RobotViewDay_slug_day_idx" ON "RobotViewDay"("slug", "day");

