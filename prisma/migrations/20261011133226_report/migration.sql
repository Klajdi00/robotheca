-- CreateEnum
CREATE TYPE "ReportReason" AS ENUM ('COPYRIGHT', 'PRIVACY', 'DANGEROUS', 'MALWARE', 'FRAUD', 'CHILD_ABUSE', 'OTHER_ILLEGAL', 'TERMS');

-- CreateEnum
CREATE TYPE "ReportStatus" AS ENUM ('NEW', 'DECIDED');

-- CreateTable
CREATE TABLE "Report" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "robotId" TEXT,
    "robotSlug" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "location" TEXT,
    "reason" "ReportReason" NOT NULL,
    "explanation" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "userId" TEXT,
    "receiptSentAt" TIMESTAMP(3),
    "status" "ReportStatus" NOT NULL DEFAULT 'NEW',

    CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Report_status_createdAt_idx" ON "Report"("status", "createdAt");

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Report" ADD CONSTRAINT "Report_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
