-- Track C, brief 4: the RBT number (the owner's rule of 2026-11-11).
-- The column, unique; and the counter new publications draw from, which
-- only goes up, so a number is never reused. No number is written here:
-- the lead numbers the robots already live with scripts/rbt-numbers.ts
-- after a backup, which also moves the counter past the highest number.

-- AlterTable
ALTER TABLE "Robot" ADD COLUMN "rbtNumber" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "Robot_rbtNumber_key" ON "Robot"("rbtNumber");

-- The counter (not in schema.prisma: Prisma does not model sequences).
CREATE SEQUENCE "robot_rbt_seq" AS INTEGER START WITH 1 MINVALUE 1 NO CYCLE;
