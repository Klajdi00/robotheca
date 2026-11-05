-- The weekly link check (item 22.16c, the owner's yes of 2026-11-05): a new
-- table, nothing else changes.

-- CreateTable
CREATE TABLE "LinkCheck" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "host" TEXT NOT NULL,
    "lastResult" TEXT,
    "lastStatus" INTEGER,
    "note" TEXT,
    "lastCheckedAt" TIMESTAMP(3),
    "failuresInRow" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LinkCheck_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "LinkCheck_url_key" ON "LinkCheck"("url");

-- CreateIndex
CREATE INDEX "LinkCheck_lastCheckedAt_idx" ON "LinkCheck"("lastCheckedAt");
