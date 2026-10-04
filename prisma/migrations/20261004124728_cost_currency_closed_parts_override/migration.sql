-- estimated_cost_eur became estimated_cost { amount, currency }: keep the
-- amount and record that existing values were in euros.
ALTER TABLE "Robot" RENAME COLUMN "estimatedCostEur" TO "estimatedCost";
ALTER TABLE "Robot" ADD COLUMN "estimatedCostCurrency" TEXT;
UPDATE "Robot" SET "estimatedCostCurrency" = 'EUR' WHERE "estimatedCost" IS NOT NULL;

-- robot.yaml closed_parts, and the database-only commercial use override.
ALTER TABLE "Robot" ADD COLUMN "closedParts" JSONB,
ADD COLUMN "commercialUseOverride" "CommercialUse",
ADD COLUMN "commercialUseNote" TEXT;
