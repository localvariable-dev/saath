-- 1. Postgres Full-Text Search index for Profile discovery
CREATE INDEX IF NOT EXISTS idx_profile_search_fts
  ON "Profile"
  USING GIN (
    to_tsvector(
      'simple',
      coalesce("name", '') || ' ' ||
      coalesce("nameEn", '') || ' ' ||
      coalesce("city", '') || ' ' ||
      coalesce("cityEn", '') || ' ' ||
      coalesce("hometown", '') || ' ' ||
      coalesce("profession", '') || ' ' ||
      coalesce("company", '') || ' ' ||
      coalesce("education", '') || ' ' ||
      coalesce("community", '') || ' ' ||
      coalesce("subCommunity", '') || ' ' ||
      coalesce("gotra", '')
    )
  );

-- 2. Audit Log table & triggers for Subscription, VerificationRequest, and ReportBlock
CREATE TABLE IF NOT EXISTS "AuditLog" (
  "id" BIGSERIAL PRIMARY KEY,
  "tableName" TEXT NOT NULL,
  "recordId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "oldData" JSONB,
  "newData" JSONB,
  "changedAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_log_table_time
  ON "AuditLog" ("tableName", "changedAt" DESC);

CREATE OR REPLACE FUNCTION audit_row_changes()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  rec_id TEXT;
BEGIN
  IF (TG_OP = 'DELETE') THEN
    rec_id := OLD."id"::TEXT;
    INSERT INTO "AuditLog" ("tableName", "recordId", "action", "oldData")
    VALUES (TG_TABLE_NAME, rec_id, TG_OP, to_jsonb(OLD));
    RETURN OLD;
  ELSIF (TG_OP = 'UPDATE') THEN
    rec_id := NEW."id"::TEXT;
    INSERT INTO "AuditLog" ("tableName", "recordId", "action", "oldData", "newData")
    VALUES (TG_TABLE_NAME, rec_id, TG_OP, to_jsonb(OLD), to_jsonb(NEW));
    RETURN NEW;
  ELSE
    rec_id := NEW."id"::TEXT;
    INSERT INTO "AuditLog" ("tableName", "recordId", "action", "newData")
    VALUES (TG_TABLE_NAME, rec_id, TG_OP, to_jsonb(NEW));
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_audit_subscription ON "Subscription";
CREATE TRIGGER trg_audit_subscription
  AFTER INSERT OR UPDATE OR DELETE ON "Subscription"
  FOR EACH ROW EXECUTE FUNCTION audit_row_changes();

DROP TRIGGER IF EXISTS trg_audit_verification_request ON "VerificationRequest";
CREATE TRIGGER trg_audit_verification_request
  AFTER INSERT OR UPDATE OR DELETE ON "VerificationRequest"
  FOR EACH ROW EXECUTE FUNCTION audit_row_changes();

DROP TRIGGER IF EXISTS trg_audit_report_block ON "ReportBlock";
CREATE TRIGGER trg_audit_report_block
  AFTER INSERT OR UPDATE OR DELETE ON "ReportBlock"
  FOR EACH ROW EXECUTE FUNCTION audit_row_changes();

-- 3. Moderation & Verification Admin Views for Supabase Studio
CREATE OR REPLACE VIEW "AdminPendingVerifications" AS
SELECT
  vr."id",
  vr."userId",
  u."email",
  u."phone",
  p."name",
  p."city",
  vr."kind",
  vr."documentKey",
  vr."status",
  vr."createdAt"
FROM "VerificationRequest" vr
JOIN "User" u ON u."id" = vr."userId"
LEFT JOIN "Profile" p ON p."userId" = vr."userId"
WHERE vr."status" = 'PENDING'
ORDER BY vr."createdAt" ASC;

CREATE OR REPLACE VIEW "AdminOpenReports" AS
SELECT
  rb."id",
  rb."reason",
  rb."details",
  rb."isBlocked",
  rb."createdAt",
  rb."reporterId",
  rp."name" AS "reporterName",
  rb."reportedUserId",
  tp."name" AS "reportedName",
  tu."email" AS "reportedEmail",
  tu."phone" AS "reportedPhone"
FROM "ReportBlock" rb
LEFT JOIN "Profile" rp ON rp."userId" = rb."reporterId"
LEFT JOIN "Profile" tp ON tp."userId" = rb."reportedUserId"
LEFT JOIN "User" tu ON tu."id" = rb."reportedUserId"
ORDER BY rb."createdAt" DESC;

-- 4. PostgREST + Row-Level Security (RLS) for public/shared read-only tables
ALTER TABLE "PromptTemplate" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "prompt_template_public_read" ON "PromptTemplate";
CREATE POLICY "prompt_template_public_read"
  ON "PromptTemplate"
  FOR SELECT
  USING (true);

ALTER TABLE "FamilyCardToken" ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "family_card_active_read" ON "FamilyCardToken";
CREATE POLICY "family_card_active_read"
  ON "FamilyCardToken"
  FOR SELECT
  USING ("expiresAt" > CURRENT_TIMESTAMP);

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    EXECUTE format('GRANT USAGE ON SCHEMA %I TO anon, authenticated', current_schema());
    EXECUTE format('GRANT SELECT ON TABLE %I."PromptTemplate", %I."FamilyCardToken" TO anon, authenticated', current_schema(), current_schema());
  END IF;
END
$$;
