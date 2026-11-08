-- robotheca.yaml proposals (track A, the generator on /robotheca-yaml; the
-- owner's go of 2026-11-08). Kept 7 days, removed with the account.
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

-- CreateIndex
CREATE INDEX "RobothecaYamlProposal_userId_createdAt_idx" ON "RobothecaYamlProposal"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "RobothecaYamlProposal_createdAt_idx" ON "RobothecaYamlProposal"("createdAt");

