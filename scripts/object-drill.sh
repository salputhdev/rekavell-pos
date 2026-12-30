set -euo pipefail
export NO_PROXY=127.0.0.1
moto_server -H 127.0.0.1 -p 55080 >/dev/null 2>&1 &
pid=$!
trap 'kill "$pid" || true;wait "$pid" || true' EXIT
for i in {1..40};do
 kill -0 "$pid"
 if curl -fsS http://127.0.0.1:55080/ >/dev/null 2>&1;then break;fi
 sleep .25
done
OBJECT_CHECK=local python scripts/private-object.py
