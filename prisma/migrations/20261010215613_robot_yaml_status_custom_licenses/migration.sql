-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('IDEA', 'IN_PROGRESS', 'BUILT', 'TESTED');

-- AlterTable
ALTER TABLE "Robot" ADD COLUMN     "customLicenses" JSONB,
ADD COLUMN     "documentationLicense" TEXT,
ADD COLUMN     "projectStatus" "ProjectStatus",
ADD COLUMN     "relatedRepos" JSONB;
