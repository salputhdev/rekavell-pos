#!/bin/bash
# Only for the isolated, disposable compose project after one test run.
set -euo pipefail
umask 077
set -a
source .env.localdev
set +a
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export FIXTURE_MODE=isolated
snapshot(){
  DATABASE_URL="postgres://pos_runtime:$RUNTIME_PASSWORD@127.0.0.1:55432/$1" MIGRATION_URL="postgres://postgres:$PG_PASSWORD@127.0.0.1:55432/$1" node --import tsx tests/restore.ts
}
target=qa_restore_$(openssl rand -hex 6)
snapshot rekavell >"$tmp/before"
docker compose exec -T postgres pg_dump -U postgres -Fc rekavell >"$tmp/archive"
docker compose exec -T postgres createdb -U postgres "$target"
docker compose exec -T postgres pg_restore -U postgres --exit-on-error -d "$target" <"$tmp/archive"
snapshot "$target" >"$tmp/after"
cmp "$tmp/before" "$tmp/after"
echo "Snapshot cocok di $target"
