-- CreateTable
CREATE TABLE "BuildInterest" (
    "id" TEXT NOT NULL,
    "robotId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BuildInterest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BuildInterest_userId_idx" ON "BuildInterest"("userId");

-- CreateIndex
CREATE INDEX "BuildInterest_createdAt_idx" ON "BuildInterest"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "BuildInterest_robotId_userId_key" ON "BuildInterest"("robotId", "userId");

