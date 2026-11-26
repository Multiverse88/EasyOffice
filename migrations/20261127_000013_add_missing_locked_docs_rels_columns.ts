import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// payload_locked_documents_rels was missing join columns for three
// collections (artikel, kategori, nomor-whatsapp) whose tables already
// exist in production but were never recorded by a tracked migration —
// they predate this project's migration history. This adds only the
// missing columns/indexes/FKs, mirroring the existing kantor_id column,
// without touching any already-existing table.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "artikel_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "kategori_id" integer;
    ALTER TABLE "payload_locked_documents_rels" ADD COLUMN IF NOT EXISTS "nomor_whatsapp_id" integer;
  `)
  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_artikel_fk" FOREIGN KEY ("artikel_id") REFERENCES "artikel"("id") ON DELETE CASCADE;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_kategori_fk" FOREIGN KEY ("kategori_id") REFERENCES "kategori"("id") ON DELETE CASCADE;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
    DO $$ BEGIN
      ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_nomor_whatsapp_fk" FOREIGN KEY ("nomor_whatsapp_id") REFERENCES "nomor_whatsapp"("id") ON DELETE CASCADE;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_artikel_id_idx" ON "payload_locked_documents_rels" USING btree ("artikel_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_kategori_id_idx" ON "payload_locked_documents_rels" USING btree ("kategori_id");
    CREATE INDEX IF NOT EXISTS "payload_locked_documents_rels_nomor_whatsapp_id_idx" ON "payload_locked_documents_rels" USING btree ("nomor_whatsapp_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_artikel_fk";
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_kategori_fk";
    ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_nomor_whatsapp_fk";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "artikel_id";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "kategori_id";
    ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "nomor_whatsapp_id";
  `)
}
