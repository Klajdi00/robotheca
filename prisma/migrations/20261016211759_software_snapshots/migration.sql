-- AlterTable
ALTER TABLE "Software" ADD COLUMN     "repoCreatedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "SoftwareSnapshot" (
    "id" TEXT NOT NULL,
    "softwareId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "stars" INTEGER NOT NULL,
    "pushedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SoftwareSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SoftwareSnapshot_day_idx" ON "SoftwareSnapshot"("day");

-- CreateIndex
CREATE UNIQUE INDEX "SoftwareSnapshot_softwareId_day_key" ON "SoftwareSnapshot"("softwareId", "day");

-- AddForeignKey
ALTER TABLE "SoftwareSnapshot" ADD CONSTRAINT "SoftwareSnapshot_softwareId_fkey" FOREIGN KEY ("softwareId") REFERENCES "Software"("id") ON DELETE CASCADE ON UPDATE CASCADE;
