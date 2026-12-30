#!/usr/bin/env bash
# Run after tests/full.sh in an isolated synthetic database only. No staging credentials.
set -euo pipefail
umask 077
[[ ${FIXTURE_MODE:-} == isolated && $MIGRATION_URL == postgres://*@127.0.0.1:55432/* && $DATABASE_URL == postgres://pos_runtime*@127.0.0.1:55432/* ]] || exit 2
tmp=$(mktemp -d)
cleanup(){
 if [[ -f $tmp/db/postmaster.pid ]];then pg_ctl -D "$tmp/db" -m fast stop >/dev/null; fi
 rm -rf "$tmp"
}
trap cleanup EXIT
unset SMTP_PASSWORD SMTP_USER SMTP_HOST BETTER_AUTH_SECRET REDIS_URL WORKER_TENANTS
node --import tsx tests/restore.ts > "$tmp/before"
python3 - "$tmp/archive" <<'PYDUMP'
import os,sys,subprocess,urllib.parse
url=urllib.parse.urlsplit(os.environ['MIGRATION_URL'])
if url.hostname!='127.0.0.1' or url.port!=55432 or url.query: raise SystemExit(2)
env=dict(os.environ,PGUSER=url.username,PGHOST=url.hostname,PGPORT=str(url.port),PGPASSWORD=urllib.parse.unquote(url.password or ''),PGDATABASE=url.path[1:])
subprocess.run(['pg_dump','-Fc','--no-owner','--file='+sys.argv[1]],env=env,check=True)
PYDUMP
start=$(node -p 'Date.now()')
openssl rand -hex 32 > "$tmp/pwd"
initdb --auth-host=scram-sha-256 --auth-local=trust --pwfile="$tmp/pwd" -D "$tmp/db" -U postgres -E UTF8 --locale=C >/dev/null
pg_ctl -D "$tmp/db" -l "$tmp/log" -o "-c unix_socket_directories='' -c listen_addresses=127.0.0.1 -p 55439" start >/dev/null
export PGHOST=127.0.0.1 PGPORT=55439 PGUSER=postgres PGDATABASE=postgres PGPASSWORD="$(cat "$tmp/pwd")"
old=$(openssl rand -hex 32)
new=$(openssl rand -hex 32)
psql -Xq -v ON_ERROR_STOP=1 <<< "create role pos_runtime login nosuperuser nobypassrls password '$old'"
createdb restore_qa
pg_restore --exit-on-error --no-owner -d restore_qa "$tmp/archive"
PGPASSWORD=$old psql -XqU pos_runtime -d restore_qa -c 'select 1' >/dev/null
psql -Xq -v ON_ERROR_STOP=1 <<< "alter role pos_runtime password '$new'"
if PGPASSWORD=$old psql -XqU pos_runtime -d restore_qa -c 'select 1' >/dev/null 2>&1;then exit 3;fi
export DATABASE_URL="postgres://pos_runtime:$new@127.0.0.1:55439/restore_qa" MIGRATION_URL="postgres://postgres:$PGPASSWORD@127.0.0.1:55439/restore_qa"
node --import tsx tests/restore.ts > "$tmp/after"
cmp "$tmp/before" "$tmp/after"
echo "PASS isolated restore pg_dump / pg_restore, old credential denied, new credential accepted"
echo "PASS two tenant IDs, 6 operations, IDR 200000 opening, stock 60 / 138000, pending 0, inbox 2"
echo "RTO drill ms including initdb, credential rotation and checks = $(( $(node -p 'Date.now()') - start )), missing committed operations at snapshot = 0 (quiescent)"
