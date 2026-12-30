-- Optional local workspace only. Keep DDS V1 untouched.
BEGIN;
DO $$ BEGIN IF current_database() <> 'rekavell_org' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
CREATE TABLE public.pos_staff_index (
 subject_id text NOT NULL REFERENCES public."user"(id),
 tenant_id uuid NOT NULL REFERENCES pos.tenant(id),
 PRIMARY KEY(subject_id,tenant_id)
);
ALTER TABLE public.pos_staff_index ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_staff_index FORCE ROW LEVEL SECURITY;
CREATE POLICY own_index ON public.pos_staff_index USING (subject_id=nullif(current_setting('app.subject_id',true),''));
GRANT SELECT,INSERT ON public.pos_staff_index TO pos_runtime;
CREATE TABLE public.pos_factor (
 subject_id text PRIMARY KEY REFERENCES public."user"(id),
 backup_digest text, secret_box text, pending_until timestamptz, confirmed boolean NOT NULL DEFAULT false,
 last_counter bigint, failures int NOT NULL DEFAULT 0, retry_at timestamptz
);
CREATE TABLE public.pos_stepup (
 subject_id text NOT NULL REFERENCES public."user"(id),
 session_id text PRIMARY KEY REFERENCES public.session(id) ON DELETE CASCADE,
 expires_at timestamptz NOT NULL
);
ALTER TABLE public.pos_factor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_factor FORCE ROW LEVEL SECURITY;
CREATE POLICY own_factor ON public.pos_factor USING (subject_id=nullif(current_setting('app.subject_id',true),''));
ALTER TABLE public.pos_stepup ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_stepup FORCE ROW LEVEL SECURITY;
CREATE POLICY own_stepup ON public.pos_stepup USING (subject_id=nullif(current_setting('app.subject_id',true),''));
GRANT SELECT,INSERT,UPDATE ON public.pos_factor,public.pos_stepup TO pos_runtime;
CREATE TABLE pos.staff_invitation (
 tenant_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), email text NOT NULL,
 outlet_id uuid NOT NULL, role_code text NOT NULL CHECK(role_code IN ('manager','cashier')),
 issuer_id uuid NOT NULL, issuer_version bigint NOT NULL, digest text NOT NULL,
 expires_at timestamptz NOT NULL, consumed_at timestamptz, cancelled_at timestamptz,
 PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,digest),
 FOREIGN KEY(tenant_id,issuer_id) REFERENCES pos.membership(tenant_id,id),
 FOREIGN KEY(tenant_id,outlet_id) REFERENCES pos.outlet(tenant_id,id)
);
CREATE UNIQUE INDEX one_pending ON pos.staff_invitation(tenant_id,email) WHERE consumed_at IS NULL AND cancelled_at IS NULL;
CREATE TABLE pos.active_handle (
 tenant_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(),
 session_ref text NOT NULL REFERENCES public.session(id) ON DELETE CASCADE, membership_id uuid NOT NULL,
 PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,session_ref),
 FOREIGN KEY(tenant_id,membership_id) REFERENCES pos.membership(tenant_id,id)
);
ALTER TABLE pos.staff_invitation ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.staff_invitation FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.staff_invitation USING (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.active_handle ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.active_handle FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.active_handle USING (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid);
GRANT SELECT,INSERT ON pos.staff_invitation,pos.active_handle TO pos_runtime;
GRANT UPDATE(consumed_at,cancelled_at) ON pos.staff_invitation TO pos_runtime;
GRANT UPDATE(authz_version) ON pos.membership TO pos_runtime;
GRANT UPDATE(revoked_at) ON pos.role_assignment,pos.file_grant TO pos_runtime;
GRANT UPDATE(state,file_key) ON pos.report_job TO pos_runtime;
GRANT INSERT ON pos.session_revocation TO pos_runtime;
CREATE TABLE pos.iam_file(tenant_id uuid NOT NULL,job_id uuid NOT NULL,content jsonb NOT NULL,PRIMARY KEY(tenant_id,job_id),FOREIGN KEY(tenant_id,job_id) REFERENCES pos.report_job(tenant_id,id));
ALTER TABLE pos.iam_file ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.iam_file FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.iam_file USING (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid);
GRANT SELECT,INSERT ON pos.iam_file,pos.file_grant TO pos_runtime;
COMMIT;
