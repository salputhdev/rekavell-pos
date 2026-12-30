-- Only the dedicated, disposable onboarding database gets these grants.
BEGIN;
DO $$ BEGIN IF current_database() <> 'rekavell_org' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
CREATE TABLE public.pos_first_business (
  subject_id text PRIMARY KEY REFERENCES public."user"(id),
  request_key uuid NOT NULL,
  tenant_id uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL DEFAULT gen_random_uuid(),
  digest text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (tenant_id,membership_id) REFERENCES pos.membership(tenant_id,id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (tenant_id,outlet_id) REFERENCES pos.outlet(tenant_id,id) DEFERRABLE INITIALLY DEFERRED
);
ALTER TABLE public.pos_first_business ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pos_first_business FORCE ROW LEVEL SECURITY;
CREATE POLICY by_subject ON public.pos_first_business USING (subject_id=nullif(current_setting('app.subject_id',true),''));
GRANT SELECT,INSERT ON public.pos_first_business TO pos_runtime;
GRANT INSERT ON pos.tenant,pos.membership,pos.outlet,pos.role_assignment,pos.onboarding_step TO pos_runtime;
COMMIT;
