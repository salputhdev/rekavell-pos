#!/usr/bin/env bash
set -euo pipefail
umask 077
[[ ${FIXTURE_MODE:-} == isolated && $DATABASE_URL == postgres://*@127.0.0.1:55432/* ]] || exit 2
tmp=$(mktemp -d)
trap 'if [[ -f $tmp/pid ]]; then kill "$(cat "$tmp/pid")"; fi; if [[ -n ${api:-} ]]; then kill "$api" || true;wait "$api" || true;fi;rm -rf "$tmp"' EXIT
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj /CN=localhost -addext subjectAltName=DNS:localhost -out "$tmp/cert" -keyout "$tmp/key" 2>/dev/null
{
 echo "pid $tmp/pid; error_log stderr; events {} http { client_body_temp_path $tmp/body; proxy_temp_path $tmp/proxy; fastcgi_temp_path $tmp/fast; scgi_temp_path $tmp/scgi; uwsgi_temp_path $tmp/uwsgi;"
 sed -e "s|CERTPATH|$tmp/cert|g;s|KEYPATH|$tmp/key|g;s|LOGPATH|$tmp/log|g" ops/nginx.conf
 echo '}'
} >"$tmp/conf"
nginx -p "$tmp/" -c "$tmp/conf" -e stderr -t
nginx -p "$tmp/" -c "$tmp/conf" -e stderr
unset MIGRATION_URL PG_PASSWORD RUNTIME_PASSWORD
APP_ORIGIN=https://localhost:8443 node --import tsx apps/api/main.ts &
api=$!
for i in {1..50};do
 if [[ $(curl --noproxy '*' -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3101/api/v1/session) == 401 ]];then break;fi
 sleep .25
done
[[ $(curl --noproxy '*' -sS --cacert "$tmp/cert" -o /dev/null -w '%{http_code}' -H 'Cookie: test=SECRET_MARKER' 'https://localhost:8443/api/v1/session?secret=SECRET_MARKER') == 401 ]]
grep -q 'GET 401' "$tmp/log"
if grep -q 'SECRET_MARKER' "$tmp/log";then exit 1;fi
echo "PASS Nginx TLS, session probe 401, access log omits query and cookies"
