-- Optional local workspace only. Keep DDS V1 untouched. Safe to repeat.
BEGIN;
DO $$ BEGIN IF current_database() <> 'rekavell_org' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
-- Business IDs only, so the worker knows where to look after a restart.
CREATE TABLE IF NOT EXISTS public.pos_notify_tenant (tenant_id uuid PRIMARY KEY REFERENCES pos.tenant(id));
GRANT SELECT,INSERT ON public.pos_notify_tenant TO pos_runtime;
GRANT INSERT ON pos.notification_job,pos.delivery_attempt TO pos_runtime;
GRANT UPDATE(state,next_attempt_at) ON pos.notification_job TO pos_runtime;
COMMIT;
