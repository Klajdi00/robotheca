-- CreateEnum
CREATE TYPE "PhotoVideoOutcome" AS ENUM ('VIDEO', 'KEPT');

-- CreateTable
CREATE TABLE "PhotoVideo" (
    "id" TEXT NOT NULL,
    "src" TEXT NOT NULL,
    "outcome" "PhotoVideoOutcome" NOT NULL,
    "reason" TEXT,
    "hash" TEXT,
    "mp4" BYTEA,
    "poster" BYTEA,
    "width" INTEGER,
    "height" INTEGER,
    "loop" BOOLEAN NOT NULL DEFAULT true,
    "gifBytes" INTEGER NOT NULL,
    "mp4Bytes" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PhotoVideo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PhotoVideo_src_key" ON "PhotoVideo"("src");

-- CreateIndex
CREATE UNIQUE INDEX "PhotoVideo_hash_key" ON "PhotoVideo"("hash");
