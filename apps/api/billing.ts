// Rekavell's own subscription. Callers hold the business lock for every function.
import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import type { z } from "zod";
import { audit } from "../../packages/db/audit";
import { entitle, measure } from "../../packages/db/plan";
import {
  ARCHIVE_DAYS,
  kindOf,
  paidPlans,
  upgradePrice,
  type Kind,
  type Limits,
  type Stage,
  type changePlan,
  type orderPlan,
  type planNext,
} from "../../packages/domain/billing";
import { AccessError } from "./organization";
import { STATE, archive } from "./outlet";
import { quota } from "./quota";
export type Who = {
  tenant: string;
  actor: string;
  name: string;
  correlation: string;
};
export const system = (
  tenant: string,
  correlation: string = randomUUID(),
): Who => ({
  tenant,
  actor: "platform-billing",
  name: "Sistem langganan",
  correlation,
});
type Plan = Limits & {
  code: string;
  revision: number;
  name: string;
  price: number;
};
type Sub = {
  id: string;
  plan: string;
  state: Stage;
  version: string;
  ends_at: Date;
  next_plan: string | null;
  change_at: Date | null;
  over: boolean;
  lapsed: boolean;
  due: boolean;
  paid_change: boolean;
  ending: boolean;
  archive_at: Date | null;
  kept: boolean;
  renewable: boolean;
  days_left: number;
  days_period: number;
  today: string;
  end_day: string;
  change_day: string | null;
  timezone: string;
};
type Invoice = {
  id: string;
  invoice_no: string;
  amount: number;
  state: "open" | "paid" | "void" | "overdue";
  term: string;
  kind: Kind;
  plan: string;
  limits: Limits;
  release: string[];
  applied_at: Date | null;
  applied_day: string | null;
};
type Counts = Record<string, number>;
async function load(c: PoolClient) {
  const {
    rows: [s],
  } = await c.query<Sub>(
    `select s.id,s.plan_code plan,s.state,s.version::text,s.ends_at,s.next_plan,s.change_at,
 s.ends_at<=now() as over,s.ends_at+p.grace_days*interval '1 day'<=now() as lapsed,
 coalesce(s.change_at<=now(),false) due,coalesce(s.ends_at>s.change_at,false) paid_change,
 s.ends_at<=now()+case s.state when 'trial' then interval '3 days' else interval '7 days' end ending,
 s.ends_at<=now()+interval '1 month' renewable,
 ceil(extract(epoch from s.ends_at-now())/86400)::int days_left,
 round(extract(epoch from s.ends_at-(s.ends_at-interval '1 month'))/86400)::int days_period,
 to_char(now() at time zone t.timezone,'YYYY-MM-DD') today,to_char(s.ends_at at time zone t.timezone,'YYYY-MM-DD') end_day,
 to_char(s.change_at at time zone t.timezone,'YYYY-MM-DD') change_day,t.timezone,
 r.at+interval '${ARCHIVE_DAYS} days' archive_at,coalesce(r.at+interval '${ARCHIVE_DAYS} days'<=now(),false) kept
 from pos.subscription s join pos.tenant t on t.id=s.tenant_id
 join lateral (select grace_days from public.pos_plan where code=s.plan_code and effective_at<=now() order by revision desc limit 1) p on true
 left join lateral (select max(occurred_at) at from pos.audit_event where s.state='readonly' and action='subscription.readonly' and redacted->>'aggregate_id'=s.id::text) r on true
 for update of s`,
  );
  return s;
}
async function current(c: PoolClient) {
  const s = await load(c);
  if (!s) throw new AccessError(404, "NOT_FOUND");
  return s;
}
async function plans(c: PoolClient) {
  const { rows } = await c.query<Plan>(
    `select distinct on(code) code,revision,name,price::int,outlets,registers,profiles from public.pos_plan
 where effective_at<=now() order by code,revision desc`,
  );
  return new Map(rows.map((p) => [p.code, p]));
}
const INVOICE = `select i.id,i.invoice_no,i.amount::int,i.state,t.id term,t.kind,t.plan_code plan,t.limits,t.release,t.applied_at,
 to_char(t.applied_at at time zone (select timezone from pos.tenant where id=i.tenant_id),'YYYY-MM-DD') applied_day
 from pos.platform_invoice i join pos.platform_invoice_term t on t.invoice_id=i.id`;
export async function invoice(c: PoolClient, number: string) {
  const {
    rows: [i],
  } = await c.query<Invoice>(
    INVOICE + " where i.invoice_no=$1 for update of i,t",
    [number],
  );
  if (!i) throw new AccessError(404, "NOT_FOUND");
  return i;
}
// Money received, effect still waiting for an outlet to be settled.
async function waiting(c: PoolClient) {
  const {
    rows: [i],
  } = await c.query<Invoice>(
    INVOICE +
      " where i.state='paid' and t.applied_at is null order by i.created_at limit 1 for update of i,t",
  );
  return i;
}
// History line with its own operation, so worker and provider changes have one too.
export async function note(
  c: PoolClient,
  who: Who,
  action: string,
  aggregate: string,
  more: {
    outlet?: string;
    targetName?: string;
    before?: Record<string, unknown>;
    after?: Record<string, unknown>;
    detail?: Record<string, unknown>;
  } = {},
) {
  const operation = randomUUID();
  await c.query(
    `insert into pos.operation(tenant_id,id,actor_ref,outlet_id,action,input_digest,status,result,completed_at)
 values($1,$2,$3,$4,$5,$6,'committed','{}',now())`,
    [who.tenant, operation, who.actor, more.outlet ?? null, action, operation],
  );
  await audit(c, {
    ...more,
    tenant: who.tenant,
    actor: who.actor,
    actorName: who.name,
    correlation: who.correlation,
    operation,
    action,
    aggregate,
  });
  return operation;
}
async function emit(
  c: PoolClient,
  who: Who,
  operation: string,
  type: string,
  aggregate: string,
  version: string,
  event: string,
  payload: Record<string, unknown>,
  outlet: string | null = null,
) {
  await c.query(
    `insert into pos.outbox(tenant_id,operation_id,outlet_id,occurred_at,correlation_id,aggregate_id,aggregate_type,aggregate_version,event_type,schema_version,payload,state,next_attempt_at,attempts)
 values($1,$2,$3,now(),$4,$5,$6,$7,$8,1,$9,'ready',now(),0)`,
    [
      who.tenant,
      operation,
      outlet,
      who.correlation,
      aggregate,
      type,
      version,
      event,
      payload,
    ],
  );
}
async function excess(c: PoolClient, limits: Limits, release: string[]) {
  const {
    rows: [n],
  } = await c.query<Record<keyof Limits, number>>(
    `select (select count(*)::int from pos.outlet where archived_at is null and id<>all($1::uuid[])) outlets,
 (select count(*)::int from pos.register r join pos.outlet o on o.id=r.outlet_id where r.archived_at is null and o.archived_at is null and o.id<>all($1::uuid[])) registers,
 (select jsonb_array_length(profiles) from pos.tenant) profiles`,
    [release],
  );
  const over: Counts = {};
  for (const k of ["outlets", "registers", "profiles"] as const)
    if (limits[k] !== null && n[k] > limits[k]!) over[k] = n[k] - limits[k]!;
  return over;
}
const any = (n: Counts) => Object.keys(n).length > 0;
const refuse = (kind: Kind, counts: Counts) =>
  new AccessError(
    409,
    kind === "downgrade" ? "DOWNGRADE_BLOCKED" : "PLAN_CAP",
    {
      blockers: Object.keys(counts),
      counts,
    },
  );
// Archives the outlets the owner let go, or changes nothing and says why.
async function release(
  c: PoolClient,
  who: Who,
  limits: Limits,
  outlets: string[],
) {
  const counts: Counts = {};
  await c.query("savepoint release");
  const { rows } = await c.query(
    "select id from pos.outlet where id=any($1::uuid[]) and archived_at is null order by id",
    [outlets],
  );
  for (const { id } of rows)
    try {
      const a = await archive(c, id);
      const op = await note(c, who, "outlet.archived", id, {
        outlet: id,
        targetName: a.name,
        before: { status: a.before },
        after: { status: "archived" },
        detail: { reason: "Batas paket, dipilih pemilik" },
      });
      await emit(
        c,
        who,
        op,
        "outlet",
        id,
        a.result.version,
        "outlet.archived",
        { outlet_id: id },
        id,
      );
    } catch (e) {
      if (!(e instanceof AccessError) || e.code !== "OUTLET_BUSY") throw e;
      for (const [k, n] of Object.entries(e.details!.counts as Counts))
        counts[k] = (counts[k] ?? 0) + n;
    }
  if (!any(counts)) Object.assign(counts, await excess(c, limits, []));
  if (any(counts)) await c.query("rollback to savepoint release");
  else if (rows.length)
    await c.query("select pg_notify('pos_access',$1)", [who.tenant]);
  await c.query("release savepoint release");
  return counts;
}
async function adopt(c: PoolClient, who: Who, s: Sub, plan: string, l: Limits) {
  const {
    rows: [r],
  } = await c.query(
    `update pos.subscription set plan_code=$2,next_plan=null,change_at=null where id=$1 returning version::text`,
    [s.id, plan],
  );
  await entitle(c, who.tenant, s.id, l);
  const same = plan === s.plan;
  const op = await note(
    c,
    who,
    same ? "subscription.renewed" : "subscription.changed",
    s.id,
    same ? {} : { before: { plan: s.plan }, after: { plan } },
  );
  await emit(
    c,
    who,
    op,
    "subscription",
    s.id,
    r.version,
    "entitlement.changed",
    { subscription_id: s.id, plan, ...l },
  );
}
// Adds exactly one month. A paid period continues from its own end, so paying
// early or during grace neither loses nor gains days. 31 January stays the 31st.
async function extend(c: PoolClient, s: Sub, term: string) {
  const fresh =
    s.plan === "trial" || ["trial", "readonly", "archived"].includes(s.state);
  const {
    rows: [p],
  } = await c.query(
    `with b as (select case when $2 then now() else s.ends_at end since,case when $2 then now() else s.starts_at end anchor,t.timezone z
 from pos.subscription s join pos.tenant t on t.id=s.tenant_id where s.id=$1)
 select b.since,b.anchor,(select min(e) from generate_series(1,2400) k
 cross join lateral (select ((b.anchor at time zone b.z)+k*interval '1 month') at time zone b.z e) x where e>b.since+interval '15 days') as until from b`,
    [s.id, fresh],
  );
  await c.query(
    "update pos.subscription set state='active',starts_at=$2,ends_at=$3,change_at=case when next_plan is not null then $4::timestamptz end where id=$1",
    [s.id, p.anchor, p.until, p.since],
  );
  await c.query(
    "update pos.platform_invoice_term set period_from=$2,period_to=$3 where id=$1",
    [term, p.since, p.until],
  );
}
// Runs once per invoice. Returns what still blocks it, or nothing.
export async function apply(c: PoolClient, who: Who, i: Invoice) {
  if (i.applied_at) return {};
  const s = await current(c);
  if (i.kind === "start") {
    const counts = await release(c, who, i.limits, i.release);
    if (any(counts)) return counts;
    await extend(c, s, i.term);
    await adopt(c, who, s, i.plan, i.limits);
  } else if (i.kind === "upgrade") {
    await adopt(c, who, s, i.plan, i.limits);
    await c.query(
      "update pos.platform_invoice_term set period_from=now(),period_to=$2 where id=$1 and $2>now()",
      [i.term, s.ends_at],
    );
  } else {
    // The paid month always counts. Outlets are settled when the change is due.
    if (i.kind === "downgrade") await plan(c, s, i.plan);
    await extend(c, s, i.term);
    if (i.kind === "renew") await adopt(c, who, s, i.plan, i.limits);
  }
  await c.query(
    "update pos.platform_invoice_term set applied_at=now() where id=$1",
    [i.term],
  );
  await measure(c, who.tenant);
  return {};
}
async function plan(c: PoolClient, s: Sub, next: string | null) {
  await c.query(
    "update pos.subscription set next_plan=$2,change_at=case when $2::text is not null then ends_at end where id=$1",
    [s.id, next],
  );
}
async function cancelOpen(c: PoolClient) {
  await c.query(
    "update pos.platform_invoice set state='void' where state in ('open','overdue')",
  );
}
async function issue(
  c: PoolClient,
  who: Who,
  s: Sub,
  p: Plan,
  kind: Kind,
  amount: number,
  drop: string[],
  action: "invoice.issued" | "invoice.due",
) {
  const {
    rows: [i],
  } = await c.query(
    `insert into pos.platform_invoice(tenant_id,subscription_id,invoice_no,amount,due_at,state)
 select $1,$2,'RKV-'||to_char(now() at time zone 'Asia/Jakarta','YYYYMM')||'-'||lpad((count(*)+1)::text,4,'0'),$3,
 case when $4 then $5::timestamptz else now()+interval '3 days' end,'open' from pos.platform_invoice returning id,invoice_no,due_at`,
    [
      who.tenant,
      s.id,
      amount,
      s.state === "active" && ["renew", "downgrade"].includes(kind),
      s.ends_at,
    ],
  );
  await c.query(
    `insert into pos.platform_invoice_term(tenant_id,invoice_id,kind,plan_code,plan_revision,limits,release) values($1,$2,$3,$4,$5,$6,$7)`,
    [
      who.tenant,
      i.id,
      kind,
      p.code,
      p.revision,
      {
        outlets: p.outlets,
        registers: p.registers,
        profiles: p.profiles,
      } satisfies Limits,
      JSON.stringify(drop),
    ],
  );
  await note(c, who, action, s.id, {
    targetName: i.invoice_no,
    detail: { invoice_id: i.id, plan: p.code, amount },
  });
  return { invoice_ref: i.invoice_no as string, amount, due_at: i.due_at };
}
// Applies everything that time alone has already decided. Safe to repeat, and
// called before each use, so a stopped worker never leaves old rights in place.
export async function advance(c: PoolClient, who: Who) {
  let s = await load(c);
  if (!s) return;
  const held = await waiting(c);
  if (held && !any(await apply(c, who, held))) s = await current(c);
  if (s.due && s.paid_change && s.next_plan && s.next_plan !== "stop") {
    const {
      rows: [i],
    } = await c.query<Invoice>(
      INVOICE +
        " where t.kind='downgrade' and t.plan_code=$1 and t.applied_at is not null order by t.applied_at desc limit 1",
      [s.next_plan],
    );
    if (!any(await release(c, who, i.limits, i.release))) {
      await adopt(c, who, s, i.plan, i.limits);
      await measure(c, who.tenant);
      s = await current(c);
    }
  }
  const move = async (state: Stage) => {
    await c.query(
      "update pos.subscription set state=$2,next_plan=null,change_at=null where id=$1",
      [s.id, state],
    );
    await note(c, who, "subscription." + state, s.id, {
      before: { status: s.state },
      after: { status: state },
    });
    s = await current(c);
  };
  if (["trial", "active"].includes(s.state) && s.over) {
    // Stopping on purpose is not a late payment, so there is no grace period.
    await move(s.next_plan === "stop" || s.lapsed ? "readonly" : "grace");
    await c.query(
      `update pos.platform_invoice i set state='void' from pos.platform_invoice_term t
 where t.invoice_id=i.id and t.kind='upgrade' and i.state in ('open','overdue')`,
    );
  } else if (s.state === "grace" && s.lapsed) await move("readonly");
  else if (s.state === "readonly" && s.kept) {
    await move("archived");
    // Staff lose access through checked(). Open invitations would outlive it.
    await c.query(
      "update pos.staff_invitation set cancelled_at=now() where consumed_at is null and cancelled_at is null",
    );
    await c.query("select pg_notify('pos_access',$1)", [who.tenant]);
  }
  await c.query(
    `update pos.platform_invoice i set state=case when t.kind in ('renew','downgrade') then 'overdue' else 'void' end
 from pos.platform_invoice_term t where t.invoice_id=i.id and i.state='open' and i.due_at<=now()`,
  );
  if (!s.ending || s.over) return;
  if (s.state === "trial") {
    const told = await c.query(
      "select 1 from pos.audit_event where action='subscription.ending' and redacted->>'aggregate_id'=$1",
      [s.id],
    );
    if (!told.rowCount) await note(c, who, "subscription.ending", s.id);
  } else if (s.state === "active" && !s.next_plan && !(await waiting(c))) {
    const open = await c.query(
      `select 1 from pos.platform_invoice i join pos.platform_invoice_term t on t.invoice_id=i.id
 where i.state in ('open','overdue') and t.kind in ('renew','downgrade')`,
    );
    const p = (await plans(c)).get(s.plan);
    if (!open.rowCount && p)
      await issue(c, who, s, p, "renew", p.price, [], "invoice.due");
  }
}
function quote(s: Sub, now: Plan, p: Plan) {
  const kind = kindOf({ plan: s.plan, state: s.state, price: now.price }, p);
  return {
    kind,
    amount:
      kind === "upgrade"
        ? upgradePrice(p.price - now.price, s.days_left, s.days_period)
        : p.price,
  };
}
const settled = (s: Sub) =>
  s.paid_change && !!s.next_plan && s.next_plan !== "stop";
export async function order(
  c: PoolClient,
  who: Who,
  input: z.infer<typeof orderPlan>,
) {
  const s = await current(c);
  if (s.version !== input.expected_version)
    throw new AccessError(409, "VERSION_STALE");
  if (settled(s) || (await waiting(c)))
    throw new AccessError(409, "CHANGE_PENDING");
  const all = await plans(c),
    p = all.get(input.target_plan)!;
  const { kind, amount } = quote(s, all.get(s.plan)!, p);
  if (kind === "renew" && s.state === "active" && !s.renewable)
    throw new AccessError(409, "ALREADY_RENEWED");
  let drop: string[] = [];
  if (kind === "start" || kind === "downgrade") {
    let over = await excess(c, p, []);
    if (over.outlets && input.keep) {
      const { rows } = await c.query<{ id: string; state: string }>(
        `select o.id,${STATE} state from pos.outlet o where o.archived_at is null`,
      );
      const kept = rows.filter((o) => input.keep!.includes(o.id));
      if (
        kept.length !== input.keep.length ||
        !kept.some((o) => o.state === "active")
      )
        throw new AccessError(422, "INVALID_INPUT");
      drop = rows.filter((o) => !kept.includes(o)).map((o) => o.id);
      over = await excess(c, p, drop);
    }
    if (any(over)) throw refuse(kind, over);
  }
  await cancelOpen(c);
  await plan(c, s, null);
  return issue(c, who, s, p, kind, amount, drop, "invoice.issued");
}
export async function next(
  c: PoolClient,
  who: Who,
  input: z.infer<typeof planNext>,
) {
  const s = await current(c);
  if (s.version !== input.expected_version)
    throw new AccessError(409, "VERSION_STALE");
  if (settled(s) || (await waiting(c)))
    throw new AccessError(409, "CHANGE_PENDING");
  const stop = input.action === "stop";
  if (stop ? s.state !== "active" || s.next_plan : !s.next_plan)
    throw new AccessError(409, "CHANGE_PENDING");
  await cancelOpen(c);
  await plan(c, s, stop ? "stop" : null);
  await note(c, who, stop ? "subscription.stopped" : "subscription.kept", s.id);
  const after = await current(c);
  return {
    subscription_id: after.id,
    version: after.version,
    effective_date: after.end_day,
  };
}
export async function change(
  c: PoolClient,
  who: Who,
  id: string,
  input: z.infer<typeof changePlan>,
) {
  const s = await current(c);
  if (s.id !== id) throw new AccessError(404, "NOT_FOUND");
  const i = await invoice(c, input.invoice_ref);
  if (i.plan !== input.target_plan) throw new AccessError(422, "INVALID_INPUT");
  if (i.state === "void") throw new AccessError(409, "INVOICE_VOID");
  const later = i.kind === "downgrade";
  const done = async (day: string) => {
    const after = await current(c);
    return {
      subscription_id: after.id,
      version: after.version,
      effective_date: day,
    };
  };
  // The payment itself already applied it. Confirming again changes nothing.
  if (i.applied_at) {
    if (s.plan !== i.plan && s.next_plan !== i.plan)
      throw new AccessError(409, "INVOICE_USED");
    if (later && s.due && s.next_plan === i.plan)
      throw refuse(i.kind, await release(c, who, i.limits, i.release));
    return done(later ? (s.change_day ?? i.applied_day!) : i.applied_day!);
  }
  if (i.state !== "paid" && !(later && s.state === "active"))
    throw new AccessError(409, "INVOICE_UNPAID");
  const day = later ? s.end_day : s.today;
  if (input.effective_date !== day)
    throw new AccessError(422, "INVALID_EFFECTIVE_DATE", {
      effective_date: day,
    });
  if (i.state === "paid") {
    const counts = await apply(c, who, i);
    if (any(counts)) throw refuse(i.kind, counts);
    return done(day);
  }
  const counts = await excess(c, i.limits, i.release);
  if (any(counts)) throw refuse(i.kind, counts);
  if (s.next_plan !== i.plan) {
    await plan(c, s, i.plan);
    await note(c, who, "subscription.scheduled", s.id, {
      before: { plan: s.plan },
      after: { plan: i.plan },
      detail: { effective_date: day },
    });
  }
  return done(day);
}
export async function getPlan(c: PoolClient, id: string) {
  const s = await current(c);
  if (s.id !== id) throw new AccessError(404, "NOT_FOUND");
  const registers = await quota(c, "registers"),
    outlets = await quota(c, "outlets");
  return {
    subscription_id: s.id,
    plan: s.plan,
    register_limit: registers.limit ?? 2147483647,
    version: s.version,
    state: s.state,
    ends_at: s.ends_at,
    outlet_limit: outlets.limit,
  };
}
// Everything the owner's plan page shows, including the price before choosing.
export async function overview(c: PoolClient) {
  const s = await current(c),
    all = await plans(c),
    now = all.get(s.plan)!;
  const offers = [];
  for (const code of paidPlans) {
    const p = all.get(code)!,
      q = quote(s, now, p);
    offers.push({
      ...p,
      ...q,
      excess:
        q.kind === "start" || q.kind === "downgrade"
          ? await excess(c, p, [])
          : {},
    });
  }
  const { rows: invoices } = await c.query(
    `select i.invoice_no invoice_ref,i.amount::int,i.state,i.due_at,i.paid_at,t.kind,t.plan_code plan,t.applied_at is not null applied,t.period_from,t.period_to,
 (select coalesce(array_agg(o.name order by o.name),'{}') from pos.outlet o where t.release ? o.id::text and o.archived_at is null) release,
 (select count(*)::int from pos.platform_inbox b where b.invoice_id=i.id and b.outcome='review') review
 from pos.platform_invoice i join pos.platform_invoice_term t on t.invoice_id=i.id order by i.created_at desc,i.id limit 24`,
  );
  const { rows: outlets } = await c.query(
    `select o.id outlet_id,o.name,${STATE} state from pos.outlet o where o.archived_at is null order by o.created_at,o.id`,
  );
  const {
    rows: [{ until }],
  } = await c.query(
    `select $1::timestamptz+(select grace_days from public.pos_plan where code=$2 and effective_at<=now() order by revision desc limit 1)*interval '1 day' until`,
    [s.ends_at, s.plan],
  );
  return {
    subscription_id: s.id,
    version: s.version,
    plan: s.plan,
    plan_name: now.name,
    state: s.state,
    ends_at: s.ends_at,
    grace_until: until,
    archive_at: s.archive_at,
    timezone: s.timezone,
    today: s.today,
    end_day: s.end_day,
    next_plan: s.next_plan,
    change_at: s.change_at,
    settled: settled(s),
    change_due: s.due,
    renewable: s.renewable || s.state !== "active",
    usage: {
      outlets: await quota(c, "outlets"),
      registers: await quota(c, "registers"),
    },
    offers,
    invoices,
    outlets,
  };
}
