-- Read-only physical catalog for the exact migration.
SELECT t.relname AS table_name, i.relname AS index_name, x.indisprimary AS is_primary,
 x.indisunique AS is_unique, x.indisexclusion AS is_exclusion, pg_get_indexdef(i.oid) AS definition
FROM pg_index x JOIN pg_class t ON t.oid=x.indrelid JOIN pg_class i ON i.oid=x.indexrelid
WHERE t.relnamespace='pos'::regnamespace ORDER BY 1,2;
