-- AlterTable
ALTER TABLE "Robot" ADD COLUMN     "repoCreatedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "RepoSnapshot" (
    "id" TEXT NOT NULL,
    "robotId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "stars" INTEGER NOT NULL,
    "pushedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RepoSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RepoSnapshot_day_idx" ON "RepoSnapshot"("day");

-- CreateIndex
CREATE UNIQUE INDEX "RepoSnapshot_robotId_day_key" ON "RepoSnapshot"("robotId", "day");

-- AddForeignKey
ALTER TABLE "RepoSnapshot" ADD CONSTRAINT "RepoSnapshot_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
