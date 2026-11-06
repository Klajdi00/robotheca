-- An AI model's public figures on Hugging Face (layouts step 3, 2026-11-06).
ALTER TABLE "Software" ADD COLUMN     "hubFigures" JSONB,
ADD COLUMN     "hubReadAt" TIMESTAMP(3);
