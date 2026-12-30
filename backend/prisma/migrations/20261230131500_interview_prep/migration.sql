-- CreateEnum
CREATE TYPE "InterviewSessionStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED');

-- CreateTable
CREATE TABLE "interview_bookmarks" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "question_id" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "interview_bookmarks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mock_interview_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT,
    "difficulty" "DifficultyLevel",
    "status" "InterviewSessionStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "question_ids" TEXT[],
    "responses" JSONB NOT NULL DEFAULT '{}',
    "total_score" INTEGER,
    "max_score" INTEGER NOT NULL,
    "score_percent" INTEGER,
    "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),

    CONSTRAINT "mock_interview_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "interview_bookmarks_user_id_idx" ON "interview_bookmarks"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "interview_bookmarks_user_id_question_id_key" ON "interview_bookmarks"("user_id", "question_id");

-- CreateIndex
CREATE INDEX "mock_interview_sessions_user_id_started_at_idx" ON "mock_interview_sessions"("user_id", "started_at");

-- CreateIndex
CREATE INDEX "mock_interview_sessions_status_idx" ON "mock_interview_sessions"("status");

-- AddForeignKey
ALTER TABLE "interview_bookmarks" ADD CONSTRAINT "interview_bookmarks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mock_interview_sessions" ADD CONSTRAINT "mock_interview_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
