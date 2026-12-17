-- AlterTable: align search_queries columns with prisma/schema.prisma
ALTER TABLE "search_queries" ADD COLUMN IF NOT EXISTS "session_id" TEXT;
ALTER TABLE "search_queries" ADD COLUMN IF NOT EXISTS "normalized_query" TEXT NOT NULL DEFAULT '';
ALTER TABLE "search_queries" ADD COLUMN IF NOT EXISTS "page" INTEGER NOT NULL DEFAULT 1;
ALTER TABLE "search_queries" ADD COLUMN IF NOT EXISTS "limit" INTEGER NOT NULL DEFAULT 10;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "search_queries_normalized_query_idx" ON "search_queries"("normalized_query");
CREATE INDEX IF NOT EXISTS "search_queries_created_at_idx" ON "search_queries"("created_at");
CREATE INDEX IF NOT EXISTS "search_queries_search_mode_idx" ON "search_queries"("search_mode");
