// Closes grants that ended on their own and prepares diagnostic files. Every
// read checks the grant again, so a stopped worker never leaves access open.
import { LIVE, end, view } from "../api/support";
import { db, scoped } from "../../packages/db";
export function support(tenant: string) {
  return scoped(tenant, async (c) => {
    await c.query("select pg_advisory_xact_lock(hashtextextended($1,0))", [
      tenant,
    ]);
    const { rows: over } = await c.query(
      `select g.id from pos.support_request q join pos.access_grant g on g.id=q.access_grant_id where q.ended_at is null and not ${LIVE}`,
    );
    for (const { id } of over) await end(c, tenant, id, "support.expired", "-");
    const { rows: files } = await c.query(
      "select id,kind from pos.support_file where state='queued' order by created_at limit 20 for update",
    );
    for (const f of files)
      await c.query(
        "update pos.support_file set state='ready',content=$2 where id=$1",
        [
          f.id,
          {
            view: f.kind,
            made_at: new Date(),
            ...(await view(c, f.kind)),
          },
        ],
      );
    return { ended: over.length, files: files.length };
  });
}
export async function supportAll() {
  const { rows } = await db.query(
    "select distinct tenant_id from public.pos_support_index",
  );
  for (const { tenant_id } of rows)
    try {
      await support(tenant_id);
    } catch {
      console.error("SUPPORT_RETRY");
    }
}
