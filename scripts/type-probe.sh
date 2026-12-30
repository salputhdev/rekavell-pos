#!/usr/bin/env bash
set -euo pipefail
file=$(mktemp tests/probe-XXXXXX)
mv "$file" "$file.ts"
file=$file.ts
log=$(mktemp)
trap 'rm -f "$file" "$log"' EXIT
echo 'export const probe: number = "reject"' > "$file"
if pnpm check >"$log" 2>&1; then echo 'FAIL incorrect type accepted';exit 1;fi
grep -F "$file" "$log" |grep TS2322
rm -f "$file"
pnpm check
echo "PASS negative TypeScript probe rejected, clean checkout recovered"
