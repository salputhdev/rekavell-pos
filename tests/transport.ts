// HTTP rejection matrix for sessions and transport. Needs the two synthetic
// tenants from tests/integration.ts and temporary fixture grants.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { randomUUID as uuid } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import Ajv from "ajv/dist/2020";
import formats from "ajv-formats";
import spec from "../packages/contract/openapi.json" with { type: "json" };
import { auth, start } from "../apps/api/server";
import { db, scoped } from "../packages/db/index";
import { a, b, grant, isolated } from "./fixtures";
isolated();
process.env.SCOPE_TENANTS = [a, b].join(",");
const origin = process.env.APP_ORIGIN!;
const ajv = new Ajv({ strict: false });
formats(ajv);
ajv.addSchema(spec, "rc2");
const rc2 = (name: string) =>
  ajv.compile({ $ref: "rc2#/components/schemas/" + name });
// Shared failures use the names published in the contract examples.
for (const [status, code] of [
  ["400", "INVALID_REQUEST"],
  ["401", "UNAUTHENTICATED"],
  ["403", "SCOPE_DENIED"],
  ["404", "NOT_FOUND"],
  ["409", "OP_CONFLICT"],
  ["409", "VERSION_STALE"],
  ["503", "TEMPORARY_UNAVAILABLE"],
] as const) {
  const { examples } =
    spec.components.responses[status].content["application/json"];
  assert(
    Object.values(examples).some(
      (e) => (e as { value: { code: string } }).value.code === code,
    ),
    code,
  );
}
const [isError, isSession] = [rc2("Error"), rc2("GetSessionResult")];

const app = await start(0);
const url = await app.getUrl();
const ids = new Set<string>();
type Init = {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
};
async function call(path: string, init: Init = {}) {
  const r = await fetch(url + path, { redirect: "manual", ...init });
  const id = r.headers.get("x-request-id")!;
  assert.match(id, /^[0-9a-f-]{36}$/, path);
  assert(!ids.has(id), "request id reused");
  ids.add(id);
  assert.equal(r.headers.get("cache-control"), "private, no-store", path);
  assert.equal(r.headers.get("x-powered-by"), null);
  const text = await r.text();
  return { r, id, text };
}
async function reject(
  status: number,
  code: string,
  path: string,
  init: Init = {},
) {
  const label = `${init.method ?? "GET"} ${path} ${JSON.stringify(init).slice(0, 200)}`;
  const { r, id, text } = await call(path, init);
  assert.equal(r.status, status, label + " " + text);
  const body = JSON.parse(text);
  assert(isError(body), label + JSON.stringify(isError.errors));
  assert.deepEqual(
    body,
    {
      code,
      message: "Permintaan tidak dapat diproses.",
      retryable: status >= 500,
      request_id: id,
    },
    label,
  );
}
const password = uuid();
async function account(verified = true) {
  const email = uuid() + "@example.org";
  const { user } = await auth.api.signUpEmail({
    body: { email, password, name: "QA" },
  });
  if (verified)
    await db.query(
      'update public."user" set "emailVerified"=true where id=$1',
      [user.id],
    );
  return { id: user.id, email };
}
async function login(email: string) {
  const { r } = await call("/api/auth/sign-in/email", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  assert.equal(r.status, 200);
  const raw = r.headers.get("set-cookie")!;
  const cookie = raw.split(";")[0];
  const s = await call("/api/v1/session", { headers: { cookie } });
  assert.equal(s.r.status, 200);
  return { raw, cookie, csrf: s.r.headers.get("x-csrf-token")!, s };
}
const session = "/api/v1/session";
const scope = session + "/scope";
try {
  const [me, other] = [await account(), await account()];
  const mine = await login(me.email);
  const theirs = await login(other.email);
  const { cookie, csrf } = mine;

  // Verified session exists before any tenant or membership.
  const empty = JSON.parse(mine.s.text);
  assert(isSession(empty), JSON.stringify(isSession.errors));
  assert.deepEqual(empty, { subject_id: me.id, permissions: [], choices: [] });
  assert.match(mine.raw, /^pos_session=/);
  assert.match(mine.raw, /; HttpOnly/i);
  assert.match(mine.raw, /; SameSite=Lax/i);
  assert.match(mine.raw, /; Path=\//i);
  console.log("PASS verified session before tenant, HttpOnly SameSite cookie");

  // Authentication.
  const [name, value] = cookie.split("=");
  const signed = decodeURIComponent(value);
  for (const c of [
    "",
    name + "=" + uuid(),
    name + "=" + encodeURIComponent(signed.split(".")[0]),
    name + "=" + encodeURIComponent("x" + signed),
    name +
      "=" +
      encodeURIComponent(signed.split(".")[0] + "." + "A".repeat(43) + "="),
  ])
    await reject(401, "UNAUTHENTICATED", session, { headers: { cookie: c } });
  await reject(401, "UNAUTHENTICATED", session, {
    headers: { authorization: "Bearer " + signed },
  });

  const [x, y] = await grant(me.id);
  const post = (
    over: Record<string, string | undefined> = {},
    body?: string,
  ) => {
    const headers: Record<string, string> = {};
    for (const [k, v] of Object.entries({
      origin,
      cookie,
      "content-type": "application/json",
      "x-csrf-token": csrf,
      "idempotency-key": uuid(),
      ...over,
    }))
      if (v !== undefined) headers[k] = v;
    return { method: "POST", headers, body: body ?? JSON.stringify(x) };
  };
  // Origin is checked before the session.
  for (const o of [
    undefined,
    "null",
    "",
    "https://example.org",
    origin + "/",
    origin + ".example.org",
    origin.replace("http:", "https:"),
    origin.replace("3100", "3101"),
  ])
    for (const path of [scope, "/api/auth/sign-in/email", "/api/auth/sign-out"])
      await reject(403, "ORIGIN_INVALID", path, post({ origin: o }));
  // CSRF is bound to the session.
  for (const t of [
    undefined,
    "",
    "x",
    csrf.toUpperCase(),
    csrf.replace(/.$/, (c) => (c === "0" ? "1" : "0")),
    theirs.csrf,
  ])
    for (const path of [scope, "/api/auth/sign-out"])
      await reject(403, "CSRF_INVALID", path, post({ "x-csrf-token": t }));
  await reject(401, "UNAUTHENTICATED", scope, post({ cookie: "" }));
  console.log("PASS forged cookies, 8 origins, 6 CSRF tokens rejected");

  // Body and field rules.
  for (const type of [
    undefined,
    "text/plain",
    "application/x-www-form-urlencoded",
  ])
    await reject(
      400,
      "INVALID_REQUEST",
      scope,
      post({ "content-type": type ?? "text/plain;charset=UTF-8" }),
    );
  for (const body of [
    "",
    "{",
    "undefined",
    JSON.stringify({ ...x, pad: "x".repeat(4096) }),
  ])
    await reject(400, "INVALID_REQUEST", scope, post({}, body));
  for (const field of [
    "tenant_id",
    "subject_id",
    "role",
    "permissions",
    "authz_version",
    "session_id",
  ])
    await reject(
      422,
      "INVALID_SCOPE",
      scope,
      post({}, JSON.stringify({ ...x, [field]: b })),
    );
  for (const body of [
    "null",
    "[]",
    "1",
    "{}",
    JSON.stringify([x]),
    JSON.stringify({ ...x, outlet_id: "1" }),
    JSON.stringify({ ...x, outlet_id: { $ne: null } }),
    JSON.stringify(x).replace("{", '{"__proto__":{"tenant_id":"x"},'),
  ])
    await reject(422, "INVALID_SCOPE", scope, post({}, body));
  for (const key of [undefined, "", "1", "x".repeat(300)])
    await reject(422, "INVALID_SCOPE", scope, post({ "idempotency-key": key }));
  console.log("PASS malformed bodies, foreign fields and keys rejected");

  // Tenant and identity cannot be chosen by the caller.
  await reject(
    403,
    "SCOPE_DENIED",
    scope,
    post({}, JSON.stringify({ ...x, outlet_id: y.outlet_id })),
  );
  await reject(
    403,
    "SCOPE_DENIED",
    scope,
    post({ cookie: theirs.cookie, "x-csrf-token": theirs.csrf }),
  );
  const key = uuid();
  const chosen = await call(scope, post({ "idempotency-key": key }));
  assert.equal(chosen.r.status, 200, chosen.text);
  await reject(
    409,
    "OP_CONFLICT",
    scope,
    post({ "idempotency-key": key }, JSON.stringify(y)),
  );
  const forged = await call(
    `${session}?tenant_id=${b}&subject_id=${other.id}&outlet_id=${y.outlet_id}`,
    {
      headers: {
        cookie,
        "x-tenant-id": b,
        "x-user-id": other.id,
        "x-request-id": "attacker",
        "x-http-method-override": "DELETE",
      },
    },
  );
  const state = JSON.parse(forged.text);
  assert.equal(state.subject_id, me.id);
  assert.equal(state.outlet_id, x.outlet_id);
  assert(isSession(state));
  assert.equal(JSON.stringify(state).includes(a), false, "tenant id leaked");
  console.log("PASS tenant and identity come from the server only");

  // Only the intended routes exist in the base build.
  for (const path of [
    "/api/v1/lab",
    "/api/v1/lab/reset",
    "/api/v1/tenants",
    "/api/v1/iam/team",
    "/api/v1/session/onboarding",
    "/api/v1/Session",
    "/api/v1/",
  ])
    await reject(404, "NOT_FOUND", path, { headers: { cookie } });
  for (const path of [
    "/tenants",
    "/invitations",
    "/session/onboarding",
    "/orders",
  ])
    await reject(404, "NOT_FOUND", "/api/v1" + path, post());
  for (const method of ["PUT", "PATCH", "DELETE"])
    await reject(404, "NOT_FOUND", session, { ...post(), method });
  for (const path of [
    "/",
    "/docs",
    "/lab",
    "/api/auth/get-session",
    "/api/auth/list-sessions",
    "/api/auth/reference",
    "/api/auth/ok",
  ])
    await reject(404, "NOT_FOUND", path, { headers: { cookie } });
  for (const path of [
    "sign-up/email",
    "sign-in/social",
    "update-user",
    "change-email",
    "change-password",
    "delete-user",
    "request-password-reset",
    "revoke-sessions",
    "send-verification-email",
  ])
    await reject(404, "NOT_FOUND", "/api/auth/" + path, post({}, "{}"));
  console.log(
    "PASS lab, docs, admin and unused auth routes are not registered",
  );

  // Dependency failure is generic to the caller and traceable for operators.
  const lines: string[] = [];
  const original = console.error;
  console.error = (...args: unknown[]) => void lines.push(args.join(" "));
  const trusted = process.env.SCOPE_TENANTS;
  try {
    process.env.SCOPE_TENANTS = "secret-value";
    const { r, id, text } = await call(session, { headers: { cookie } });
    assert.equal(r.status, 503);
    assert.deepEqual(JSON.parse(text), {
      code: "TEMPORARY_UNAVAILABLE",
      message: "Permintaan tidak dapat diproses.",
      retryable: true,
      request_id: id,
    });
    assert.equal(lines.length, 1, "503 leaves no trace for operators");
    assert(lines[0].includes(id));
    for (const hidden of ["secret-value", me.email, me.id, signed])
      assert(!lines[0].includes(hidden));
  } finally {
    process.env.SCOPE_TENANTS = trusted;
    console.error = original;
  }
  console.log("PASS 503 is generic, retryable and logged by request id only");

  // Session lifetime.
  const { rows } = await db.query(
    'select extract(epoch from "expiresAt"-now())::int ttl from public.session where "userId"=$1',
    [me.id],
  );
  assert(Math.abs(rows[0].ttl - 604800) < 60);
  await db.query('update public."user" set "emailVerified"=false where id=$1', [
    me.id,
  ]);
  await reject(403, "EMAIL_UNVERIFIED", session, { headers: { cookie } });
  await db.query('update public."user" set "emailVerified"=true where id=$1', [
    me.id,
  ]);
  await scoped(a, (c) =>
    c.query(
      "update pos.role_assignment set revoked_at=now() where membership_id=$1",
      [x.membership_id],
    ),
  );
  await reject(403, "SCOPE_DENIED", scope, post({ "idempotency-key": key }));
  const revoked = JSON.parse(
    (await call(session, { headers: { cookie } })).text,
  );
  assert.deepEqual(revoked.permissions, []);
  assert.equal(revoked.outlet_id, undefined);
  await db.query(
    `update public.session set "expiresAt"=now()-interval '1 second' where "userId"=$1`,
    [me.id],
  );
  await reject(401, "UNAUTHENTICATED", session, { headers: { cookie } });
  await reject(401, "UNAUTHENTICATED", scope, post());
  const out = await call("/api/auth/sign-out", {
    ...post({ cookie: theirs.cookie, "x-csrf-token": theirs.csrf }, "{}"),
  });
  assert.equal(out.r.status, 200);
  await reject(401, "UNAUTHENTICATED", session, {
    headers: { cookie: theirs.cookie },
  });
  console.log("PASS 7 day session, unverified, revoked role, expiry, sign-out");

  // Outside fixtures: Secure cookie over HTTPS and throttled password guessing.
  const env: Record<string, string | undefined> = {
    ...process.env,
    APP_ORIGIN: "https://pos.example.test",
    SHOW_SPEC: "1",
  };
  delete env.FIXTURE_MODE;
  delete env.NODE_ENV;
  const child = spawn(
    process.execPath,
    ["--import", "tsx", "apps/api/main.ts"],
    {
      env: env as NodeJS.ProcessEnv,
      stdio: "ignore",
    },
  );
  try {
    const base = "http://127.0.0.1:3101";
    for (let i = 0; ; i++) {
      if (child.exitCode !== null || i > 100) throw Error("API did not start");
      if (
        await fetch(base).then(
          () => true,
          () => false,
        )
      )
        break;
      await delay(100);
    }
    const attempt = (ip: string, pass: string) =>
      fetch(base + "/api/auth/sign-in/email", {
        method: "POST",
        headers: {
          origin: "https://pos.example.test",
          "content-type": "application/json",
          "x-forwarded-for": ip,
        },
        body: JSON.stringify({ email: other.email, password: pass }),
      });
    const good = await attempt("203.0.113.1", password);
    assert.equal(good.status, 200);
    assert.match(
      good.headers.get("set-cookie")!,
      /^__Secure-pos_session=.*; Secure/i,
    );
    const docs = await fetch(base + "/docs/swagger-ui-init.js");
    assert.equal(docs.status, 200);
    const script = await docs.text();
    assert.match(script, /"operationId": "selectScope"/);
    assert.match(script, /"supportedSubmitMethods": \[\]/);
    const seen = [];
    for (let i = 0; i < 6; i++)
      seen.push((await attempt("203.0.113.2", uuid())).status);
    assert.deepEqual(seen, [401, 401, 401, 429, 429, 429]);
    assert.equal((await attempt("203.0.113.3", password)).status, 200);
  } finally {
    if (child.exitCode === null) {
      child.kill();
      await once(child, "exit");
    }
  }
  console.log(
    "PASS Secure cookie on HTTPS, read-only Swagger on request, sign-in throttled per address",
  );
} finally {
  await app.close();
  await db.end();
}
