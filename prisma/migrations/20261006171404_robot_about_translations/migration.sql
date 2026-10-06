-- AlterTable
ALTER TABLE "Robot" ADD COLUMN     "about" JSONB,
ADD COLUMN     "describedAt" TIMESTAMP(3),
ADD COLUMN     "guidePermission" JSONB;

-- CreateTable
CREATE TABLE "Translation" (
    "id" TEXT NOT NULL,
    "robotId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "commitSha" TEXT NOT NULL,
    "fromLanguage" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "untranslated" INTEGER NOT NULL DEFAULT 0,
    "usage" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Translation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Translation_robotId_path_key" ON "Translation"("robotId", "path");

-- AddForeignKey
ALTER TABLE "Translation" ADD CONSTRAINT "Translation_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
