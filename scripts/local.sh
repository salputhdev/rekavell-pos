#!/bin/bash
set -euo pipefail
umask 077
if [ ! -e .env.localdev ]; then
  for var in PG_PASSWORD RUNTIME_PASSWORD BETTER_AUTH_SECRET; do
    echo "$var=$(openssl rand -hex 32)"
  done >.env.localdev
fi
set -a
source .env.localdev
set +a
export APP_ORIGIN=http://127.0.0.1:3100 REDIS_URL=redis://127.0.0.1:56379
export DATABASE_URL="postgres://pos_runtime:$RUNTIME_PASSWORD@127.0.0.1:55432/rekavell"
case "${1:-}" in
init|test)
  docker compose up -d --wait
  export MIGRATION_URL="postgres://postgres:$PG_PASSWORD@127.0.0.1:55432/rekavell"
  if [ "$1" = init ];then pnpm migrate;else
    file=$(mktemp)
    trap 'rm -f "$file"' EXIT
    bash tests/full.sh "$file"
    export FIXTURE_MODE=isolated
    node --import tsx tests/roles.ts tests/grants-base.txt
    node --import tsx tests/migrator.ts
    node --import tsx tests/outbox.ts
    node --import tsx tests/reset.ts
    if [[ "${DRILL:-0}" == 1 ]]; then
      bash scripts/recovery-drill.sh tests/grants-base.txt
      bash scripts/tls-drill.sh
    fi
  fi ;;
web|api|worker)
  unset PG_PASSWORD RUNTIME_PASSWORD MIGRATION_URL
  if [ "$1" != api ];then unset BETTER_AUTH_SECRET;fi
  if [ "$1" = web ];then unset DATABASE_URL REDIS_URL;fi
  exec pnpm "$1" ;;
*) echo "init | test | api | web | worker";exit 1;;
esac
