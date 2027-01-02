-- Optional local workspace only. Keep DDS V1 untouched.
-- Safe to repeat: scripts/org-local.sh upgrade applies it to an existing local database.
BEGIN;
DO $$ BEGIN IF current_database() <> 'rekavell_org' THEN RAISE EXCEPTION 'Wrong database'; END IF; END $$;
GRANT INSERT ON pos.stock_location,pos.outlet_policy TO pos_runtime;
GRANT UPDATE(cutoff,archived_at) ON pos.outlet TO pos_runtime;
GRANT UPDATE(archived_at) ON pos.stock_location TO pos_runtime;
-- Outlets registered before FR-OUT have no main location yet.
INSERT INTO pos.stock_location(tenant_id,outlet_id,code,kind)
SELECT o.tenant_id,o.id,'UTAMA','sale' FROM pos.outlet o
WHERE o.archived_at IS NULL AND NOT EXISTS
 (SELECT 1 FROM pos.stock_location l WHERE l.tenant_id=o.tenant_id AND l.outlet_id=o.id AND l.kind='sale');
COMMIT;
