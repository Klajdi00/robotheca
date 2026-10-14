-- CreateEnum
CREATE TYPE "SoftwareStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateEnum
CREATE TYPE "SoftwareCategory" AS ENUM ('MIDDLEWARE', 'NAVIGATION_MAPPING', 'PERCEPTION', 'SIMULATORS', 'CARS', 'ARMS_INDUSTRY', 'HUMANOIDS_LEARNING', 'DRONES_BOATS', 'MICROCONTROLLERS');

-- CreateEnum
CREATE TYPE "SoftwareType" AS ENUM ('FRAMEWORK', 'LIBRARY', 'FIRMWARE', 'SIMULATOR', 'DRIVER_SDK', 'AI_MODEL', 'TOOL');

-- CreateEnum
CREATE TYPE "SoftwareRole" AS ENUM ('BUILDABLE_HARDWARE', 'REFERENCE_STACK', 'MODULE');

-- CreateEnum
CREATE TYPE "SoftwarePlatform" AS ENUM ('GITHUB', 'GITEE', 'GITLAB', 'ATOMGIT', 'OTHER');

-- CreateEnum
CREATE TYPE "SoftwareLinkSource" AS ENUM ('CREATOR', 'FOUND', 'EDITORIAL');

-- CreateTable
CREATE TABLE "Software" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "SoftwareStatus" NOT NULL DEFAULT 'DRAFT',
    "name" TEXT NOT NULL,
    "originalName" TEXT,
    "summary" TEXT,
    "about" JSONB,
    "category" "SoftwareCategory" NOT NULL,
    "type" "SoftwareType" NOT NULL,
    "role" "SoftwareRole",
    "organisation" TEXT,
    "country" TEXT,
    "sourceUrl" TEXT NOT NULL,
    "platform" "SoftwarePlatform" NOT NULL,
    "relatedRepos" JSONB,
    "sourceRef" TEXT,
    "codeLicense" TEXT,
    "weightsLicense" TEXT,
    "weightsSource" TEXT,
    "assetsLicense" TEXT,
    "closedParts" JSONB,
    "licenseSources" JSONB,
    "commercialUse" "CommercialUse",
    "commercialUseOverride" "CommercialUse",
    "commercialUseNote" TEXT,
    "lastCommitAt" TIMESTAMP(3),
    "defaultBranch" TEXT,
    "latestRelease" JSONB,
    "archived" BOOLEAN NOT NULL DEFAULT false,
    "discontinued" JSONB,
    "movedTo" TEXT,
    "stars" INTEGER,
    "starsAt" TIMESTAMP(3),
    "checkedAt" TIMESTAMP(3),
    "checkError" TEXT,
    "checkedByHandAt" TIMESTAMP(3),
    "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "survey" JSONB,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Software_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RobotSoftware" (
    "id" TEXT NOT NULL,
    "robotId" TEXT NOT NULL,
    "softwareId" TEXT NOT NULL,
    "source" "SoftwareLinkSource" NOT NULL,
    "evidence" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RobotSoftware_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Software_slug_key" ON "Software"("slug");

-- CreateIndex
CREATE INDEX "Software_status_category_idx" ON "Software"("status", "category");

-- CreateIndex
CREATE INDEX "RobotSoftware_softwareId_idx" ON "RobotSoftware"("softwareId");

-- CreateIndex
CREATE UNIQUE INDEX "RobotSoftware_robotId_softwareId_key" ON "RobotSoftware"("robotId", "softwareId");

-- AddForeignKey
ALTER TABLE "RobotSoftware" ADD CONSTRAINT "RobotSoftware_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RobotSoftware" ADD CONSTRAINT "RobotSoftware_softwareId_fkey" FOREIGN KEY ("softwareId") REFERENCES "Software"("id") ON DELETE CASCADE ON UPDATE CASCADE;
