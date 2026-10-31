-- Favourites (docs/ACCOUNTS_PLAN.md a, the owner's yes of 2026-10-30): the
-- unused Star table becomes Favourite, kept with any rows it has (none on
-- the live site, read 2026-10-30), and can also hold a software entry or
-- an AI model. Nothing is dropped but the old two-column primary key, which
-- the unique index on (userId, robotId) replaces.

-- RenameTable, and what Prisma names after the table
ALTER TABLE "Star" RENAME TO "Favourite";
ALTER TABLE "Favourite" RENAME CONSTRAINT "Star_userId_fkey" TO "Favourite_userId_fkey";
ALTER TABLE "Favourite" RENAME CONSTRAINT "Star_robotId_fkey" TO "Favourite_robotId_fkey";
ALTER INDEX "Star_robotId_idx" RENAME TO "Favourite_robotId_idx";

-- An id of its own: a favourite is now a robot or a software entry
ALTER TABLE "Favourite" ADD COLUMN "id" TEXT;
UPDATE "Favourite" SET "id" = gen_random_uuid()::text;
ALTER TABLE "Favourite" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "Favourite" DROP CONSTRAINT "Star_pkey";
ALTER TABLE "Favourite" ADD CONSTRAINT "Favourite_pkey" PRIMARY KEY ("id");

-- A robot or a software entry, exactly one
ALTER TABLE "Favourite" ALTER COLUMN "robotId" DROP NOT NULL;
ALTER TABLE "Favourite" ADD COLUMN "softwareId" TEXT;
ALTER TABLE "Favourite" ADD CONSTRAINT "Favourite_one_target" CHECK (("robotId" IS NULL) <> ("softwareId" IS NULL));

-- CreateIndex
CREATE UNIQUE INDEX "Favourite_userId_robotId_key" ON "Favourite"("userId", "robotId");

-- CreateIndex
CREATE UNIQUE INDEX "Favourite_userId_softwareId_key" ON "Favourite"("userId", "softwareId");

-- CreateIndex
CREATE INDEX "Favourite_softwareId_idx" ON "Favourite"("softwareId");

-- AddForeignKey
ALTER TABLE "Favourite" ADD CONSTRAINT "Favourite_softwareId_fkey" FOREIGN KEY ("softwareId") REFERENCES "Software"("id") ON DELETE CASCADE ON UPDATE CASCADE;
