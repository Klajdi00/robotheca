-- CreateTable
CREATE TABLE "FeaturedRobot" (
    "id" TEXT NOT NULL,
    "robotId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "photoPath" TEXT NOT NULL,
    "photoRef" TEXT NOT NULL,
    "photoWidth" INTEGER NOT NULL,
    "photoHeight" INTEGER NOT NULL,
    "photoAlt" TEXT NOT NULL,
    "photoLicense" TEXT NOT NULL,
    "photoLicenseSource" TEXT NOT NULL,
    "notWeaponById" TEXT,
    "notWeaponAt" TIMESTAMP(3) NOT NULL,
    "weaponNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeaturedRobot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FeaturedRobot_robotId_key" ON "FeaturedRobot"("robotId");

-- CreateIndex
CREATE UNIQUE INDEX "FeaturedRobot_position_key" ON "FeaturedRobot"("position");

-- AddForeignKey
ALTER TABLE "FeaturedRobot" ADD CONSTRAINT "FeaturedRobot_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeaturedRobot" ADD CONSTRAINT "FeaturedRobot_notWeaponById_fkey" FOREIGN KEY ("notWeaponById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
