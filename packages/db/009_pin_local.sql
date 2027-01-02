-- Optional local workspace only. Keep DDS V1 untouched. Safe to repeat.
BEGIN;
DO $$ BEGIN IF current_database() <> 'rekavell_org' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
-- One PIN per person per device. It dies when that person's rights change.
CREATE TABLE IF NOT EXISTS pos.device_pin (
 tenant_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), device_id uuid NOT NULL, membership_id uuid NOT NULL,
 authz_version bigint NOT NULL, digest text NOT NULL, failures int NOT NULL DEFAULT 0 CHECK(failures BETWEEN 0 AND 10),
 retry_at timestamptz, set_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,device_id,membership_id),
 FOREIGN KEY(tenant_id,device_id) REFERENCES pos.device(tenant_id,id),
 FOREIGN KEY(tenant_id,membership_id) REFERENCES pos.membership(tenant_id,id)
);
ALTER TABLE pos.device_pin ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.device_pin FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_scope ON pos.device_pin;
CREATE POLICY tenant_scope ON pos.device_pin USING (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid);
-- Marks a login as opened by PIN. It only takes rights away, so every business
-- must see it: a policy per tenant would hide the limit from the other ones.
CREATE TABLE IF NOT EXISTS public.pos_pin_session (
 session_id text PRIMARY KEY REFERENCES public.session(id) ON DELETE CASCADE,
 tenant_id uuid NOT NULL, device_id uuid NOT NULL, membership_id uuid NOT NULL,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
GRANT SELECT,INSERT ON pos.device_pin,public.pos_pin_session TO pos_runtime;
GRANT UPDATE(authz_version,digest,failures,retry_at,set_at) ON pos.device_pin TO pos_runtime;
COMMIT;
