// Local authorization probe for queued exports. No public URL or object-store writes.
import { scoped } from "../../packages/db";
import { checked } from "../api/scope";
import { identify } from "../api/factor";
import { AccessError } from "../api/organization";
import { localOrg } from "../../packages/db/local";

export async function publish(t: string, id: string) {
  if (!localOrg(process.env.DATABASE_URL!)) throw Error("LOCAL_ORG_ONLY");
  return scoped(t, async (c) => {
    const {
      rows: [snapshot],
    } = await c.query(
      "select watermark from pos.report_job where id=$1 and report_key='iam-catalog' and state='queued'",
      [id],
    );
    if (!snapshot) return null;
    const p = {
      sid: snapshot.watermark.session,
      subject: snapshot.watermark.subject,
    };
    try {
      await identify(c, p);
    } catch (e) {
      if (!(e instanceof AccessError)) throw e;
      // Signed out or expired: nobody can collect the file, so close the job.
      await c.query(
        "update pos.report_job set state='expired' where id=$1 and state='queued'",
        [id],
      );
      return null;
    }
    await c.query("select pg_advisory_xact_lock(hashtextextended($1,0))", [t]);
    const {
      rows: [job],
    } = await c.query(
      "select * from pos.report_job where id=$1 and report_key='iam-catalog' and state='queued' for update",
      [id],
    );
    if (!job) return null;
    const {
      rows: [active],
    } = await c.query(
      "select * from public.pos_scope where session_id=$1 order by seq desc limit 1",
      [p.sid],
    );
    const access = (await checked(c, p, t)).find(
      (a) =>
        a.membership_id === job.requested_by_id &&
        a.outlet_id === job.outlet_id &&
        a.authz_version === job.watermark.authz_version,
    );
    if (
      !access?.permissions.includes("report.download") ||
      active?.tenant_id !== t ||
      active.outlet_id !== job.outlet_id ||
      active.membership_id !== job.requested_by_id ||
      active.authz_version !== access.authz_version ||
      job.watermark.session !== p.sid ||
      job.watermark.subject !== p.subject
    ) {
      await c.query("update pos.report_job set state='expired' where id=$1", [
        id,
      ]);
      return null;
    }
    const { rows } = await c.query(
      "select sku,name from pos.variant where archived_at is null order by sku",
    );
    await c.query(
      "insert into pos.iam_file(tenant_id,job_id,content) values($1,$2,$3)",
      [t, id, JSON.stringify(rows)],
    );
    await c.query(
      "update pos.report_job set state='ready',file_key=$2 where id=$1",
      [id, "local/" + id],
    );
    const {
      rows: [grant],
    } = await c.query(
      "insert into pos.file_grant(tenant_id,report_job_id,membership_id,expires_at) values($1,$2,$3,now()+interval '5 minutes') returning id",
      [t, id, job.requested_by_id],
    );
    return grant.id as string;
  });
}
