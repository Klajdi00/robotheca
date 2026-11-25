-- CreateTable
CREATE TABLE "RobotFolder" (
    "robotId" TEXT NOT NULL,
    "repo" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RobotFolder_pkey" PRIMARY KEY ("robotId")
);

-- CreateTable
CREATE TABLE "ImportJobFolder" (
    "importJobId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ImportJobFolder_pkey" PRIMARY KEY ("importJobId")
);

-- CreateIndex
CREATE INDEX "RobotFolder_repo_idx" ON "RobotFolder"("repo");

-- CreateIndex
CREATE UNIQUE INDEX "RobotFolder_repo_path_key" ON "RobotFolder"("repo", "path");

