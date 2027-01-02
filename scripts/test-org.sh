#!/usr/bin/env bash
# Invoke only against a disposable empty DB. Never point at staging.
set -euo pipefail
[[ ${FIXTURE_MODE:-} == isolated && ${MIGRATION_URL:-} == postgres://postgres*@127.0.0.1:55432/rekavell_org && ${DATABASE_URL:-} == postgres://pos_runtime*@127.0.0.1:55432/rekavell_org ]] || exit 2
export ORG_LOCAL=1 SMTP_HOST=127.0.0.1 SMTP_PORT=25251 SMTP_FROM=verify@example.test
# Only for this disposable run. Separate from the session secret.
export PLATFORM_BILLING_SECRET=$(openssl rand -hex 32)
unset SCOPE_TENANTS ENABLE_LIVE SMTP_PASSWORD SMTP_USER
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
pnpm migrate
CONTRACT_SAMPLE="$tmp/org" node --import tsx tests/org-api.ts
python3 scripts/active-contract.py "$tmp/org" org
ENABLE_LIVE=1 CONTRACT_SAMPLE="$tmp/iam" node --import tsx tests/iam.ts
python3 scripts/active-contract.py "$tmp/iam" iam
ENABLE_LIVE=1 CONTRACT_SAMPLE="$tmp/outlet" node --import tsx tests/outlet.ts
python3 scripts/active-contract.py "$tmp/outlet" outlet
CONTRACT_SAMPLE="$tmp/audit" node --import tsx tests/audit.ts
python3 scripts/active-contract.py "$tmp/audit" audit
CONTRACT_SAMPLE="$tmp/billing" node --import tsx tests/billing.ts
python3 scripts/active-contract.py "$tmp/billing" billing
CONTRACT_SAMPLE="$tmp/terminal" node --import tsx tests/terminal.ts
python3 scripts/active-contract.py "$tmp/terminal" terminal
ENABLE_LIVE=1 node --import tsx tests/pin.ts
ENABLE_LIVE=1 CONTRACT_SAMPLE="$tmp/support" node --import tsx tests/support.ts
python3 scripts/active-contract.py "$tmp/support" support
node --import tsx tests/roles.ts tests/grants-org.txt
admin=$MIGRATION_URL
unset MIGRATION_URL PG_PASSWORD PGPASSWORD RUNTIME_PASSWORD
env -u DATABASE_URL -u BETTER_AUTH_SECRET node node_modules/next/dist/bin/next start apps/web -H 127.0.0.1 -p 3100 &
web=$!
trap 'kill "$web" || true;wait "$web" || true;rm -rf "$tmp"' EXIT
for i in {1..50}; do
 kill -0 "$web"
 if curl -fsS http://127.0.0.1:3100/start >/dev/null 2>&1;then break;fi
 sleep .2
done
node --import tsx tests/org-browser.ts
MIGRATION_URL="$admin" node --import tsx tests/iam-browser.ts
MIGRATION_URL="$admin" node --import tsx tests/outlet-browser.ts
MIGRATION_URL="$admin" node --import tsx tests/audit-browser.ts
MIGRATION_URL="$admin" node --import tsx tests/billing-browser.ts
MIGRATION_URL="$admin" node --import tsx tests/terminal-browser.ts
MIGRATION_URL="$admin" node --import tsx tests/support-browser.ts
