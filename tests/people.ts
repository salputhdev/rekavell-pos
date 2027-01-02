// Real sign-up, e-mail verification, login and MFA for the HTTP tests.
import { randomUUID as uuid } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
import type { Client } from "pg";
import { base32 } from "@better-auth/utils/base32";
import { createOTP } from "@better-auth/utils/otp";
import { auth } from "../apps/api/server";
import type { inbox } from "./inbox";
export function people(
  admin: Client,
  sink: Awaited<ReturnType<typeof inbox>>,
  url: string,
) {
  const origin = process.env.APP_ORIGIN!;
  async function account(name: string) {
    const body = { name, email: uuid() + "@example.org", password: uuid() };
    const { user } = await auth.api.signUpEmail({ body });
    const link = await sink.next();
    assert.equal(
      (await fetch(link.replace(origin, url), { redirect: "manual" })).status,
      303,
    );
    async function login() {
      const r = await fetch(url + "/api/auth/sign-in/email", {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      assert.equal(r.status, 200);
      const cookie = r.headers.get("set-cookie")!.split(";")[0];
      const csrf = (
        await fetch(url + "/api/v1/session", { headers: { cookie } })
      ).headers.get("x-csrf-token")!;
      const {
        rows: [s],
      } = await admin.query(
        'select id from public.session where "userId"=$1 order by "createdAt" desc limit 1',
        [user.id],
      );
      async function api(
        path: string,
        data?: unknown,
        key = uuid(),
        expected = 200,
      ) {
        const res = await fetch(url + "/api/v1" + path, {
          method: data === undefined ? "GET" : "POST",
          headers: {
            origin,
            cookie,
            "Content-Type": "application/json",
            "X-CSRF-Token": csrf,
            "Idempotency-Key": key,
          },
          body: JSON.stringify(data),
        });
        const result = await res.json();
        assert.equal(res.status, expected, path + " " + result.code);
        assert.match(res.headers.get("cache-control")!, /no-store/);
        return result;
      }
      async function elevate() {
        const { uri } = await api("/iam/mfa/enroll", {
          password: body.password,
        });
        const otp = createOTP(
          base32.decode(new URL(uri).searchParams.get("secret")!),
        );
        if (Date.now() % 30000 > 29000) await wait(1100);
        const code = await otp.totp();
        const { recovery } = await api("/iam/mfa/verify", { code });
        assert.equal(recovery.length, 32);
        const other = await login();
        await other.api("/iam/mfa/verify", { code: recovery });
        await other.api("/iam/mfa/verify", { code: recovery }, uuid(), 403);
        await api("/iam/mfa/verify", { code }, uuid(), 403);
        await api("/iam/mfa/enroll", { password: body.password }, uuid(), 409);
      }
      async function signOut() {
        const res = await fetch(url + "/api/auth/sign-out", {
          method: "POST",
          headers: {
            origin,
            cookie,
            "Content-Type": "application/json",
            "X-CSRF-Token": csrf,
          },
          body: "{}",
        });
        assert.equal(res.status, 200);
      }
      return {
        cookie,
        csrf,
        signOut,
        api,
        elevate,
        sid: s.id,
        login,
        id: user.id,
        email: body.email,
        password: body.password,
      };
    }
    return login();
  }
  return account;
}
export type Account = Awaited<ReturnType<ReturnType<typeof people>>>;
export type Scope = { membership_id: string; outlet_id: string };
export async function select(a: Account, scope: Scope) {
  return a.api("/session/scope", {
    membership_id: scope.membership_id,
    outlet_id: scope.outlet_id,
  });
}
