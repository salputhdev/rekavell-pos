import { randomBytes, createHash } from "node:crypto";
import { createOTP } from "@better-auth/utils/otp";
import {
  symmetricEncrypt,
  symmetricDecrypt,
  verifyPassword,
} from "better-auth/crypto";
import type { PoolClient } from "pg";
import { z } from "zod";
import { db } from "../../packages/db";
import { AccessError } from "./organization";

export type Identity = { subject: string; sid: string };
export async function identify(c: PoolClient, p: Identity) {
  const {
    rows: [u],
  } = await c.query(
    `SELECT u.name,u.email,s."createdAt">now()-interval '10 minutes' AS recent
 FROM public."user" u JOIN public.session s ON u.id=s."userId"
 WHERE s.id=$1 AND u.id=$2 AND u."emailVerified" AND s."expiresAt">clock_timestamp() FOR SHARE OF s,u`,
    [p.sid, p.subject],
  );
  if (!u) throw new AccessError(401, "UNAUTHENTICATED");
  await c.query("select set_config('app.subject_id',$1,true)", [p.subject]);
  return u;
}
export async function elevated(c: PoolClient, p: Identity) {
  return !!(
    await c.query(
      "select 1 from public.pos_stepup where subject_id=$1 and session_id=$2 and expires_at>clock_timestamp()",
      [p.subject, p.sid],
    )
  ).rowCount;
}
export async function mfaEnabled(p: Identity) {
  const c = await db.connect();
  try {
    await c.query("begin");
    await identify(c, p);
    const r = await c.query(
      "select 1 from public.pos_factor where subject_id=$1 and confirmed",
      [p.subject],
    );
    await c.query("commit");
    return !!r.rowCount;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
async function own(c: PoolClient, p: Identity) {
  await c.query(
    "insert into public.pos_factor(subject_id) values($1) on conflict do nothing",
    [p.subject],
  );
  const {
    rows: [f],
  } = await c.query(
    "select *,retry_at>now() as locked,pending_until>now() as pending from public.pos_factor where subject_id=$1 for update",
    [p.subject],
  );
  return f;
}
const missed = (c: PoolClient, p: Identity) =>
  c.query(
    `update public.pos_factor set failures=(failures+1)%5,retry_at=case when failures>=4 then now()+interval '5 minutes' end where subject_id=$1`,
    [p.subject],
  );
async function knows(c: PoolClient, p: Identity, password: string) {
  const {
    rows: [a],
  } = await c.query(
    'select password from public.account where "userId"=$1 and "providerId"=\'credential\'',
    [p.subject],
  );
  return (
    !!a?.password && (await verifyPassword({ hash: a.password, password }))
  );
}
// Asks for the password again. Success leaves the count alone: it is shared
// with the authenticator, and a known password must not buy more code guesses.
export async function confirm(p: Identity, password: string) {
  const c = await db.connect();
  try {
    await c.query("begin");
    await identify(c, p);
    if ((await own(c, p)).locked) throw new AccessError(429, "PASSWORD_LIMIT");
    const right = await knows(c, p, password);
    if (!right) await missed(c, p);
    await c.query("commit");
    if (!right) throw new AccessError(403, "PASSWORD_INVALID");
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
// Enrollment requires the password again. The short-lived proof belongs only to this login.
export async function factor(p: Identity, action: string, data: unknown) {
  const enroll = action.endsWith("/enroll");
  const parsed = (
    enroll
      ? z.strictObject({ password: z.string().min(8).max(128) })
      : z.strictObject({ code: z.string().regex(/^(?:\d{6}|[a-f0-9]{32})$/) })
  ).safeParse(data);
  if (!parsed.success) throw new AccessError(422, "INVALID_FACTOR");
  const c = await db.connect();
  try {
    await c.query("begin");
    const user = await identify(c, p);
    const f = await own(c, p);
    if (f.locked) throw new AccessError(429, "MFA_LIMIT");
    const reject = async () => {
      await missed(c, p);
      await c.query("commit");
      throw new AccessError(403, "MFA_INVALID");
    };
    const key = process.env.BETTER_AUTH_SECRET!;
    if ("password" in parsed.data) {
      if (f.confirmed) throw new AccessError(409, "MFA_ALREADY_ENABLED");
      if (!user.recent) throw new AccessError(403, "LOGIN_REQUIRED");
      if (!(await knows(c, p, parsed.data.password))) return await reject();
      const secret = randomBytes(24).toString("hex");
      await c.query(
        "update public.pos_factor set secret_box=$2,pending_until=now()+interval '5 minutes' where subject_id=$1",
        [p.subject, await symmetricEncrypt({ key, data: secret })],
      );
      await c.query("commit");
      return { uri: createOTP(secret).url("Rekavell POS Local", user.email) };
    }
    if (!f.confirmed && !f.pending)
      throw new AccessError(403, "MFA_ENROLL_REQUIRED");
    const backup = parsed.data.code.length === 32;
    if (backup) {
      if (
        !f.confirmed ||
        !user.recent ||
        digest(parsed.data.code) !== f.backup_digest
      )
        return await reject();
      await c.query(
        "update public.pos_factor set backup_digest=null,failures=0,retry_at=null where subject_id=$1",
        [p.subject],
      );
    } else {
      const otp = createOTP(
        await symmetricDecrypt({ key, data: f.secret_box }),
      );
      const counter = Math.floor(Date.now() / 30000);
      if (
        (f.last_counter && Number(f.last_counter) >= counter) ||
        !(await otp.verify(parsed.data.code, { window: 0 })) ||
        counter !== Math.floor(Date.now() / 30000)
      )
        return await reject();
      await c.query(
        "update public.pos_factor set confirmed=true,last_counter=$2,failures=0,retry_at=null,pending_until=null where subject_id=$1",
        [p.subject, counter],
      );
    }
    let recovery: string | undefined;
    if (!f.confirmed) {
      recovery = randomBytes(16).toString("hex");
      await c.query(
        "update public.pos_factor set backup_digest=$2 where subject_id=$1",
        [p.subject, digest(recovery)],
      );
    }
    const {
      rows: [proof],
    } = await c.query(
      `insert into public.pos_stepup(subject_id,session_id,expires_at) values($1,$2,now()+interval '10 minutes')
 on conflict(session_id) do update set expires_at=excluded.expires_at returning expires_at`,
      [p.subject, p.sid],
    );
    await c.query("commit");
    return { ...proof, recovery };
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
}
