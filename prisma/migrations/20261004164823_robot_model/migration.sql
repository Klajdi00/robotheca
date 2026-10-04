-- CreateEnum
CREATE TYPE "ModelKind" AS ENUM ('URDF', 'PARTS');

-- AlterTable
ALTER TABLE "Robot" ADD COLUMN     "previewOptOut" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "RobotModel" (
    "robotId" TEXT NOT NULL,
    "kind" "ModelKind" NOT NULL,
    "urdfPath" TEXT,
    "files" JSONB NOT NULL,
    "originalBytes" INTEGER NOT NULL,
    "originalsPath" TEXT NOT NULL,
    "missing" TEXT[],
    "previewGlb" BYTEA,
    "previewBytes" INTEGER,
    "previewTriangles" INTEGER,
    "converterVersion" TEXT,
    "convertedAt" TIMESTAMP(3),
    "previewNote" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RobotModel_pkey" PRIMARY KEY ("robotId")
);

-- AddForeignKey
ALTER TABLE "RobotModel" ADD CONSTRAINT "RobotModel_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
