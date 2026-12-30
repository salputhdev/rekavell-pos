#!/bin/bash
set -euo pipefail
export FIXTURE_MODE=isolated
export SCOPE_TENANTS=80000000-0000-4000-a000-000000000001,80000000-0000-4000-a000-000000000002
export -n MIGRATION_URL PG_PASSWORD RUNTIME_PASSWORD
permissions(){
  MIGRATION_URL="$MIGRATION_URL" node --import tsx tests/permissions.ts "$1"
}
sample=$(mktemp)
cleanup(){
  rm -f "$sample"
  for pid in "${api:-}" "${web:-}"; do
    if [[ -n "$pid" ]]; then kill "$pid" || true; wait "$pid" || true; fi
  done
  permissions revoke
}
permissions grant
trap cleanup EXIT
pnpm integration
CONTRACT_SAMPLE="$sample" node --import tsx tests/resilience.ts
python3 scripts/active-contract.py "$sample"
node --import tsx tests/transport.ts
MIGRATION_URL="$MIGRATION_URL" node --import tsx tests/restore.ts >"$1"
node --import tsx apps/api/main.ts &
api=$!
env -u DATABASE_URL -u BETTER_AUTH_SECRET -u REDIS_URL node node_modules/next/dist/bin/next start apps/web -H 127.0.0.1 -p 3100 &
web=$!
for i in {1..40}; do
  kill -0 "$api" "$web"
  if curl -fsS http://127.0.0.1:3100/ >/dev/null 2>&1 && [ "$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3101/api/v1/session)" = 401 ]; then break; fi
  sleep .5
done
node --import tsx tests/browser.ts
