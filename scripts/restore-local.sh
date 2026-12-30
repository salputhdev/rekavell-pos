#!/usr/bin/env bash
# Compose variant of the recovery drill. Usage: restore-local.sh [rekavell|rekavell_org]
set -euo pipefail
set -a
source .env.localdev
set +a
name=${1:-rekavell}
case $name in
rekavell) grants=tests/grants-base.txt ;;
rekavell_org) grants=tests/grants-org.txt ;;
*) exit 2 ;;
esac
export FIXTURE_MODE=isolated DRILL_DOCKER=1
export DATABASE_URL="postgres://pos_runtime:$RUNTIME_PASSWORD@127.0.0.1:55432/$name" MIGRATION_URL="postgres://postgres:$PG_PASSWORD@127.0.0.1:55432/$name"
unset PG_PASSWORD RUNTIME_PASSWORD
bash scripts/recovery-drill.sh "$grants"
