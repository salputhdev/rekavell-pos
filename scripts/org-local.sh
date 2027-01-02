#!/usr/bin/env bash
# Deliberately not using existing credentials or an existing 0.4.x database.
set -euo pipefail
umask 077
if [[ ! -f .env.org051 ]];then
  for name in PG_PASSWORD RUNTIME_PASSWORD BETTER_AUTH_SECRET; do
    echo "$name=$(openssl rand -hex 32)"
  done >.env.org051
fi
# Separate from every merchant payment secret. Older local files lack it.
grep -q '^PLATFORM_BILLING_SECRET=' .env.org051 || echo "PLATFORM_BILLING_SECRET=$(openssl rand -hex 32)" >>.env.org051
set -a
source .env.org051
set +a
export ORG_LOCAL=1 FIXTURE_MODE=isolated SMTP_HOST=127.0.0.1 SMTP_PORT=25251 SMTP_FROM=pos@example.test APP_ORIGIN=http://127.0.0.1:3100
export DATABASE_URL="postgres://pos_runtime:$RUNTIME_PASSWORD@127.0.0.1:55432/rekavell_org"
unset SCOPE_TENANTS ENABLE_LIVE SMTP_PASSWORD SMTP_USER
stack(){ docker compose -p rekavell-org-051 -f compose.org.yaml "$@"; }
case "${1:-start}" in
 init)
 stack up -d --wait
 MIGRATION_URL="postgres://postgres:$PG_PASSWORD@127.0.0.1:55432/rekavell_org" pnpm migrate ;;
 upgrade)
 # Adds grants, main locations, the alert index, trial subscriptions, terminals and cashier PINs. Existing local data is kept.
 stack up -d --wait
 cat packages/db/00[5-9]_*_local.sql | stack exec -T postgres psql -U postgres -Xq -v ON_ERROR_STOP=1 -d rekavell_org ;;
 start)
 stack up -d --wait
 unset PG_PASSWORD RUNTIME_PASSWORD MIGRATION_URL
 ENABLE_LIVE=1 node --import tsx apps/api/main.ts & api=$!
 env -u BETTER_AUTH_SECRET -u PLATFORM_BILLING_SECRET node --import tsx apps/worker/notify-local.ts & notify=$!
 trap 'kill "$api" "$notify" 2>/dev/null || true' EXIT
 env -u BETTER_AUTH_SECRET -u DATABASE_URL -u PLATFORM_BILLING_SECRET node node_modules/next/dist/bin/next start apps/web -H 127.0.0.1 -p 3100 ;;
 stop) stack stop ;;
 *) exit 2 ;;
esac
