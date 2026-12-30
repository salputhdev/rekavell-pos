-- Run as runtime with a trusted tenant UUID via psql -v tenant=...
BEGIN READ ONLY;
SELECT set_config('app.tenant_id', :'tenant', true);
SELECT count(*) FILTER (WHERE state<>'sent') AS outstanding,
       coalesce(max(extract(epoch FROM now()-o.created_at)) FILTER(WHERE state<>'sent'),0) AS oldest_seconds,
       count(*) FILTER (WHERE state='sent' AND i.outbox_id IS NULL) AS missing_receipts
FROM pos.outbox o LEFT JOIN pos.consumer_inbox i ON (i.tenant_id=o.tenant_id AND i.outbox_id=o.id AND i.consumer='document-index')
WHERE o.event_type='document.created';
COMMIT;
