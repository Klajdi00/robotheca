-- CreateTable
CREATE TABLE "OwnedParts" (
    "userId" TEXT NOT NULL,
    "parts" JSONB NOT NULL,
    "tools" TEXT[],
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OwnedParts_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "OwnedParts" ADD CONSTRAINT "OwnedParts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
