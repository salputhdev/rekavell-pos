// Export fixtures shared by the API and browser tests. Both businesses carry the
// same SKU, so a leaked file is recognisable by its product name only.
import type { Client } from "pg";
export async function stock(admin: Client, tenant: string, name: string) {
  const {
    rows: [product],
  } = await admin.query(
    "insert into pos.product(tenant_id,code,name,kind) values($1,'001',$2,'retail') returning id",
    [tenant, name],
  );
  await admin.query(
    "insert into pos.variant(tenant_id,product_id,sku,name,base_unit,tracking,offline_allowed) values($1,$2,'001',$3,'pcs','none',false)",
    [tenant, product.id, name],
  );
}
export async function queue(
  admin: Client,
  tenant: string,
  scope: { membership_id: string; outlet_id: string },
  watermark: { session: string; subject: string; authz_version: string },
) {
  const {
    rows: [job],
  } = await admin.query(
    `insert into pos.report_job(tenant_id,requested_by_id,outlet_id,report_key,filters,as_of,watermark,state)
 values($1,$2,$3,'iam-catalog','{}',now(),$4,'queued') returning id`,
    [tenant, scope.membership_id, scope.outlet_id, watermark],
  );
  return job.id as string;
}
