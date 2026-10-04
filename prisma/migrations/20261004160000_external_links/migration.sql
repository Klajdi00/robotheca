-- robot.yaml now has external_links; the database-only bomUrl moves into it.
ALTER TABLE "Robot" ADD COLUMN "externalLinks" JSONB;
UPDATE "Robot"
SET "externalLinks" = jsonb_build_array(jsonb_build_object('type', 'bom', 'url', "bomUrl"))
WHERE "bomUrl" IS NOT NULL;
ALTER TABLE "Robot" DROP COLUMN "bomUrl";
