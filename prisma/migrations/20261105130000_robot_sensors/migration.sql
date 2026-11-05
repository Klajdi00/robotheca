-- Sensor tags (item 22.17, the owner's yes of 2026-11-05): two new columns
-- on Robot, nothing else changes.

-- AlterTable
ALTER TABLE "Robot" ADD COLUMN     "sensorTags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "sensors" JSONB;
