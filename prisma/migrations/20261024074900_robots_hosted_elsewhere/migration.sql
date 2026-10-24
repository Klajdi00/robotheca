-- CreateEnum
CREATE TYPE "RobotPlatform" AS ENUM ('GITHUB', 'OSHWHUB', 'MAKERWORLD');

-- AlterTable
ALTER TABLE "Robot" ADD COLUMN     "listing" JSONB,
ADD COLUMN     "sourcePlatform" "RobotPlatform" NOT NULL DEFAULT 'GITHUB';
