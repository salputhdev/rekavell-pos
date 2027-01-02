-- Optional local workspace only. Keep DDS V1 untouched. Safe to repeat.
BEGIN;
DO $$ BEGIN IF current_database() <> 'rekavell_org' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
-- Platform price list. A new price is a new revision, old invoices keep theirs.
CREATE TABLE IF NOT EXISTS public.pos_plan (
 code text NOT NULL CHECK(btrim(code)<>''), revision int NOT NULL CHECK(revision>0), name text NOT NULL,
 price bigint NOT NULL CHECK(price>=0), outlets int NOT NULL CHECK(outlets>0), registers int NOT NULL CHECK(registers>0),
 profiles int CHECK(profiles>0), trial_days int CHECK(trial_days>0), grace_days int NOT NULL CHECK(grace_days>=0),
 effective_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(code,revision)
);
INSERT INTO public.pos_plan(code,revision,name,price,outlets,registers,profiles,trial_days,grace_days) VALUES
 ('trial',1,'Uji coba',0,10,10,NULL,14,7),
 ('starter',1,'Starter',59000,1,1,1,NULL,7),
 ('business',1,'Business',129000,1,3,NULL,NULL,7),
 ('professional',1,'Professional',249000,2,6,NULL,NULL,7)
ON CONFLICT DO NOTHING;
GRANT SELECT ON public.pos_plan TO pos_runtime;
-- What one invoice buys: plan, limits and outlets to archive, fixed when it is issued.
CREATE TABLE IF NOT EXISTS pos.platform_invoice_term (
 tenant_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), invoice_id uuid NOT NULL,
 kind text NOT NULL CHECK(kind IN ('start','renew','upgrade','downgrade')), plan_code text NOT NULL, plan_revision int NOT NULL,
 limits jsonb NOT NULL, release jsonb NOT NULL DEFAULT '[]', period_from timestamptz, period_to timestamptz, applied_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(), version bigint NOT NULL DEFAULT 1,
 PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,invoice_id), CHECK(period_to>period_from),
 FOREIGN KEY(tenant_id) REFERENCES pos.tenant(id),
 FOREIGN KEY(tenant_id,invoice_id) REFERENCES pos.platform_invoice(tenant_id,id),
 FOREIGN KEY(plan_code,plan_revision) REFERENCES public.pos_plan(code,revision)
);
-- Verified platform payments. Never shared with the store's own QRIS callbacks.
CREATE TABLE IF NOT EXISTS pos.platform_inbox (
 tenant_id uuid NOT NULL, id uuid NOT NULL DEFAULT gen_random_uuid(), invoice_id uuid NOT NULL,
 event_ref text NOT NULL, provider_ref text NOT NULL, digest text NOT NULL, amount bigint NOT NULL,
 outcome text NOT NULL CHECK(outcome IN ('paid','repeated','review')), created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(tenant_id,id), UNIQUE(tenant_id,event_ref),
 FOREIGN KEY(tenant_id) REFERENCES pos.tenant(id),
 FOREIGN KEY(tenant_id,invoice_id) REFERENCES pos.platform_invoice(tenant_id,id)
);
ALTER TABLE pos.platform_invoice_term ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.platform_invoice_term FORCE ROW LEVEL SECURITY;
ALTER TABLE pos.platform_inbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.platform_inbox FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_scope ON pos.platform_invoice_term;
DROP POLICY IF EXISTS tenant_scope ON pos.platform_inbox;
CREATE POLICY tenant_scope ON pos.platform_invoice_term USING (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE POLICY tenant_scope ON pos.platform_inbox USING (tenant_id=nullif(current_setting('app.tenant_id',true),'')::uuid);
DROP TRIGGER IF EXISTS guard ON pos.platform_invoice_term;
DROP TRIGGER IF EXISTS guard ON pos.platform_inbox;
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.platform_invoice_term FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.platform_inbox FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
GRANT SELECT,INSERT ON pos.platform_invoice_term,pos.platform_inbox TO pos_runtime;
GRANT INSERT ON pos.subscription,pos.platform_invoice,pos.entitlement,pos.quota_usage TO pos_runtime;
GRANT UPDATE(plan_code,state,starts_at,ends_at,next_plan,change_at) ON pos.subscription TO pos_runtime;
GRANT UPDATE(state,paid_at,provider_ref) ON pos.platform_invoice TO pos_runtime;
GRANT UPDATE(period_from,period_to,applied_at) ON pos.platform_invoice_term TO pos_runtime;
GRANT UPDATE(quota,enabled) ON pos.entitlement TO pos_runtime;
GRANT UPDATE(used) ON pos.quota_usage TO pos_runtime;
-- Businesses registered before FR-BIL start their trial now.
INSERT INTO pos.subscription(tenant_id,plan_code,state,starts_at,ends_at)
SELECT t.id,p.code,'trial',now(),now()+p.trial_days*interval '1 day' FROM pos.tenant t JOIN public.pos_plan p ON p.code='trial' AND p.revision=1
WHERE t.state IN ('trial','active') AND NOT EXISTS(SELECT 1 FROM pos.subscription s WHERE s.tenant_id=t.id);
INSERT INTO pos.entitlement(tenant_id,subscription_id,feature_code,quota,enabled)
SELECT s.tenant_id,s.id,v.code,v.quota,true FROM pos.subscription s JOIN public.pos_plan p ON p.code=s.plan_code AND p.revision=1
CROSS JOIN LATERAL (VALUES('outlets',p.outlets),('registers',p.registers),('profiles',p.profiles)) v(code,quota)
WHERE s.state='trial' ON CONFLICT DO NOTHING;
INSERT INTO public.pos_notify_tenant(tenant_id) SELECT tenant_id FROM pos.subscription ON CONFLICT DO NOTHING;
COMMIT;
