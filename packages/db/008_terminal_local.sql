-- Optional local workspace only. Keep DDS V1 untouched. Safe to repeat.
BEGIN;
DO $$ BEGIN IF current_database() <> 'rekavell_org' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
-- One row per pairing: when it opened for work and which browser tab may write.
CREATE TABLE IF NOT EXISTS pos.terminal (
 tenant_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), device_epoch_id uuid NOT NULL,
 activated_at timestamptz, writer uuid,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(), version bigint NOT NULL DEFAULT 1,
 PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,device_epoch_id), CHECK(writer IS NULL OR activated_at IS NOT NULL),
 FOREIGN KEY(tenant_id) REFERENCES pos.tenant(id),
 FOREIGN KEY(tenant_id,device_epoch_id) REFERENCES pos.device_epoch(tenant_id,id)
);
-- Logins seen on a device, so blocking a lost one also ends them.
CREATE TABLE IF NOT EXISTS pos.device_session (
 tenant_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), device_id uuid NOT NULL, membership_id uuid NOT NULL,
 session_ref text NOT NULL REFERENCES public.session(id) ON DELETE CASCADE, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,device_id,session_ref),
 FOREIGN KEY(tenant_id,device_id) REFERENCES pos.device(tenant_id,id),
 FOREIGN KEY(tenant_id,membership_id) REFERENCES pos.membership(tenant_id,id)
);
ALTER TABLE pos.terminal ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.terminal FORCE ROW LEVEL SECURITY;
ALTER TABLE pos.device_session ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.device_session FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_scope ON pos.terminal;
DROP POLICY IF EXISTS tenant_scope ON pos.device_session;
CREATE POLICY tenant_scope ON pos.terminal USING (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE POLICY tenant_scope ON pos.device_session USING (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid);
DROP TRIGGER IF EXISTS guard ON pos.terminal;
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.terminal FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
GRANT SELECT,INSERT ON pos.terminal,pos.device_session TO pos_runtime;
GRANT UPDATE(activated_at,writer) ON pos.terminal TO pos_runtime;
GRANT INSERT ON pos.register,pos.drawer,pos.device,pos.pair_token,pos.device_binding,pos.device_epoch,pos.device_cursor TO pos_runtime;
GRANT UPDATE(archived_at) ON pos.register,pos.drawer TO pos_runtime;
GRANT UPDATE(revoked_at) ON pos.device TO pos_runtime;
GRANT UPDATE(used_at,expires_at) ON pos.pair_token TO pos_runtime;
GRANT UPDATE(unpaired_at,printer_test_at) ON pos.device_binding TO pos_runtime;
GRANT UPDATE(closed_at) ON pos.device_epoch TO pos_runtime;
GRANT UPDATE(state) ON pos.offline_grant TO pos_runtime;
-- Managers and owners from before FR-DEV may set up terminals too.
UPDATE pos.role_assignment SET permissions=permissions||'["register.manage"]'
WHERE role_code IN ('manager','owner') AND revoked_at IS NULL AND NOT permissions ? 'register.manage' AND permissions ? 'document.read';
COMMIT;
