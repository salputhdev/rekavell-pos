-- Optional local workspace only. Keep DDS V1 untouched. Safe to repeat.
BEGIN;
DO $$ BEGIN IF current_database() <> 'rekavell_org' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
-- Rekavell staff. Only the database owner adds or removes them, never the API.
CREATE TABLE IF NOT EXISTS public.pos_operator (
 subject_id text PRIMARY KEY REFERENCES public."user"(id),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(), revoked_at timestamptz
);
-- IDs only: tells which business a ticket, request, grant or file belongs to.
CREATE TABLE IF NOT EXISTS public.pos_support_index (
 id uuid PRIMARY KEY, tenant_id uuid NOT NULL REFERENCES pos.tenant(id)
);
-- Failed requests per hour. No business, person or message.
CREATE TABLE IF NOT EXISTS public.pos_service_error (
 hour timestamptz NOT NULL, method text NOT NULL, code text NOT NULL, count bigint NOT NULL DEFAULT 1 CHECK(count>0),
 PRIMARY KEY(hour,method,code)
);
GRANT SELECT ON public.pos_operator TO pos_runtime;
GRANT SELECT,INSERT ON public.pos_support_index,public.pos_service_error TO pos_runtime;
GRANT UPDATE(count) ON public.pos_service_error TO pos_runtime;
-- What was asked, who agreed, and the one login that may use the grant.
CREATE TABLE IF NOT EXISTS pos.support_request (
 tenant_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), support_ticket_id uuid NOT NULL,
 operator_ref text NOT NULL, operator_name text NOT NULL, scope jsonb NOT NULL, minutes int NOT NULL CHECK(minutes BETWEEN 1 AND 240),
 reason text NOT NULL CHECK(btrim(reason)<>''), emergency boolean NOT NULL,
 approved boolean, decided_at timestamptz, decided_by_id uuid, approver_version bigint,
 second_ref text, second_name text, second_at timestamptz,
 access_grant_id uuid, session_ref text, ended_at timestamptz,
 reviewed_at timestamptz, reviewed_by_id uuid, review_note text,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(), version bigint NOT NULL DEFAULT 1,
 PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,access_grant_id),
 CHECK(NOT emergency OR (minutes<=60 AND scope='["diagnostics"]')),
 CHECK(second_ref IS NULL OR (emergency AND second_ref<>operator_ref)),
 CHECK(approved IS NULL OR (decided_by_id IS NOT NULL AND approver_version IS NOT NULL)),
 CHECK(access_grant_id IS NULL OR (approved IS TRUE AND session_ref IS NOT NULL AND (NOT emergency OR second_ref IS NOT NULL))),
 FOREIGN KEY(tenant_id) REFERENCES pos.tenant(id),
 FOREIGN KEY(tenant_id,support_ticket_id) REFERENCES pos.support_ticket(tenant_id,id),
 FOREIGN KEY(tenant_id,access_grant_id) REFERENCES pos.access_grant(tenant_id,id),
 FOREIGN KEY(tenant_id,decided_by_id) REFERENCES pos.membership(tenant_id,id),
 FOREIGN KEY(tenant_id,reviewed_by_id) REFERENCES pos.membership(tenant_id,id)
);
CREATE INDEX IF NOT EXISTS ix_support_request_ticket ON pos.support_request(tenant_id,support_ticket_id);
-- Diagnostic files. The content goes when the grant ends.
CREATE TABLE IF NOT EXISTS pos.support_file (
 tenant_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), access_grant_id uuid NOT NULL,
 kind text NOT NULL, state text NOT NULL CHECK(state IN ('queued','ready','expired')), content jsonb,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(), version bigint NOT NULL DEFAULT 1,
 PRIMARY KEY(tenant_id,id), CHECK((state='ready')=(content IS NOT NULL)),
 FOREIGN KEY(tenant_id) REFERENCES pos.tenant(id),
 FOREIGN KEY(tenant_id,access_grant_id) REFERENCES pos.access_grant(tenant_id,id)
);
ALTER TABLE pos.support_request ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.support_request FORCE ROW LEVEL SECURITY;
ALTER TABLE pos.support_file ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.support_file FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_scope ON pos.support_request;
DROP POLICY IF EXISTS tenant_scope ON pos.support_file;
CREATE POLICY tenant_scope ON pos.support_request USING (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE POLICY tenant_scope ON pos.support_file USING (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid);
DROP TRIGGER IF EXISTS guard ON pos.support_request;
DROP TRIGGER IF EXISTS guard ON pos.support_file;
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.support_request FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.support_file FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
GRANT SELECT,INSERT ON pos.support_request,pos.support_file TO pos_runtime;
GRANT INSERT ON pos.support_ticket,pos.access_grant,pos.access_audit TO pos_runtime;
GRANT UPDATE(state) ON pos.support_ticket TO pos_runtime;
GRANT UPDATE(revoked_at) ON pos.access_grant TO pos_runtime;
GRANT UPDATE(approved,decided_at,decided_by_id,approver_version,second_ref,second_name,second_at,access_grant_id,session_ref,ended_at,reviewed_at,reviewed_by_id,review_note) ON pos.support_request TO pos_runtime;
GRANT UPDATE(state,content) ON pos.support_file TO pos_runtime;
COMMIT;
