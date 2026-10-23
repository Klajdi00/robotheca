-- The build assistant (docs/AI_ASSISTANT.md §1.4, §1.11). pgvector is in
-- the database image since the move (deploy/compose.yaml, docker-compose.yml).
CREATE EXTENSION IF NOT EXISTS vector;

-- CreateTable
CREATE TABLE "AssistantPiece" (
    "id" TEXT NOT NULL,
    "robotId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "kind" TEXT NOT NULL,
    "heading" TEXT,
    "text" TEXT NOT NULL,
    "path" TEXT,
    "commitSha" TEXT NOT NULL,
    "language" TEXT NOT NULL,
    "translated" BOOLEAN NOT NULL DEFAULT false,
    "tokens" INTEGER NOT NULL,
    "textHash" TEXT NOT NULL,
    "embedding" halfvec(1024),
    "embeddingModel" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssistantPiece_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssistantQuestion" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "robotId" TEXT,
    "question" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "answer" TEXT,
    "citations" JSONB,
    "notInDocuments" BOOLEAN NOT NULL DEFAULT false,
    "model" TEXT,
    "fallback" JSONB,
    "answerHash" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssistantQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AssistantPiece_robotId_position_key" ON "AssistantPiece"("robotId", "position");

-- CreateIndex
CREATE INDEX "AssistantQuestion_userId_createdAt_idx" ON "AssistantQuestion"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "AssistantQuestion_createdAt_idx" ON "AssistantQuestion"("createdAt");

-- AddForeignKey
ALTER TABLE "AssistantPiece" ADD CONSTRAINT "AssistantPiece_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistantQuestion" ADD CONSTRAINT "AssistantQuestion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssistantQuestion" ADD CONSTRAINT "AssistantQuestion_robotId_fkey" FOREIGN KEY ("robotId") REFERENCES "Robot"("id") ON DELETE SET NULL ON UPDATE CASCADE;
