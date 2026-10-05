-- AlterTable
ALTER TABLE "ImportJob" ADD COLUMN     "localOnly" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Robot" ADD COLUMN     "localOnly" BOOLEAN NOT NULL DEFAULT false;
