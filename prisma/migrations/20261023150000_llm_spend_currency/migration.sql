-- The spending record in the provider's own currency (the owner's decision
-- 5, 2026-10-16): every existing row was in dollars.
ALTER TABLE "LlmSpend" ADD COLUMN "amount" DOUBLE PRECISION;
ALTER TABLE "LlmSpend" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'USD';
UPDATE "LlmSpend" SET "amount" = "usd";
ALTER TABLE "LlmSpend" ALTER COLUMN "amount" SET NOT NULL;
ALTER TABLE "LlmSpend" ALTER COLUMN "usd" DROP NOT NULL;
