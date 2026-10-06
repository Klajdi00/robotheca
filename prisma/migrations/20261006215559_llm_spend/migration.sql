-- CreateTable
CREATE TABLE "LlmSpend" (
    "id" TEXT NOT NULL,
    "scope" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "robotId" TEXT,
    "importJobId" TEXT,
    "model" TEXT NOT NULL,
    "inputTokens" INTEGER NOT NULL,
    "outputTokens" INTEGER NOT NULL,
    "usd" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LlmSpend_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LlmSpend_scope_createdAt_idx" ON "LlmSpend"("scope", "createdAt");
