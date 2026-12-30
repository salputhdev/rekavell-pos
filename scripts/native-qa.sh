#!/usr/bin/env bash
# Disposable, loopback-only alternative to Docker. No accounts from the host.
set -euo pipefail
umask 077
for tool in initdb pg_ctl pg_dump pg_restore psql redis-server redis-cli nginx node pnpm python3;do command -v "$tool" >/dev/null;done
tmp=$(mktemp -d)
unset ORG_LOCAL PGHOSTADDR PGSERVICE PGSERVICEFILE PGOPTIONS SMTP_HOST SMTP_USER SMTP_PASSWORD WORKER_TENANTS ENABLE_LIVE
export PGHOST=127.0.0.1 PGPORT=55432 PGUSER=postgres PGDATABASE=postgres PGPASSWORD="$(openssl rand -hex 32)"
export APP_ORIGIN=http://127.0.0.1:3100 REDIS_URL=redis://127.0.0.1:56379 FIXTURE_MODE=isolated
export BETTER_AUTH_SECRET="$(openssl rand -hex 32)"
pass=$(openssl rand -hex 32)
export MIGRATION_URL="postgres://postgres:$PGPASSWORD@127.0.0.1:55432/qa" DATABASE_URL="postgres://pos_runtime:$pass@127.0.0.1:55432/qa"
cleanup(){
 if [[ -n "${rp:-}" ]];then kill "$rp" || true;wait "$rp" || true;fi
 if [[ -f "$tmp/db/postmaster.pid" ]];then pg_ctl -D "$tmp/db" -m fast stop;fi
 rm -rf "$tmp"
}
trap cleanup EXIT
printf '%s\n' "$PGPASSWORD" > "$tmp/pwd"
initdb -D "$tmp/db" --auth-host=scram-sha-256 --auth-local=trust --pwfile="$tmp/pwd" -U postgres -E UTF8 --locale=C >/dev/null
pg_ctl -D "$tmp/db" -l "$tmp/log" -o "-c unix_socket_directories='' -c listen_addresses=127.0.0.1 -p 55432" start
redis-server --bind 127.0.0.1 --dir "$tmp" --port 56379 --save '' --appendonly no >"$tmp/redis.log" 2>&1 &
rp=$!
psql -Xq -v ON_ERROR_STOP=1 <<<"CREATE ROLE pos_runtime login nosuperuser nobypassrls password '$pass'"
kill -0 "$rp"
redis-cli -p 56379 ping |grep PONG
createdb qa_dds
psql -Xq -d qa_dds -v ON_ERROR_STOP=1 -f packages/db/001_pos.sql
PGDATABASE=qa_dds REKAVELL_TEST_DB=empty python3 tests/verify.py
createdb qa
pnpm migrate
if pnpm migrate >"$tmp/reject" 2>&1;then exit 1;fi
grep -q EMPTY_DATABASE_REQUIRED "$tmp/reject"
echo "PASS migration refused non-empty database"
export -n PGPASSWORD
bash tests/full.sh "$tmp/snapshot"
node --import tsx tests/roles.ts tests/grants-base.txt
node --import tsx tests/migrator.ts
node --import tsx tests/outbox.ts
node --import tsx tests/reset.ts
PGPASSWORD="$pass" psql -X -U pos_runtime -d qa -v ON_ERROR_STOP=1 -v tenant=80000000-0000-4000-a000-000000000001 -f ops/monitor.sql
bash scripts/recovery-drill.sh
bash scripts/tls-drill.sh
PGPASSWORD="$PGPASSWORD" createdb rekavell_org
MIGRATION_URL="${MIGRATION_URL%/*}/rekavell_org" DATABASE_URL="${DATABASE_URL%/*}/rekavell_org" bash scripts/test-org.sh
# Snapshot the completed onboarding tests with no writers, including audit + outbox.
export PGPASSWORD
org_snapshot(){
  local table
  for table in public.pos_first_business pos.tenant pos.outlet pos.membership pos.role_assignment pos.onboarding_step pos.audit_event pos.operation pos.outbox pos.sales_order pos.receipt pos.payment pos.stock_move pos.cash_move pos.session_revocation pos.staff_invitation pos.active_handle pos.report_job pos.file_grant pos.iam_file public.pos_staff_index public.pos_factor public.pos_stepup;do
    printf '%s\n' "$table"
    psql -XqAt -v ON_ERROR_STOP=1 -d "$1" -c "SELECT to_jsonb(r)::text FROM $table r ORDER BY 1"
  done
}
org_snapshot rekavell_org >"$tmp/org-before"
pg_dump -Fc -f "$tmp/org.dump" rekavell_org
createdb qa_org_restore
pg_restore --exit-on-error -d qa_org_restore "$tmp/org.dump"
org_snapshot qa_org_restore >"$tmp/org-after"
cmp "$tmp/org-before" "$tmp/org-after"
echo "PASS ORG local restore to a different database, 23 tables identical"
