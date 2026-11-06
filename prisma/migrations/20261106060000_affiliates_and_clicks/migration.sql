-- Robotheca as a professional site (the owner, 2026-11-06): shops'
-- affiliate codes, ready but switched off (all empty), and outbound click
-- totals (counts only). Two new tables, nothing else changes.

-- CreateTable
CREATE TABLE "AffiliateCode" (
    "id" TEXT NOT NULL,
    "shop" TEXT NOT NULL,
    "hosts" TEXT[],
    "kind" TEXT NOT NULL,
    "param" TEXT,
    "value" TEXT,
    "template" TEXT,
    "updatedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AffiliateCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OutboundClickDay" (
    "day" DATE NOT NULL,
    "host" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "OutboundClickDay_pkey" PRIMARY KEY ("day","host")
);

-- CreateIndex
CREATE UNIQUE INDEX "AffiliateCode_shop_key" ON "AffiliateCode"("shop");

-- CreateIndex
CREATE INDEX "OutboundClickDay_host_idx" ON "OutboundClickDay"("host");
