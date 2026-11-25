-- Track B: where a moved repository now answers (the scout's "already
-- known" check; the third trial of 2026-11-11: SO-ARM102 came back as new).

-- AlterTable
ALTER TABLE "RobotUpdate" ADD COLUMN "movedTo" TEXT;

-- CreateIndex
CREATE INDEX "RobotUpdate_movedTo_idx" ON "RobotUpdate"("movedTo");

-- The moves recorded before this column: the address is in the reason,
-- "The repository now answers as <address>. The page is unchanged: …".
UPDATE "RobotUpdate"
SET "movedTo" = split_part(split_part(reason, 'now answers as ', 2), '. The page', 1)
WHERE outcome = 'moved'
  AND reason LIKE '%now answers as https://github.com/%. The page%';
