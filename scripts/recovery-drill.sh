#!/usr/bin/env bash
# Restore one synthetic database into a second, empty cluster and prove that it
# is complete, isolated and silent. Stop every writer first. Never use staging.
# Usage: recovery-drill.sh <expected-grants>   (DRILL_DOCKER=1 for Compose)
set -euo pipefail
umask 077
[[ ${FIXTURE_MODE:-} == isolated && $MIGRATION_URL == postgres://postgres:*@127.0.0.1:55432/* && $DATABASE_URL == postgres://pos_runtime:*@127.0.0.1:55432/* ]] || exit 2
grants=$1
name=${MIGRATION_URL##*/}
[[ $name =~ ^[a-z_]+$ ]] || exit 2
tmp=$(mktemp -d)
box=
cleanup(){
  if [[ -n $box ]];then docker rm -fv "$box" >/dev/null; fi
  if [[ -f $tmp/db/postmaster.pid ]];then pg_ctl -D "$tmp/db" -m fast stop >/dev/null; fi
  rm -rf "$tmp"
}
trap cleanup EXIT
unset SMTP_PASSWORD SMTP_USER SMTP_HOST BETTER_AUTH_SECRET REDIS_URL WORKER_TENANTS ORG_LOCAL ENABLE_LIVE PGOPTIONS
admin=$(openssl rand -hex 32)
old=$(openssl rand -hex 32)
new=$(openssl rand -hex 32)
source_pwd=${MIGRATION_URL#postgres://postgres:}
source_pwd=${source_pwd%%@*}
rw='-c default_transaction_read_only=off'
if [[ ${DRILL_DOCKER:-} == 1 ]];then
  src(){ docker compose --env-file .env.localdev exec -T postgres env PGUSER=postgres "$@"; }
  dst(){ docker exec -i -e PGOPTIONS -e PGPASSWORD -e PGUSER="${PGUSER:-postgres}" -e PGHOST=127.0.0.1 "$box" "$@"; }
else
  src(){ env PGHOST=127.0.0.1 PGPORT=55432 PGUSER=postgres PGPASSWORD="$source_pwd" "$@"; }
  dst(){ env PGHOST=127.0.0.1 PGPORT=55439 PGUSER="${PGUSER:-postgres}" "$@"; }
fi
unset PGUSER
export PGPASSWORD=$admin
# Full logical dump: schema, owners, grants, policies, triggers and every row.
# The \restrict token is random in each dump. Rows are sorted inside each table:
# a restore may fill free space left in an earlier page, so order is not data.
text(){ python3 -I -c '
import sys
rows=None
for line in sys.stdin.buffer:
    if rows is not None:
        if line==b"\\.\n":
            sys.stdout.buffer.writelines(sorted(rows)+[line]);rows=None
        else: rows.append(line)
    elif not line.startswith((b"\\restrict ",b"\\unrestrict ")):
        sys.stdout.buffer.write(line)
        if line.startswith(b"COPY ") and line.endswith(b"FROM stdin;\n"): rows=[]
assert rows is None
'; }
src pg_dump "$name" | text >"$tmp/before"
src pg_dump -Fc "$name" >"$tmp/archive"
start=$(node -p 'Date.now()')
if [[ ${DRILL_DOCKER:-} == 1 ]];then
  # The image trusts loopback by default, which would hide a failed rotation.
  box=$(POSTGRES_PASSWORD=$admin docker run -d -e POSTGRES_PASSWORD -e POSTGRES_INITDB_ARGS=--auth-host=scram-sha-256 -p 127.0.0.1:55439:5432 postgres:17)
  for _ in {1..60};do if dst pg_isready -q;then break;fi;sleep .5;done
else
  printf '%s\n' "$admin" >"$tmp/pwd"
  initdb --auth-host=scram-sha-256 --auth-local=trust --pwfile="$tmp/pwd" -D "$tmp/db" -U postgres -E UTF8 --locale=C >/dev/null
  pg_ctl -D "$tmp/db" -l "$tmp/log" -o "-c unix_socket_directories='' -c listen_addresses=127.0.0.1 -p 55439" start >/dev/null
fi
dst psql -Xq -v ON_ERROR_STOP=1 <<<"create role pos_runtime login nosuperuser nobypassrls password '$old'"
# An incomplete archive must fail loudly.
head -c $(( $(wc -c <"$tmp/archive") / 2 )) "$tmp/archive" >"$tmp/half"
dst createdb broken
if dst pg_restore --exit-on-error -d broken <"$tmp/half" >/dev/null 2>&1;then echo "Truncated archive accepted";exit 3;fi
dst dropdb broken
# Mark the copy before any row arrives. API and worker refuse to start on it.
dst createdb "$name"
dst psql -Xq -v ON_ERROR_STOP=1 <<<"alter database $name set default_transaction_read_only=on"
PGOPTIONS=$rw dst pg_restore --exit-on-error -d "$name" <"$tmp/archive"
dst pg_dump "$name" | text >"$tmp/after"
cmp "$tmp/before" "$tmp/after"
restored=$(( $(node -p 'Date.now()') - start ))
read -r tables filled rows < <(awk '/^COPY /{t++;n=0;c=1;next} c&&/^\\\.$/{if(n)f++;r+=n;c=0;next} c{n++} END{print t,f,r}' "$tmp/after")
(( tables >= 142 && rows > 0 ))
echo "PASS $name restored to a separate cluster: schema, owners, grants and $tables tables identical ($filled with data, $rows rows)"
echo "PASS truncated archive refused"
as(){ PGUSER=pos_runtime PGPASSWORD=$1 dst psql -Xq -d "$name" -c 'select 1' >/dev/null 2>&1; }
as "$old"
dst psql -Xq -v ON_ERROR_STOP=1 <<<"set default_transaction_read_only=off;alter role pos_runtime password '$new'"
if as "$old";then echo "Old credential accepted";exit 3;fi
as "$new"
echo "PASS old credential denied, new credential accepted"
export DATABASE_URL="postgres://pos_runtime:$new@127.0.0.1:55439/$name" MIGRATION_URL="postgres://postgres:$admin@127.0.0.1:55439/$name"
unset PGPASSWORD
node --import tsx tests/recovery.ts
PGOPTIONS=$rw node --import tsx tests/roles.ts "$grants"
if [[ $grants == tests/grants-base.txt ]];then PGOPTIONS=$rw node --import tsx tests/restore.ts >/dev/null;echo "PASS sample ledger: 6 operations, cash 200000, stock 60 / 138000, pending 0, inbox 2";fi
PGPASSWORD=$admin dst pg_dump "$name" | text | cmp "$tmp/before" -
echo "PASS copy unchanged after every check"
echo "Restore and comparison $restored ms, all checks $(( $(node -p 'Date.now()') - start )) ms. Writers were stopped, so this does not measure RPO."
