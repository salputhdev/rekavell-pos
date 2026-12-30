-- Return dead events to the queue after the cause is fixed. Consumers stay
-- idempotent. Run as runtime with a trusted tenant UUID via psql -v tenant=...
BEGIN;
SELECT set_config('app.tenant_id', :'tenant', true);
UPDATE pos.outbox SET state='ready', attempts=0, next_attempt_at=now()
 WHERE state='dead' AND event_type='document.created' RETURNING id;
COMMIT;
