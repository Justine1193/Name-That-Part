-- Turn on Row Level Security (RLS) for every table.
--
-- Why: Supabase automatically publishes every table in the "public" schema on
-- its web API. With RLS on and no policies, that API can read and change
-- nothing. Our own server connects as the table owner, which RLS does not
-- limit, so the app keeps working. On plain PostgreSQL (your computer, Neon)
-- this changes nothing for the app.
ALTER TABLE "categories" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "boards" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "parts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "variants" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "flows" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "_prisma_migrations" ENABLE ROW LEVEL SECURITY;
