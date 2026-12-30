-- Rekavell POS • DDS V1 • base migration for an EMPTY database
BEGIN;
SET LOCAL lock_timeout = '5s';
CREATE SCHEMA pos;
REVOKE ALL ON SCHEMA pos FROM PUBLIC;
CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA public;
SET LOCAL search_path = pg_catalog, pos, public;
CREATE FUNCTION pos.guard_row() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
 IF TG_OP='DELETE' OR TG_ARGV[0]='fixed' THEN
   RAISE EXCEPTION 'immutable row' USING ERRCODE='23514';
 END IF;
 IF NEW.id<>OLD.id OR NEW.created_at<>OLD.created_at OR
    (to_jsonb(NEW)->>'tenant_id') IS DISTINCT FROM (to_jsonb(OLD)->>'tenant_id') THEN
   RAISE EXCEPTION 'immutable key' USING ERRCODE='23514';
 END IF;
 NEW.version := OLD.version+1;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION pos.guard_row() FROM PUBLIC;

CREATE TABLE pos.tenant (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  name text NOT NULL,
  locale text NOT NULL,
  timezone text NOT NULL,
  profiles jsonb NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  CHECK (btrim(name)<>''),
  CHECK (btrim(locale)<>''),
  CHECK (btrim(timezone)<>''),
  CHECK (state IN ('trial', 'active', 'suspended', 'archived')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.tenant IS 'Profil usaha dan bahasa operasional';
CREATE TABLE pos.onboarding_step (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  step_key text NOT NULL,
  completed_at timestamptz,
  details jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, step_key),
  CHECK (btrim(step_key)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.onboarding_step IS 'Progres aktivasi pemilik';
CREATE TABLE pos.membership (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  subject_id text NOT NULL,
  display_name text NOT NULL,
  authz_version bigint NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, subject_id),
  CHECK (btrim(subject_id)<>''),
  CHECK (btrim(display_name)<>''),
  CHECK (authz_version>=0),
  CHECK (state IN ('invited', 'active', 'blocked', 'archived')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.membership IS 'Identitas terverifikasi dari Better Auth di usaha ini';
CREATE TABLE pos.outlet (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  code text NOT NULL,
  name text NOT NULL,
  timezone text NOT NULL,
  cutoff time NOT NULL,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, code),
  CHECK (btrim(code)<>''),
  CHECK (btrim(name)<>''),
  CHECK (btrim(timezone)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.outlet IS 'Cabang dan batas hari buku setempat';
CREATE TABLE pos.outlet_policy (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  revision bigint NOT NULL,
  effective_at timestamptz NOT NULL,
  rules jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, revision),
  CHECK (revision>0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.outlet_policy IS 'Aturan operasional berversi';
CREATE TABLE pos.role_assignment (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL,
  outlet_id uuid,
  role_code text NOT NULL,
  permissions jsonb NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (btrim(role_code)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.role_assignment IS 'Peran pada satu cabang atau semua cabang';
CREATE TABLE pos.session_revocation (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  membership_id uuid NOT NULL,
  session_ref text NOT NULL,
  authz_version bigint NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, session_ref),
  CHECK (btrim(session_ref)<>''),
  CHECK (authz_version>=0),
  CHECK (btrim(reason)<>'')
);
COMMENT ON TABLE pos.session_revocation IS 'Pencabutan hak sesi yang terdokumentasi';
CREATE TABLE pos.approval (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  requester_id uuid NOT NULL,
  approver_id uuid,
  revision bigint NOT NULL,
  amount bigint,
  reason text NOT NULL,
  expires_at timestamptz NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (requester_id<>approver_id),
  CHECK (revision>0),
  CHECK (amount>=0),
  CHECK (btrim(reason)<>''),
  CHECK (state IN ('pending', 'approved', 'rejected', 'expired')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.approval IS 'Persetujuan nilai dan revisi tertentu';
CREATE TABLE pos.approval_use (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  approval_id uuid NOT NULL,
  operation_id uuid NOT NULL,
  used_by_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, approval_id)
);
COMMENT ON TABLE pos.approval_use IS 'Bukti konsumsi persetujuan sekali';
CREATE TABLE pos.register (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  code text NOT NULL,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, code),
  UNIQUE (tenant_id, outlet_id, id),
  UNIQUE (tenant_id, id, outlet_id),
  CHECK (btrim(code)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.register IS 'Terminal logis milik outlet';
CREATE TABLE pos.drawer (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  code text NOT NULL,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, code),
  UNIQUE (tenant_id, outlet_id, id),
  UNIQUE (tenant_id, id, outlet_id),
  CHECK (btrim(code)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.drawer IS 'Laci fisik milik outlet';
CREATE TABLE pos.device (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  key_ref text NOT NULL,
  label text NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, key_ref),
  CHECK (btrim(key_ref)<>''),
  CHECK (btrim(label)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.device IS 'Perangkat terdaftar dan identitas kunci';
CREATE TABLE pos.pair_token (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  register_id uuid NOT NULL,
  token_digest text NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, token_digest),
  UNIQUE (tenant_id, id, register_id),
  CHECK (btrim(token_digest)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.pair_token IS 'Token aktivasi tersamar sekali pakai';
CREATE TABLE pos.device_binding (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL,
  register_id uuid NOT NULL,
  drawer_id uuid NOT NULL,
  outlet_id uuid NOT NULL,
  pair_token_id uuid NOT NULL,
  paired_at timestamptz NOT NULL,
  unpaired_at timestamptz,
  printer_test_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, pair_token_id),
  UNIQUE (tenant_id, id, device_id, register_id, drawer_id, outlet_id),
  CHECK (version>0)
);
COMMENT ON TABLE pos.device_binding IS 'Penempatan perangkat pada terminal';
CREATE TABLE pos.device_epoch (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  binding_id uuid NOT NULL,
  device_id uuid NOT NULL,
  register_id uuid NOT NULL,
  drawer_id uuid NOT NULL,
  outlet_id uuid NOT NULL,
  epoch bigint NOT NULL,
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, device_id, epoch),
  UNIQUE (tenant_id, register_id, epoch),
  UNIQUE (tenant_id, id, device_id, epoch),
  UNIQUE (tenant_id, id, register_id, drawer_id, outlet_id),
  CHECK (epoch>0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.device_epoch IS 'Generasi urutan lokal setelah pairing';
CREATE TABLE pos.shift (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  register_id uuid NOT NULL,
  drawer_id uuid NOT NULL,
  device_epoch_id uuid NOT NULL,
  cashier_id uuid NOT NULL,
  business_date date NOT NULL,
  timezone text NOT NULL,
  opened_at timestamptz NOT NULL,
  closed_at timestamptz,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, id, outlet_id),
  UNIQUE (tenant_id, id, device_epoch_id),
  CHECK (((state='closed')=(closed_at IS NOT NULL)) AND (closed_at IS NULL OR closed_at>=opened_at)),
  CHECK (btrim(timezone)<>''),
  CHECK (state IN ('open', 'counting', 'review', 'closed')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.shift IS 'Periode pertanggungjawaban kasir';
CREATE TABLE pos.opening_count (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL,
  denomination bigint NOT NULL,
  pieces bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, shift_id, denomination),
  CHECK (denomination>0),
  CHECK (pieces>=0)
);
COMMENT ON TABLE pos.opening_count IS 'Pecahan modal awal';
CREATE TABLE pos.closing_count (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL,
  counted_by_id uuid NOT NULL,
  round_no bigint NOT NULL,
  denomination bigint NOT NULL,
  pieces bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, shift_id, round_no, denomination),
  CHECK (round_no>0),
  CHECK (denomination>0),
  CHECK (pieces>=0)
);
COMMENT ON TABLE pos.closing_count IS 'Pecahan fisik per hitungan buta';
CREATE TABLE pos.shift_close (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL,
  expected bigint NOT NULL,
  physical bigint NOT NULL,
  last_seq bigint NOT NULL,
  reviewer_id uuid NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, shift_id),
  CHECK (physical>=0),
  CHECK (last_seq>=0),
  CHECK (btrim(reason)<>'')
);
COMMENT ON TABLE pos.shift_close IS 'Hasil kunci shift dan batas sinkronisasi';
CREATE TABLE pos.day_close (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  business_date date NOT NULL,
  totals jsonb NOT NULL,
  closed_by_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, business_date)
);
COMMENT ON TABLE pos.day_close IS 'Ringkasan hari usaha terkunci';
CREATE TABLE pos.discrepancy (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  owner_id uuid,
  amount bigint,
  reason text NOT NULL,
  state text NOT NULL,
  resolution jsonb,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (btrim(reason)<>''),
  CHECK (state IN ('open', 'review', 'resolved')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.discrepancy IS 'Investigasi selisih dan bukti penyelesaian';
CREATE TABLE pos.operation (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL,
  actor_ref text NOT NULL,
  outlet_id uuid,
  action text NOT NULL,
  input_digest text NOT NULL,
  status text NOT NULL,
  result jsonb,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (btrim(actor_ref)<>''),
  CHECK (btrim(action)<>''),
  CHECK (btrim(input_digest)<>''),
  CHECK (status IN ('running', 'committed', 'conflict')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.operation IS 'Kunci pengulangan per perintah dengan ID dari klien';
CREATE TABLE pos.document (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL,
  operation_id uuid NOT NULL,
  outlet_id uuid,
  kind text NOT NULL,
  doc_no text NOT NULL,
  occurred_at timestamptz NOT NULL,
  business_date date NOT NULL,
  timezone text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, kind, doc_no),
  CHECK (btrim(kind)<>''),
  CHECK (btrim(doc_no)<>''),
  CHECK (btrim(timezone)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.document IS 'Registri sumber mutasi dengan ID dokumen bisnis';
CREATE TABLE pos.attachment_link (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  object_key text NOT NULL,
  digest text NOT NULL,
  mime_type text NOT NULL,
  uploaded_by_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id, object_key),
  CHECK (btrim(object_key)<>''),
  CHECK (btrim(digest)<>''),
  CHECK (btrim(mime_type)<>'')
);
COMMENT ON TABLE pos.attachment_link IS 'Bukti privat dan sidik berkas';
CREATE TABLE pos.audit_event (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  operation_id uuid,
  document_id uuid,
  actor_ref text NOT NULL,
  outlet_id uuid,
  action text NOT NULL,
  occurred_at timestamptz NOT NULL,
  redacted jsonb NOT NULL,
  correlation_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (btrim(actor_ref)<>''),
  CHECK (btrim(action)<>'')
);
COMMENT ON TABLE pos.audit_event IS 'Jejak tindakan tanpa rahasia';
CREATE TABLE pos.outbox (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  operation_id uuid NOT NULL,
  outlet_id uuid,
  occurred_at timestamptz NOT NULL,
  correlation_id uuid NOT NULL,
  aggregate_id uuid NOT NULL,
  aggregate_type text NOT NULL,
  aggregate_version bigint NOT NULL,
  event_type text NOT NULL,
  schema_version bigint NOT NULL,
  payload jsonb NOT NULL,
  state text NOT NULL,
  next_attempt_at timestamptz NOT NULL,
  lease_until timestamptz,
  attempts bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, aggregate_type, aggregate_id, aggregate_version, event_type),
  CHECK (btrim(aggregate_type)<>''),
  CHECK (aggregate_version>0),
  CHECK (btrim(event_type)<>''),
  CHECK (schema_version>0),
  CHECK (state IN ('ready', 'leased', 'sent', 'dead')),
  CHECK (attempts>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.outbox IS 'Niat pengiriman setelah commit';
CREATE TABLE pos.consumer_inbox (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outbox_id uuid NOT NULL,
  consumer text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outbox_id, consumer),
  CHECK (btrim(consumer)<>'')
);
COMMENT ON TABLE pos.consumer_inbox IS 'Dedup efek konsumen internal';
CREATE TABLE pos.notification_job (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  audit_event_id uuid NOT NULL,
  channel text NOT NULL,
  recipient_ref text NOT NULL,
  state text NOT NULL,
  next_attempt_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, audit_event_id, channel, recipient_ref),
  CHECK (btrim(channel)<>''),
  CHECK (btrim(recipient_ref)<>''),
  CHECK (state IN ('queued', 'sending', 'sent', 'failed')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.notification_job IS 'Antrean pesan dengan tujuan tersamar';
CREATE TABLE pos.delivery_attempt (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  notification_job_id uuid NOT NULL,
  attempt_no bigint NOT NULL,
  status text NOT NULL,
  provider_ref text,
  error_code text,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, notification_job_id, attempt_no),
  CHECK (attempt_no>0),
  CHECK (btrim(status)<>''),
  CHECK (btrim(provider_ref)<>''),
  CHECK (btrim(error_code)<>'')
);
COMMENT ON TABLE pos.delivery_attempt IS 'Hasil pengiriman per percobaan';
CREATE TABLE pos.catalog_version (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  revision bigint NOT NULL,
  published_at timestamptz,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, revision),
  CHECK (revision>0),
  CHECK (state IN ('staged', 'live', 'retired')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.catalog_version IS 'Versi katalog yang dapat diterbitkan';
CREATE TABLE pos.import_batch (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  file_key text NOT NULL,
  digest text NOT NULL,
  catalog_version_id uuid NOT NULL,
  preview_version bigint NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, catalog_version_id),
  CHECK (btrim(file_key)<>''),
  CHECK (btrim(digest)<>''),
  CHECK (preview_version>0),
  CHECK (state IN ('draft', 'validated', 'published', 'failed')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.import_batch IS 'Berkas dan versi pratinjau impor';
CREATE TABLE pos.import_row (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  import_batch_id uuid NOT NULL,
  line_no bigint NOT NULL,
  raw_data jsonb NOT NULL,
  errors jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, import_batch_id, line_no),
  CHECK (line_no>0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.import_row IS 'Baris mentah beserta masalah validasi';
CREATE TABLE pos.product (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  code text NOT NULL,
  name text NOT NULL,
  kind text NOT NULL,
  category text,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, code),
  CHECK (btrim(code)<>''),
  CHECK (btrim(name)<>''),
  CHECK (kind IN ('retail', 'menu', 'ingredient', 'service', 'package')),
  CHECK (btrim(category)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.product IS 'Barang, menu, paket atau layanan';
CREATE TABLE pos.variant (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL,
  sku text NOT NULL,
  name text NOT NULL,
  base_unit text NOT NULL,
  tracking text NOT NULL,
  offline_allowed boolean NOT NULL,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, sku),
  CHECK (btrim(sku)<>''),
  CHECK (btrim(name)<>''),
  CHECK (btrim(base_unit)<>''),
  CHECK (tracking IN ('none', 'lot', 'serial')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.variant IS 'SKU dasar dan kebijakan pelacakan';
CREATE TABLE pos.catalog_item (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  catalog_version_id uuid NOT NULL,
  variant_id uuid NOT NULL,
  snapshot jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, catalog_version_id, variant_id)
);
COMMENT ON TABLE pos.catalog_item IS 'Snapshot varian per penerbitan';
CREATE TABLE pos.unit_conversion (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  variant_id uuid NOT NULL,
  unit_code text NOT NULL,
  factor numeric(24,6) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, variant_id, unit_code),
  UNIQUE (tenant_id, id, variant_id),
  CHECK (btrim(unit_code)<>''),
  CHECK (factor>0),
  CHECK (factor<>'NaN'::numeric),
  CHECK (version>0)
);
COMMENT ON TABLE pos.unit_conversion IS 'Faktor satuan jual ke unit stok dasar';
CREATE TABLE pos.barcode (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  unit_conversion_id uuid NOT NULL,
  code text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, code),
  CHECK (btrim(code)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.barcode IS 'Kode pindai dengan nol di depan';
CREATE TABLE pos.price_version (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  revision bigint NOT NULL,
  state text NOT NULL,
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, revision),
  CHECK (revision>0),
  CHECK (state IN ('staged', 'live', 'retired')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.price_version IS 'Paket harga dengan masa berlaku';
CREATE TABLE pos.price_rule (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  price_version_id uuid NOT NULL,
  outlet_id uuid,
  unit_conversion_id uuid NOT NULL,
  tier text NOT NULL,
  min_qty numeric(24,6) NOT NULL,
  max_qty numeric(24,6),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  amount bigint NOT NULL,
  enabled boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (max_qty>min_qty),
  CHECK (ends_at>starts_at),
  CHECK (btrim(tier)<>''),
  CHECK (min_qty>=0),
  CHECK (min_qty<>'NaN'::numeric),
  CHECK (max_qty>0),
  CHECK (max_qty<>'NaN'::numeric),
  CHECK (amount>=0),
  CHECK (version>0),
  EXCLUDE USING gist (tenant_id WITH =, price_version_id WITH =, unit_conversion_id WITH =, tier WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&, numrange(min_qty, max_qty, '[)') WITH &&) WHERE (enabled AND outlet_id IS NULL),
  EXCLUDE USING gist (tenant_id WITH =, price_version_id WITH =, outlet_id WITH =, unit_conversion_id WITH =, tier WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&, numrange(min_qty, max_qty, '[)') WITH &&) WHERE (enabled AND outlet_id IS NOT NULL)
);
COMMENT ON TABLE pos.price_rule IS 'Harga per tingkat, interval jumlah dan waktu';
CREATE TABLE pos.promotion (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  code text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  rules jsonb NOT NULL,
  quota bigint,
  used bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, code),
  CHECK (ends_at>starts_at),
  CHECK (used<=quota),
  CHECK (btrim(code)<>''),
  CHECK (quota>0),
  CHECK (used>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.promotion IS 'Promo berdasarkan syarat dan kuota';
CREATE TABLE pos.tax_rule (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  code text NOT NULL,
  revision bigint NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  rate numeric(24,6) NOT NULL,
  basis text NOT NULL,
  rounding text NOT NULL,
  enabled boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, code, revision),
  CHECK (ends_at>starts_at),
  CHECK (btrim(code)<>''),
  CHECK (revision>0),
  CHECK (rate>=0),
  CHECK (rate<>'NaN'::numeric),
  CHECK (btrim(basis)<>''),
  CHECK (btrim(rounding)<>''),
  CHECK (version>0),
  EXCLUDE USING gist (tenant_id WITH =, outlet_id WITH =, code WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&) WHERE (enabled)
);
COMMENT ON TABLE pos.tax_rule IS 'Aturan tarif dan basis berversi';
CREATE TABLE pos.service_charge_rule (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  revision bigint NOT NULL,
  rate numeric(24,6) NOT NULL,
  basis text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, revision),
  CHECK (ends_at>starts_at),
  CHECK (revision>0),
  CHECK (rate>=0),
  CHECK (rate<>'NaN'::numeric),
  CHECK (btrim(basis)<>''),
  CHECK (version>0),
  EXCLUDE USING gist (tenant_id WITH =, outlet_id WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&)
);
COMMENT ON TABLE pos.service_charge_rule IS 'Biaya layanan berdasarkan outlet';
CREATE TABLE pos.receipt_template (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  revision bigint NOT NULL,
  template jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, revision),
  CHECK (revision>0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.receipt_template IS 'Tata letak struk versi tertentu';
CREATE TABLE pos.supplier (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  code text NOT NULL,
  name text NOT NULL,
  contact_ref text,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, code),
  CHECK (btrim(code)<>''),
  CHECK (btrim(name)<>''),
  CHECK (btrim(contact_ref)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.supplier IS 'Mitra pemasok dan kontak terlindungi';
CREATE TABLE pos.purchase_order (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  supplier_id uuid NOT NULL,
  outlet_id uuid NOT NULL,
  approval_id uuid,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id),
  CHECK (state IN ('draft', 'submitted', 'approved', 'partial', 'received', 'closed', 'cancelled')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.purchase_order IS 'Pesanan pembelian pada pemasok';
CREATE TABLE pos.po_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  purchase_order_id uuid NOT NULL,
  line_no bigint NOT NULL,
  unit_conversion_id uuid NOT NULL,
  qty numeric(24,6) NOT NULL,
  factor numeric(24,6) NOT NULL,
  unit_cost numeric(24,6) NOT NULL,
  closed_qty numeric(24,6) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, purchase_order_id, line_no),
  UNIQUE (tenant_id, id, purchase_order_id),
  CHECK (closed_qty<=qty*factor),
  CHECK (line_no>0),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric),
  CHECK (factor>0),
  CHECK (factor<>'NaN'::numeric),
  CHECK (unit_cost>=0),
  CHECK (unit_cost<>'NaN'::numeric),
  CHECK (closed_qty>=0),
  CHECK (closed_qty<>'NaN'::numeric),
  CHECK (version>0)
);
COMMENT ON TABLE pos.po_line IS 'Unit pemesanan dan kuantitas dasar';
CREATE TABLE pos.goods_receipt (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  purchase_order_id uuid NOT NULL,
  delivery_ref text NOT NULL,
  stock_location_id uuid NOT NULL,
  received_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id),
  UNIQUE (tenant_id, purchase_order_id, delivery_ref),
  UNIQUE (tenant_id, id, purchase_order_id),
  CHECK (btrim(delivery_ref)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.goods_receipt IS 'Dokumen penerimaan parsial';
CREATE TABLE pos.receipt_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  purchase_order_id uuid NOT NULL,
  goods_receipt_id uuid NOT NULL,
  po_line_id uuid NOT NULL,
  lot_id uuid,
  line_no bigint NOT NULL,
  good numeric(24,6) NOT NULL,
  damaged numeric(24,6) NOT NULL,
  landed_cost bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, goods_receipt_id, line_no),
  CHECK (good+damaged>0),
  CHECK (line_no>0),
  CHECK (good>=0),
  CHECK (good<>'NaN'::numeric),
  CHECK (damaged>=0),
  CHECK (damaged<>'NaN'::numeric),
  CHECK (landed_cost>=0)
);
COMMENT ON TABLE pos.receipt_line IS 'Penerimaan baik dan rusak per baris';
CREATE TABLE pos.supplier_claim (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  receipt_line_id uuid NOT NULL,
  qty numeric(24,6) NOT NULL,
  resolution text,
  state text NOT NULL,
  replacement_id uuid,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric),
  CHECK (btrim(resolution)<>''),
  CHECK (state IN ('open', 'credited', 'replaced', 'rejected')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.supplier_claim IS 'Klaim penggantian atau kredit';
CREATE TABLE pos.stock_location (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  code text NOT NULL,
  kind text NOT NULL,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, code),
  CHECK (btrim(code)<>''),
  CHECK (kind IN ('sale', 'quarantine', 'transit', 'production')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.stock_location IS 'Posisi fisik dan transit terpisah';
CREATE TABLE pos.lot (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  variant_id uuid NOT NULL,
  code text NOT NULL,
  expires_on date,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, variant_id, code),
  UNIQUE (tenant_id, id, variant_id),
  CHECK (btrim(code)<>''),
  CHECK (state IN ('released', 'held', 'recalled', 'expired')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.lot IS 'Batch barang dan tanggal kedaluwarsa';
CREATE TABLE pos.serial_unit (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  variant_id uuid NOT NULL,
  serial_no text NOT NULL,
  lot_id uuid,
  stock_location_id uuid,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, variant_id, serial_no),
  CHECK (btrim(serial_no)<>''),
  CHECK (state IN ('available', 'held', 'transit', 'sold', 'quarantine', 'retired')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.serial_unit IS 'Posisi tunggal tiap unit berseri';
CREATE TABLE pos.stock_balance (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  location_id uuid NOT NULL,
  variant_id uuid NOT NULL,
  lot_id uuid,
  on_hand numeric(24,6) NOT NULL,
  reserved numeric(24,6) NOT NULL,
  granted numeric(24,6) NOT NULL,
  carrying_value bigint NOT NULL,
  posting_seq bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, id, variant_id, location_id),
  CHECK (on_hand>=reserved+granted),
  CHECK (on_hand>0 OR carrying_value=0),
  CHECK (on_hand>=0),
  CHECK (on_hand<>'NaN'::numeric),
  CHECK (reserved>=0),
  CHECK (reserved<>'NaN'::numeric),
  CHECK (granted>=0),
  CHECK (granted<>'NaN'::numeric),
  CHECK (carrying_value>=0),
  CHECK (posting_seq>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.stock_balance IS 'Saldo cepat dengan jumlah terikat';
CREATE TABLE pos.stock_move (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  stock_balance_id uuid NOT NULL,
  variant_id uuid NOT NULL,
  location_id uuid NOT NULL,
  document_id uuid NOT NULL,
  line_no bigint NOT NULL,
  kind text NOT NULL,
  posting_seq bigint NOT NULL,
  qty_delta numeric(24,6) NOT NULL,
  value_delta bigint NOT NULL,
  unit_cost numeric(24,6) NOT NULL,
  occurred_at timestamptz NOT NULL,
  reason text NOT NULL,
  reversal_id uuid,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, id, stock_balance_id),
  UNIQUE (tenant_id, stock_balance_id, posting_seq),
  UNIQUE (tenant_id, document_id, line_no, kind, stock_balance_id),
  CHECK (qty_delta<>0 OR value_delta<>0),
  CHECK (line_no>0),
  CHECK (btrim(kind)<>''),
  CHECK (posting_seq>0),
  CHECK (qty_delta<>'NaN'::numeric),
  CHECK (unit_cost>=0),
  CHECK (unit_cost<>'NaN'::numeric),
  CHECK (btrim(reason)<>'')
);
COMMENT ON TABLE pos.stock_move IS 'Jurnal jumlah dan nilai bertanda per saldo';
CREATE TABLE pos.stock_hold (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  stock_balance_id uuid NOT NULL,
  document_id uuid NOT NULL,
  reason text NOT NULL,
  qty numeric(24,6) NOT NULL,
  released_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (btrim(reason)<>''),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric),
  CHECK (version>0)
);
COMMENT ON TABLE pos.stock_hold IS 'Penahanan jual karena inspeksi atau recall';
CREATE TABLE pos.stock_reservation (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  stock_balance_id uuid NOT NULL,
  sale_line_id uuid NOT NULL,
  payment_attempt_id uuid,
  qty numeric(24,6) NOT NULL,
  expires_at timestamptz,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric),
  CHECK (state IN ('active', 'consumed', 'released')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.stock_reservation IS 'Hak stok online untuk order aktif';
CREATE TABLE pos.stock_count (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  stock_location_id uuid NOT NULL,
  document_id uuid NOT NULL,
  approval_id uuid,
  cutoff_seq bigint NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id),
  CHECK (cutoff_seq>=0),
  CHECK (state IN ('draft', 'frozen', 'approved', 'void')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.stock_count IS 'Sesi opname berdasarkan lokasi';
CREATE TABLE pos.count_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  stock_count_id uuid NOT NULL,
  stock_balance_id uuid NOT NULL,
  expected numeric(24,6) NOT NULL,
  counted numeric(24,6),
  watermark bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, stock_count_id, stock_balance_id),
  CHECK (expected>=0),
  CHECK (expected<>'NaN'::numeric),
  CHECK (counted>=0),
  CHECK (counted<>'NaN'::numeric),
  CHECK (watermark>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.count_line IS 'Hasil fisik, null berarti belum dihitung';
CREATE TABLE pos.transfer (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  origin_id uuid NOT NULL,
  destination_id uuid NOT NULL,
  transit_id uuid NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id),
  CHECK (origin_id<>destination_id AND transit_id NOT IN (origin_id,destination_id)),
  CHECK (state IN ('draft', 'approved', 'in_transit', 'partial', 'received', 'disputed', 'cancelled')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.transfer IS 'Perpindahan antar lokasi melalui transit';
CREATE TABLE pos.transfer_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  transfer_id uuid NOT NULL,
  line_no bigint NOT NULL,
  variant_id uuid NOT NULL,
  lot_id uuid,
  qty numeric(24,6) NOT NULL,
  unit_cost numeric(24,6) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, transfer_id, line_no),
  CHECK (line_no>0),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric),
  CHECK (unit_cost>=0),
  CHECK (unit_cost<>'NaN'::numeric),
  CHECK (version>0)
);
COMMENT ON TABLE pos.transfer_line IS 'Unit dan biaya yang dikirim';
CREATE TABLE pos.transfer_receipt (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  transfer_line_id uuid NOT NULL,
  receipt_ref text NOT NULL,
  received numeric(24,6) NOT NULL,
  received_by_id uuid NOT NULL,
  occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, transfer_line_id, receipt_ref),
  CHECK (btrim(receipt_ref)<>''),
  CHECK (received>0),
  CHECK (received<>'NaN'::numeric)
);
COMMENT ON TABLE pos.transfer_receipt IS 'Bukti penerimaan parsial per baris';
CREATE TABLE pos.transit_balance (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  transfer_line_id uuid NOT NULL,
  remaining numeric(24,6) NOT NULL,
  carrying_value bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, transfer_line_id),
  CHECK (remaining>=0),
  CHECK (remaining<>'NaN'::numeric),
  CHECK (carrying_value>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.transit_balance IS 'Sisa jumlah dan nilai di perjalanan';
CREATE TABLE pos.offline_grant (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  device_epoch_id uuid NOT NULL,
  shift_id uuid NOT NULL,
  catalog_version_id uuid NOT NULL,
  price_version_id uuid NOT NULL,
  issued_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  receipt_limit bigint NOT NULL,
  amount_limit bigint NOT NULL,
  used_count bigint NOT NULL,
  used_amount bigint NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, id, device_epoch_id),
  CHECK (expires_at>issued_at),
  CHECK (used_count<=receipt_limit AND used_amount<=amount_limit),
  CHECK (receipt_limit>0),
  CHECK (amount_limit>0),
  CHECK (used_count>=0),
  CHECK (used_amount>=0),
  CHECK (state IN ('active', 'draining', 'revoked', 'closed')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.offline_grant IS 'Izin terbatas untuk satu perangkat dan shift';
CREATE TABLE pos.grant_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  offline_grant_id uuid NOT NULL,
  stock_balance_id uuid NOT NULL,
  issued numeric(24,6) NOT NULL,
  consumed numeric(24,6) NOT NULL,
  released numeric(24,6) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, offline_grant_id, stock_balance_id),
  CHECK (consumed+released<=issued),
  CHECK (issued>0),
  CHECK (issued<>'NaN'::numeric),
  CHECK (consumed>=0),
  CHECK (consumed<>'NaN'::numeric),
  CHECK (released>=0),
  CHECK (released<>'NaN'::numeric),
  CHECK (version>0)
);
COMMENT ON TABLE pos.grant_line IS 'Jatah per saldo yang belum digunakan';
CREATE TABLE pos.device_cursor (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  device_epoch_id uuid NOT NULL,
  last_ack bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, device_epoch_id),
  CHECK (last_ack>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.device_cursor IS 'Nomor urut terakhir yang diakui tanpa celah';
CREATE TABLE pos.sync_operation (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  device_id uuid NOT NULL,
  device_epoch_id uuid NOT NULL,
  epoch bigint NOT NULL,
  seq bigint NOT NULL,
  operation_id uuid NOT NULL,
  offline_grant_id uuid NOT NULL,
  occurred_at timestamptz NOT NULL,
  payload_digest text NOT NULL,
  state text NOT NULL,
  decision jsonb,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, device_id, epoch, seq),
  UNIQUE (tenant_id, operation_id),
  CHECK (epoch>0),
  CHECK (seq>0),
  CHECK (btrim(payload_digest)<>''),
  CHECK (state IN ('received', 'gap', 'applied', 'conflict', 'resolved')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.sync_operation IS 'Perintah lokal yang diterima server';
CREATE TABLE pos.sales_order (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  outlet_id uuid NOT NULL,
  shift_id uuid NOT NULL,
  customer_id uuid,
  price_version_id uuid NOT NULL,
  channel text NOT NULL,
  state text NOT NULL,
  subtotal bigint NOT NULL,
  discount bigint NOT NULL,
  tax bigint NOT NULL,
  service_fee bigint NOT NULL,
  rounding bigint NOT NULL,
  total bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id),
  UNIQUE (tenant_id, id, outlet_id),
  UNIQUE (tenant_id, id, shift_id),
  CHECK (subtotal>=discount AND total=subtotal-discount+tax+service_fee+rounding),
  CHECK (btrim(channel)<>''),
  CHECK (state IN ('draft', 'held', 'open', 'confirmed', 'completed', 'cancelled')),
  CHECK (subtotal>=0),
  CHECK (discount>=0),
  CHECK (tax>=0),
  CHECK (service_fee>=0),
  CHECK (total>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.sales_order IS 'Pesanan dan total final per outlet';
CREATE TABLE pos.sale_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  line_no bigint NOT NULL,
  variant_id uuid NOT NULL,
  unit_conversion_id uuid NOT NULL,
  qty numeric(24,6) NOT NULL,
  factor numeric(24,6) NOT NULL,
  unit_price bigint NOT NULL,
  gross bigint NOT NULL,
  discount bigint NOT NULL,
  tax bigint NOT NULL,
  service_fee bigint NOT NULL,
  net bigint NOT NULL,
  unit_cost numeric(24,6),
  rules jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, order_id, line_no),
  UNIQUE (tenant_id, id, order_id),
  CHECK (discount<=gross AND net=gross-discount+tax+service_fee),
  CHECK (line_no>0),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric),
  CHECK (factor>0),
  CHECK (factor<>'NaN'::numeric),
  CHECK (unit_price>=0),
  CHECK (gross>=0),
  CHECK (discount>=0),
  CHECK (tax>=0),
  CHECK (service_fee>=0),
  CHECK (net>=0),
  CHECK (unit_cost>=0),
  CHECK (unit_cost<>'NaN'::numeric),
  CHECK (version>0)
);
COMMENT ON TABLE pos.sale_line IS 'Snapshot harga dan biaya per baris';
CREATE TABLE pos.order_snapshot (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  revision bigint NOT NULL,
  snapshot jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, order_id, revision),
  CHECK (revision>0)
);
COMMENT ON TABLE pos.order_snapshot IS 'Revisi pesanan untuk cetak dan audit';
CREATE TABLE pos.sale_line_lot (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  sale_line_id uuid NOT NULL,
  lot_id uuid,
  serial_unit_id uuid,
  qty numeric(24,6) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (lot_id IS NOT NULL OR serial_unit_id IS NOT NULL),
  CHECK (serial_unit_id IS NULL OR qty=1),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric)
);
COMMENT ON TABLE pos.sale_line_lot IS 'Alokasi asal lot atau seri per penjualan';
CREATE TABLE pos.redemption (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  promotion_id uuid NOT NULL,
  order_id uuid NOT NULL,
  voucher_digest text,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (btrim(voucher_digest)<>''),
  CHECK (state IN ('held', 'applied', 'released')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.redemption IS 'Penggunaan voucher pada pesanan';
CREATE TABLE pos.discount_allocation (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  sale_line_id uuid NOT NULL,
  redemption_id uuid,
  approval_id uuid,
  amount bigint NOT NULL,
  rule_snapshot jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (amount>0)
);
COMMENT ON TABLE pos.discount_allocation IS 'Nilai diskon tiap sumber per baris';
CREATE TABLE pos.bill_part (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  part_no bigint NOT NULL,
  due bigint NOT NULL,
  paid bigint NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, order_id, part_no),
  UNIQUE (tenant_id, id, order_id),
  CHECK (paid<=due),
  CHECK (state<>'paid' OR paid=due),
  CHECK (part_no>0),
  CHECK (due>=0),
  CHECK (paid>=0),
  CHECK (state IN ('open', 'paid', 'void')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.bill_part IS 'Bagian tagihan dan nilai yang sudah tertutup';
CREATE TABLE pos.item_allocation (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  bill_part_id uuid NOT NULL,
  sale_line_id uuid NOT NULL,
  qty numeric(24,6) NOT NULL,
  net bigint NOT NULL,
  discount bigint NOT NULL,
  tax bigint NOT NULL,
  service_fee bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, bill_part_id, sale_line_id),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric),
  CHECK (net>=0),
  CHECK (discount>=0),
  CHECK (tax>=0),
  CHECK (service_fee>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.item_allocation IS 'Rincian pembagian item dan pembulatan';
CREATE TABLE pos.receipt (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  operation_id uuid NOT NULL,
  shift_id uuid NOT NULL,
  device_epoch_id uuid NOT NULL,
  seq bigint NOT NULL,
  receipt_no text NOT NULL,
  receipt_template_id uuid NOT NULL,
  snapshot jsonb NOT NULL,
  issued_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, operation_id),
  UNIQUE (tenant_id, receipt_no),
  UNIQUE (tenant_id, device_epoch_id, seq),
  UNIQUE (tenant_id, order_id),
  CHECK (seq>0),
  CHECK (btrim(receipt_no)<>'')
);
COMMENT ON TABLE pos.receipt IS 'Struk permanen yang dapat dicetak ulang';
CREATE TABLE pos.merchant_account (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  merchant_ref text NOT NULL,
  environment text NOT NULL,
  active boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, provider, merchant_ref, environment),
  CHECK (btrim(provider)<>''),
  CHECK (btrim(merchant_ref)<>''),
  CHECK (environment IN ('live', 'sandbox')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.merchant_account IS 'Identitas merchant per kanal';
CREATE TABLE pos.payment_attempt (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  bill_part_id uuid NOT NULL,
  merchant_account_id uuid NOT NULL,
  operation_id uuid NOT NULL,
  provider_ref text NOT NULL,
  amount bigint NOT NULL,
  state text NOT NULL,
  expires_at timestamptz,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, operation_id),
  UNIQUE (tenant_id, merchant_account_id, provider_ref),
  UNIQUE (tenant_id, id, merchant_account_id),
  CHECK (btrim(provider_ref)<>''),
  CHECK (amount>0),
  CHECK (state IN ('created', 'pending', 'unknown', 'succeeded', 'failed', 'expired', 'cancelled')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.payment_attempt IS 'Niat QR yang menunggu verifikasi';
CREATE TABLE pos.provider_inbox (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  merchant_account_id uuid NOT NULL,
  payment_attempt_id uuid,
  event_key text NOT NULL,
  event_type text NOT NULL,
  transaction_id text NOT NULL,
  verified_at timestamptz NOT NULL,
  payload_digest text NOT NULL,
  redacted jsonb NOT NULL,
  processed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, merchant_account_id, event_key),
  CHECK (btrim(event_key)<>''),
  CHECK (btrim(event_type)<>''),
  CHECK (btrim(transaction_id)<>''),
  CHECK (btrim(payload_digest)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.provider_inbox IS 'Notifikasi terverifikasi sebelum efek bisnis';
CREATE TABLE pos.payment (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  operation_id uuid NOT NULL,
  shift_id uuid,
  payment_attempt_id uuid,
  merchant_account_id uuid,
  transaction_id text,
  channel text NOT NULL,
  amount bigint NOT NULL,
  allocated bigint NOT NULL,
  tendered bigint,
  change_due bigint,
  received_at timestamptz NOT NULL,
  state text NOT NULL,
  refunded bigint NOT NULL,
  held_refund bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, operation_id),
  UNIQUE (tenant_id, id, merchant_account_id),
  CHECK (allocated<=amount),
  CHECK (refunded+held_refund<=amount),
  CHECK ((merchant_account_id IS NULL)=(transaction_id IS NULL)),
  CHECK (channel<>'qris' OR (merchant_account_id IS NOT NULL AND payment_attempt_id IS NOT NULL)),
  CHECK ((channel='cash' AND shift_id IS NOT NULL AND tendered IS NOT NULL AND change_due IS NOT NULL AND tendered=amount+change_due) OR (channel<>'cash' AND tendered IS NULL AND change_due IS NULL)),
  CHECK (btrim(transaction_id)<>''),
  CHECK (channel IN ('cash', 'qris', 'edc', 'transfer')),
  CHECK (amount>0),
  CHECK (allocated>=0),
  CHECK (tendered>=0),
  CHECK (change_due>=0),
  CHECK (state IN ('unapplied', 'partial', 'applied')),
  CHECK (refunded>=0),
  CHECK (held_refund>=0),
  CHECK (version>0),
  CHECK (payment_attempt_id IS NULL OR merchant_account_id IS NOT NULL)
);
COMMENT ON TABLE pos.payment IS 'Dana aktual termasuk penerimaan tanpa alokasi';
CREATE TABLE pos.payment_allocation (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL,
  bill_part_id uuid NOT NULL,
  amount bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, payment_id, bill_part_id),
  CHECK (amount>0)
);
COMMENT ON TABLE pos.payment_allocation IS 'Bagian penerimaan untuk satu tagihan';
CREATE TABLE pos.tender_evidence (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL,
  merchant_account_id uuid NOT NULL,
  terminal_ref text NOT NULL,
  trace_ref text NOT NULL,
  attachment_link_id uuid,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, merchant_account_id, terminal_ref, trace_ref),
  CHECK (btrim(terminal_ref)<>''),
  CHECK (btrim(trace_ref)<>'')
);
COMMENT ON TABLE pos.tender_evidence IS 'Nomor bukti terminal eksternal';
CREATE TABLE pos.cash_move (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL,
  document_id uuid NOT NULL,
  operation_id uuid NOT NULL,
  line_no bigint NOT NULL,
  direction text NOT NULL,
  category text NOT NULL,
  amount bigint NOT NULL,
  payment_id uuid,
  refund_id uuid,
  approval_use_id uuid,
  attachment_link_id uuid,
  reversal_id uuid,
  occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, operation_id, line_no),
  CHECK (num_nonnulls(payment_id,refund_id)<=1),
  CHECK (line_no>0),
  CHECK (direction IN ('in', 'out')),
  CHECK (btrim(category)<>''),
  CHECK (amount>0)
);
COMMENT ON TABLE pos.cash_move IS 'Arus laci bertanda arah dan sumber';
CREATE TABLE pos.return_case (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  order_id uuid NOT NULL,
  approval_id uuid,
  state text NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id),
  UNIQUE (tenant_id, id, order_id),
  CHECK (state IN ('requested', 'inspected', 'approved', 'disposed', 'rejected')),
  CHECK (btrim(reason)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.return_case IS 'Permintaan dan hasil inspeksi';
CREATE TABLE pos.return_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  return_case_id uuid NOT NULL,
  sale_line_id uuid NOT NULL,
  qty numeric(24,6) NOT NULL,
  net bigint NOT NULL,
  disposition text NOT NULL,
  stock_location_id uuid,
  inspected_by_id uuid,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, return_case_id, sale_line_id, disposition),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric),
  CHECK (net>=0),
  CHECK (disposition IN ('pending', 'restock', 'quarantine', 'service', 'declined')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.return_line IS 'Unit dan nilai yang diminta kembali';
CREATE TABLE pos.refund (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  return_case_id uuid,
  approval_id uuid NOT NULL,
  operation_id uuid NOT NULL,
  amount bigint NOT NULL,
  state text NOT NULL,
  shift_id uuid,
  provider_ref text,
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id),
  UNIQUE (tenant_id, operation_id),
  CHECK (amount>0),
  CHECK (state IN ('requested', 'approved', 'submitted', 'pending', 'succeeded', 'failed', 'rejected')),
  CHECK (btrim(provider_ref)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.refund IS 'Pengembalian dana dan keputusan kanal';
CREATE TABLE pos.refund_allocation (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  refund_id uuid NOT NULL,
  payment_id uuid NOT NULL,
  amount bigint NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, refund_id, payment_id),
  CHECK (amount>0),
  CHECK (state IN ('held', 'released', 'refunded')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.refund_allocation IS 'Alokasi dana tertahan atau dikembalikan';
CREATE TABLE pos.payout_batch (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  merchant_account_id uuid NOT NULL,
  batch_ref text NOT NULL,
  digest text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, merchant_account_id, batch_ref),
  UNIQUE (tenant_id, merchant_account_id, digest),
  CHECK (ends_at>starts_at),
  CHECK (btrim(batch_ref)<>''),
  CHECK (btrim(digest)<>''),
  CHECK (state IN ('received', 'matched', 'disputed')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.payout_batch IS 'Berkas pencairan dan rentang waktu';
CREATE TABLE pos.payout_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  payout_batch_id uuid NOT NULL,
  line_ref text NOT NULL,
  payment_id uuid,
  refund_id uuid,
  gross bigint NOT NULL,
  net bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, payout_batch_id, line_ref),
  CHECK (num_nonnulls(payment_id,refund_id)<=1),
  CHECK (btrim(line_ref)<>'')
);
COMMENT ON TABLE pos.payout_line IS 'Baris pencairan per referensi';
CREATE TABLE pos.fee_component (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  payout_line_id uuid NOT NULL,
  code text NOT NULL,
  amount bigint NOT NULL,
  rate numeric(24,6),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, payout_line_id, code),
  CHECK (btrim(code)<>''),
  CHECK (rate>=0),
  CHECK (rate<>'NaN'::numeric)
);
COMMENT ON TABLE pos.fee_component IS 'Potongan aktual dan dasar perhitungan';
CREATE TABLE pos.bank_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  bank_account_ref text NOT NULL,
  external_ref text NOT NULL,
  booked_on date NOT NULL,
  amount bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, bank_account_ref, external_ref),
  CHECK (btrim(bank_account_ref)<>''),
  CHECK (btrim(external_ref)<>'')
);
COMMENT ON TABLE pos.bank_line IS 'Baris rekening tujuan';
CREATE TABLE pos.bank_match (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  bank_line_id uuid NOT NULL,
  payout_batch_id uuid NOT NULL,
  amount bigint NOT NULL,
  matched_by_id uuid NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, bank_line_id, payout_batch_id),
  CHECK (state IN ('matched', 'reversed')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.bank_match IS 'Pencocokan parsial dan selisih';
CREATE TABLE pos.customer (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  member_no text NOT NULL,
  display_name text NOT NULL,
  contact_ref text,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, member_no),
  CHECK (btrim(member_no)<>''),
  CHECK (btrim(display_name)<>''),
  CHECK (btrim(contact_ref)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.customer IS 'Profil pelanggan opsional';
CREATE TABLE pos.consent (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL,
  purpose text NOT NULL,
  revision bigint NOT NULL,
  allowed boolean NOT NULL,
  occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, customer_id, purpose, revision),
  CHECK (btrim(purpose)<>''),
  CHECK (revision>0)
);
COMMENT ON TABLE pos.consent IS 'Catatan izin dan penarikan per tujuan';
CREATE TABLE pos.points_ledger (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL,
  operation_id uuid NOT NULL,
  order_id uuid,
  line_no bigint NOT NULL,
  delta bigint NOT NULL,
  expires_at timestamptz,
  source_id uuid,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, operation_id, line_no),
  CHECK (delta<>0),
  CHECK (line_no>0)
);
COMMENT ON TABLE pos.points_ledger IS 'Poin diterima, dipakai atau dibalik';
CREATE TABLE pos.points_balance (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL,
  available bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, customer_id),
  CHECK (available>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.points_balance IS 'Proyeksi poin tersedia';
CREATE TABLE pos.preorder (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  due_at timestamptz,
  deposit_ledger_id uuid,
  attachment_link_id uuid,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, order_id),
  CHECK (state IN ('open', 'ready', 'delivered', 'cancelled')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.preorder IS 'Pesanan inden dengan rencana serah';
CREATE TABLE pos.serial_assignment (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  serial_unit_id uuid NOT NULL,
  sale_line_id uuid NOT NULL,
  assigned_at timestamptz NOT NULL,
  returned_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (returned_at>=assigned_at),
  CHECK (version>0)
);
COMMENT ON TABLE pos.serial_assignment IS 'Riwayat seri di tangan pelanggan';
CREATE TABLE pos.warranty (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  serial_assignment_id uuid NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  terms jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, serial_assignment_id),
  CHECK (ends_at>starts_at),
  CHECK (version>0)
);
COMMENT ON TABLE pos.warranty IS 'Masa garansi setelah serah';
CREATE TABLE pos.trade_in_receipt (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  order_id uuid NOT NULL,
  variant_id uuid NOT NULL,
  serial_unit_id uuid,
  approval_id uuid NOT NULL,
  amount bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id),
  CHECK (amount>=0)
);
COMMENT ON TABLE pos.trade_in_receipt IS 'Penerimaan tukar tambah yang dinilai';
CREATE TABLE pos.recipe_version (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  variant_id uuid NOT NULL,
  revision bigint NOT NULL,
  yield_qty numeric(24,6) NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, variant_id, revision),
  CHECK (revision>0),
  CHECK (yield_qty>0),
  CHECK (yield_qty<>'NaN'::numeric),
  CHECK (state IN ('draft', 'live', 'retired')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.recipe_version IS 'Resep per hasil standar';
CREATE TABLE pos.ingredient_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  recipe_version_id uuid NOT NULL,
  line_no bigint NOT NULL,
  variant_id uuid NOT NULL,
  qty numeric(24,6) NOT NULL,
  child_id uuid,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, recipe_version_id, line_no),
  CHECK (child_id<>recipe_version_id),
  CHECK (line_no>0),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric)
);
COMMENT ON TABLE pos.ingredient_line IS 'Kebutuhan bahan atau subresep';
CREATE TABLE pos.modifier_rule (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  recipe_version_id uuid NOT NULL,
  group_code text NOT NULL,
  min_count bigint NOT NULL,
  max_count bigint NOT NULL,
  options jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, recipe_version_id, group_code),
  CHECK (min_count<=max_count),
  CHECK (btrim(group_code)<>''),
  CHECK (min_count>=0),
  CHECK (max_count>0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.modifier_rule IS 'Opsi tambahan dan batas pilihan';
CREATE TABLE pos.station (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, code),
  CHECK (btrim(code)<>''),
  CHECK (btrim(name)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.station IS 'Stasiun dapur atau bar';
CREATE TABLE pos.kitchen_ticket (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  station_id uuid NOT NULL,
  order_id uuid NOT NULL,
  revision bigint NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, station_id, order_id, revision),
  UNIQUE (tenant_id, id, order_id),
  CHECK (revision>0),
  CHECK (state IN ('queued', 'preparing', 'ready', 'served', 'cancelled')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.kitchen_ticket IS 'Revisi per stasiun dan pesanan';
CREATE TABLE pos.kitchen_ticket_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  kitchen_ticket_id uuid NOT NULL,
  sale_line_id uuid NOT NULL,
  recipe_version_id uuid,
  line_no bigint NOT NULL,
  options jsonb NOT NULL,
  qty numeric(24,6) NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, kitchen_ticket_id, line_no),
  CHECK (line_no>0),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric),
  CHECK (state IN ('queued', 'started', 'ready', 'served', 'waste', 'cancelled')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.kitchen_ticket_line IS 'Baris produksi dan snapshot pilihan';
CREATE TABLE pos.ingredient_issue (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  kitchen_ticket_line_id uuid NOT NULL,
  variant_id uuid NOT NULL,
  consumption_id uuid NOT NULL,
  stock_move_id uuid NOT NULL,
  stock_balance_id uuid NOT NULL,
  qty numeric(24,6) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, consumption_id, variant_id, stock_balance_id),
  UNIQUE (tenant_id, stock_move_id),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric)
);
COMMENT ON TABLE pos.ingredient_issue IS 'Debit bahan saat mulai produksi';
CREATE TABLE pos.production_batch (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  recipe_version_id uuid NOT NULL,
  planned numeric(24,6) NOT NULL,
  actual numeric(24,6),
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id),
  CHECK (planned>0),
  CHECK (planned<>'NaN'::numeric),
  CHECK (actual>=0),
  CHECK (actual<>'NaN'::numeric),
  CHECK (state IN ('draft', 'started', 'completed', 'void')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.production_batch IS 'Batch produksi dengan catatan hasil';
CREATE TABLE pos.material_issue (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  production_batch_id uuid NOT NULL,
  stock_move_id uuid NOT NULL,
  qty numeric(24,6) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, stock_move_id),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric)
);
COMMENT ON TABLE pos.material_issue IS 'Bahan dikeluarkan ke batch';
CREATE TABLE pos.output_lot (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  production_batch_id uuid NOT NULL,
  lot_id uuid NOT NULL,
  stock_move_id uuid NOT NULL,
  qty numeric(24,6) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, stock_move_id),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric)
);
COMMENT ON TABLE pos.output_lot IS 'Hasil layak per lot';
CREATE TABLE pos.waste_line (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  production_batch_id uuid,
  ingredient_issue_id uuid,
  variant_id uuid NOT NULL,
  qty numeric(24,6) NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (num_nonnulls(production_batch_id,ingredient_issue_id)=1),
  CHECK (qty>0),
  CHECK (qty<>'NaN'::numeric),
  CHECK (btrim(reason)<>'')
);
COMMENT ON TABLE pos.waste_line IS 'Sisa produksi atau reklasifikasi bahan';
CREATE TABLE pos.dining_table (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  code text NOT NULL,
  capacity bigint NOT NULL,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, code),
  CHECK (btrim(code)<>''),
  CHECK (capacity>0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.dining_table IS 'Meja fisik';
CREATE TABLE pos.table_session (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  dining_table_id uuid NOT NULL,
  order_id uuid NOT NULL,
  opened_at timestamptz NOT NULL,
  closed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (closed_at>=opened_at),
  CHECK (version>0)
);
COMMENT ON TABLE pos.table_session IS 'Pemakaian meja selama layanan';
CREATE TABLE pos.fulfillment (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL,
  method text NOT NULL,
  state text NOT NULL,
  due_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (btrim(method)<>''),
  CHECK (state IN ('waiting', 'preparing', 'ready', 'assigned', 'delivered', 'cancelled')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.fulfillment IS 'Status penyerahan terpisah dari pembayaran';
CREATE TABLE pos.dispatch_attempt (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  fulfillment_id uuid NOT NULL,
  attempt_no bigint NOT NULL,
  courier_ref text NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, fulfillment_id, attempt_no),
  CHECK (attempt_no>0),
  CHECK (btrim(courier_ref)<>''),
  CHECK (state IN ('offered', 'accepted', 'rejected', 'cancelled', 'completed')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.dispatch_attempt IS 'Percobaan penugasan kurir';
CREATE TABLE pos.handover_evidence (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  fulfillment_id uuid NOT NULL,
  dispatch_attempt_id uuid,
  attachment_link_id uuid,
  received_ref text NOT NULL,
  handed_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, fulfillment_id),
  CHECK (btrim(received_ref)<>'')
);
COMMENT ON TABLE pos.handover_evidence IS 'Bukti serah pesanan';
CREATE TABLE pos.resource (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  code text NOT NULL,
  kind text NOT NULL,
  staff_id uuid,
  archived_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, code),
  UNIQUE (tenant_id, id, outlet_id),
  CHECK (btrim(code)<>''),
  CHECK (kind IN ('staff', 'chair', 'room', 'equipment')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.resource IS 'Petugas atau fasilitas yang dapat dipesan';
CREATE TABLE pos.booking (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  service_id uuid NOT NULL,
  customer_id uuid,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  timezone text NOT NULL,
  hold_until timestamptz,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, id, outlet_id),
  CHECK (ends_at>starts_at),
  CHECK (state<>'held' OR hold_until IS NOT NULL),
  CHECK (btrim(timezone)<>''),
  CHECK (state IN ('held', 'confirmed', 'working', 'completed', 'cancelled', 'expired', 'no_show')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.booking IS 'Janji layanan dan batas penahanan';
CREATE TABLE pos.resource_slot (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  booking_id uuid NOT NULL,
  resource_id uuid NOT NULL,
  starts_at timestamptz NOT NULL,
  blocked_until timestamptz NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, booking_id, resource_id),
  CHECK (blocked_until>starts_at),
  CHECK (state IN ('held', 'confirmed', 'in_service', 'released')),
  CHECK (version>0),
  EXCLUDE USING gist (tenant_id WITH =, resource_id WITH =, tstzrange(starts_at, blocked_until, '[)') WITH &&) WHERE (state IN ('held','confirmed','in_service'))
);
COMMENT ON TABLE pos.resource_slot IS 'Satu interval per sumber termasuk jeda';
CREATE TABLE pos.waitlist_entry (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  outlet_id uuid NOT NULL,
  customer_id uuid,
  ticket_no text NOT NULL,
  business_date date NOT NULL,
  booking_id uuid,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, outlet_id, business_date, ticket_no),
  CHECK (btrim(ticket_no)<>''),
  CHECK (state IN ('waiting', 'called', 'served', 'left')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.waitlist_entry IS 'Antrean pelanggan atau nomor tamu';
CREATE TABLE pos.work_order (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  order_id uuid NOT NULL,
  booking_id uuid,
  claim_digest text,
  due_at timestamptz,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, document_id),
  CHECK (btrim(claim_digest)<>''),
  CHECK (state IN ('received', 'assigned', 'working', 'qc', 'ready', 'delivered', 'cancelled')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.work_order IS 'Pekerjaan jasa dan saldo saat serah';
CREATE TABLE pos.work_event (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL,
  seq bigint NOT NULL,
  staff_id uuid NOT NULL,
  event_type text NOT NULL,
  data jsonb NOT NULL,
  approval_id uuid,
  occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, work_order_id, seq),
  CHECK (seq>0),
  CHECK (btrim(event_type)<>'')
);
COMMENT ON TABLE pos.work_event IS 'Perubahan proses, petugas dan revisi harga';
CREATE TABLE pos.inspection (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL,
  round_no bigint NOT NULL,
  checked_by_id uuid NOT NULL,
  passed boolean NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, work_order_id, round_no),
  CHECK (round_no>0),
  CHECK (btrim(notes)<>'')
);
COMMENT ON TABLE pos.inspection IS 'Hasil pemeriksaan kualitas';
CREATE TABLE pos.claim_redemption (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL,
  handled_by_id uuid NOT NULL,
  attachment_link_id uuid,
  claimed_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, work_order_id)
);
COMMENT ON TABLE pos.claim_redemption IS 'Pengambilan yang telah diverifikasi';
CREATE TABLE pos.deposit_ledger (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  document_id uuid NOT NULL,
  payment_id uuid,
  refund_id uuid,
  customer_id uuid,
  work_order_id uuid,
  delta bigint NOT NULL,
  source_id uuid,
  operation_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, operation_id),
  CHECK ((delta>0 AND payment_id IS NOT NULL AND refund_id IS NULL AND source_id IS NULL) OR (delta<0 AND source_id IS NOT NULL)),
  CHECK (num_nonnulls(payment_id,refund_id,source_id)>=1)
);
COMMENT ON TABLE pos.deposit_ledger IS 'Dana diterima atau koreksi DP';
CREATE TABLE pos.deposit_balance (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  deposit_ledger_id uuid NOT NULL,
  original bigint NOT NULL,
  remaining bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, deposit_ledger_id),
  CHECK (remaining<=original),
  CHECK (original>0),
  CHECK (remaining>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.deposit_balance IS 'Saldo DP yang masih dapat dialokasikan atau dikoreksi';
CREATE TABLE pos.deposit_allocation (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  deposit_ledger_id uuid NOT NULL,
  work_order_id uuid,
  bill_part_id uuid NOT NULL,
  amount bigint NOT NULL,
  operation_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, operation_id, deposit_ledger_id, bill_part_id),
  CHECK (amount>0)
);
COMMENT ON TABLE pos.deposit_allocation IS 'Pemakaian DP terhadap tagihan';
CREATE TABLE pos.package_entitlement (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL,
  sale_line_id uuid NOT NULL,
  total_units bigint NOT NULL,
  used_units bigint NOT NULL,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, sale_line_id),
  CHECK (used_units<=total_units),
  CHECK (total_units>0),
  CHECK (used_units>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.package_entitlement IS 'Hak sesi pelanggan';
CREATE TABLE pos.package_usage (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  package_entitlement_id uuid NOT NULL,
  work_order_id uuid NOT NULL,
  units bigint NOT NULL,
  operation_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, package_entitlement_id, work_order_id),
  UNIQUE (tenant_id, operation_id),
  CHECK (units>0)
);
COMMENT ON TABLE pos.package_usage IS 'Pemakaian hak sesi per pekerjaan';
CREATE TABLE pos.commission_rule (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  code text NOT NULL,
  revision bigint NOT NULL,
  rate numeric(24,6) NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  basis text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, code, revision),
  CHECK (ends_at>starts_at),
  CHECK (rate<=1),
  CHECK (btrim(code)<>''),
  CHECK (revision>0),
  CHECK (rate>=0),
  CHECK (rate<>'NaN'::numeric),
  CHECK (btrim(basis)<>''),
  CHECK (version>0),
  EXCLUDE USING gist (tenant_id WITH =, code WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&)
);
COMMENT ON TABLE pos.commission_rule IS 'Aturan komisi dan masa berlaku';
CREATE TABLE pos.contribution (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  work_order_id uuid NOT NULL,
  sale_line_id uuid NOT NULL,
  staff_id uuid NOT NULL,
  weight numeric(24,6) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, sale_line_id, staff_id),
  CHECK (weight<=1),
  CHECK (weight>0),
  CHECK (weight<>'NaN'::numeric),
  CHECK (version>0)
);
COMMENT ON TABLE pos.contribution IS 'Bobot kerja tiap staf per baris';
CREATE TABLE pos.commission_run (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  period_start date NOT NULL,
  period_end date NOT NULL,
  approval_id uuid,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (period_end>=period_start),
  CHECK (state IN ('draft', 'approved', 'paid')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.commission_run IS 'Periode persetujuan komisi';
CREATE TABLE pos.commission_entry (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  commission_run_id uuid NOT NULL,
  work_order_id uuid NOT NULL,
  contribution_id uuid NOT NULL,
  commission_rule_id uuid NOT NULL,
  kind text NOT NULL,
  amount bigint NOT NULL,
  reversal_id uuid,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, contribution_id, commission_rule_id, kind, commission_run_id),
  CHECK (btrim(kind)<>'')
);
COMMENT ON TABLE pos.commission_entry IS 'Hak komisi dan koreksi periode berikut';
CREATE TABLE pos.subscription (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  plan_code text NOT NULL,
  state text NOT NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz,
  next_plan text,
  change_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (ends_at>starts_at),
  CHECK (btrim(plan_code)<>''),
  CHECK (state IN ('trial', 'active', 'grace', 'readonly', 'archived')),
  CHECK (btrim(next_plan)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.subscription IS 'Paket aktif dan transisi terjadwal';
CREATE TABLE pos.platform_invoice (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  subscription_id uuid NOT NULL,
  invoice_no text NOT NULL,
  amount bigint NOT NULL,
  due_at timestamptz NOT NULL,
  paid_at timestamptz,
  provider_ref text,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, invoice_no),
  CHECK (btrim(invoice_no)<>''),
  CHECK (amount>=0),
  CHECK (btrim(provider_ref)<>''),
  CHECK (state IN ('open', 'paid', 'void', 'overdue')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.platform_invoice IS 'Tagihan SaaS terpisah dari uang toko';
CREATE TABLE pos.entitlement (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  subscription_id uuid NOT NULL,
  feature_code text NOT NULL,
  quota bigint,
  enabled boolean NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, subscription_id, feature_code),
  CHECK (btrim(feature_code)<>''),
  CHECK (quota>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.entitlement IS 'Hak fitur dan batas per paket';
CREATE TABLE pos.quota_usage (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  entitlement_id uuid NOT NULL,
  period_key text NOT NULL,
  used bigint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, entitlement_id, period_key),
  CHECK (btrim(period_key)<>''),
  CHECK (used>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.quota_usage IS 'Pemakaian sumber daya pada periode';
CREATE TABLE pos.support_ticket (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  ticket_no text NOT NULL,
  opened_by_id uuid NOT NULL,
  reason text NOT NULL,
  state text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, ticket_no),
  CHECK (btrim(ticket_no)<>''),
  CHECK (btrim(reason)<>''),
  CHECK (state IN ('open', 'working', 'closed')),
  CHECK (version>0)
);
COMMENT ON TABLE pos.support_ticket IS 'Permintaan bantuan merchant';
CREATE TABLE pos.access_grant (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  support_ticket_id uuid NOT NULL,
  operator_ref text NOT NULL,
  approved_by_id uuid NOT NULL,
  scope jsonb NOT NULL,
  starts_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (expires_at>starts_at),
  CHECK (btrim(operator_ref)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.access_grant IS 'Izin berbatas waktu bagi operator';
CREATE TABLE pos.access_audit (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  access_grant_id uuid NOT NULL,
  action text NOT NULL,
  target_ref text NOT NULL,
  occurred_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (btrim(action)<>''),
  CHECK (btrim(target_ref)<>'')
);
COMMENT ON TABLE pos.access_audit IS 'Akses operator pada data merchant';
CREATE TABLE pos.report_job (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  requested_by_id uuid NOT NULL,
  outlet_id uuid,
  report_key text NOT NULL,
  filters jsonb NOT NULL,
  as_of timestamptz NOT NULL,
  watermark jsonb NOT NULL,
  state text NOT NULL,
  file_key text,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (btrim(report_key)<>''),
  CHECK (state IN ('queued', 'running', 'ready', 'failed', 'expired')),
  CHECK (btrim(file_key)<>''),
  CHECK (version>0)
);
COMMENT ON TABLE pos.report_job IS 'Permintaan ekspor dengan cakupan izin';
CREATE TABLE pos.projection_cursor (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  projection text NOT NULL,
  partition_key text NOT NULL,
  watermark bigint NOT NULL,
  processed_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  UNIQUE (tenant_id, projection, partition_key),
  CHECK (btrim(projection)<>''),
  CHECK (btrim(partition_key)<>''),
  CHECK (watermark>=0),
  CHECK (version>0)
);
COMMENT ON TABLE pos.projection_cursor IS 'Batas baca proyeksi per partisi';
CREATE TABLE pos.file_grant (
  tenant_id uuid NOT NULL,
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  report_job_id uuid NOT NULL,
  membership_id uuid NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  version bigint NOT NULL DEFAULT 1,
  PRIMARY KEY (tenant_id, id),
  FOREIGN KEY (tenant_id) REFERENCES pos.tenant(id),
  CHECK (version>0)
);
COMMENT ON TABLE pos.file_grant IS 'Hak unduh sementara per staf';
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.tenant FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.tenant ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.tenant FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.tenant USING (id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.onboarding_step FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.onboarding_step ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.onboarding_step FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.onboarding_step USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.membership FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.membership ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.membership FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.membership USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.outlet FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.outlet ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.outlet FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.outlet USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.outlet_policy ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.outlet_policy FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.outlet_policy ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.outlet_policy FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.outlet_policy USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.role_assignment ADD FOREIGN KEY (tenant_id, membership_id) REFERENCES pos.membership (tenant_id, id);
ALTER TABLE pos.role_assignment ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE UNIQUE INDEX ix_role_assignment_1 ON pos.role_assignment (tenant_id, membership_id, role_code, outlet_id) WHERE revoked_at IS NULL AND outlet_id IS NOT NULL;
CREATE UNIQUE INDEX ix_role_assignment_2 ON pos.role_assignment (tenant_id, membership_id, role_code) WHERE revoked_at IS NULL AND outlet_id IS NULL;
CREATE INDEX ix_role_assignment_3 ON pos.role_assignment (tenant_id, membership_id);
CREATE INDEX ix_role_assignment_4 ON pos.role_assignment (tenant_id, outlet_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.role_assignment FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.role_assignment ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.role_assignment FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.role_assignment USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.session_revocation ADD FOREIGN KEY (tenant_id, membership_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_session_revocation_1 ON pos.session_revocation (tenant_id, membership_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.session_revocation FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.session_revocation ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.session_revocation FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.session_revocation USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.approval ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.approval ADD FOREIGN KEY (tenant_id, requester_id) REFERENCES pos.membership (tenant_id, id);
ALTER TABLE pos.approval ADD FOREIGN KEY (tenant_id, approver_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_approval_1 ON pos.approval (tenant_id, document_id);
CREATE INDEX ix_approval_2 ON pos.approval (tenant_id, requester_id);
CREATE INDEX ix_approval_3 ON pos.approval (tenant_id, approver_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.approval FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.approval ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.approval FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.approval USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.approval_use ADD FOREIGN KEY (tenant_id, approval_id) REFERENCES pos.approval (tenant_id, id);
ALTER TABLE pos.approval_use ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
ALTER TABLE pos.approval_use ADD FOREIGN KEY (tenant_id, used_by_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_approval_use_1 ON pos.approval_use (tenant_id, operation_id);
CREATE INDEX ix_approval_use_2 ON pos.approval_use (tenant_id, used_by_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.approval_use FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.approval_use ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.approval_use FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.approval_use USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.register ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.register FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.register ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.register FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.register USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.drawer ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.drawer FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.drawer ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.drawer FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.drawer USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.device FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.device ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.device FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.device USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.pair_token ADD FOREIGN KEY (tenant_id, register_id) REFERENCES pos.register (tenant_id, id);
CREATE INDEX ix_pair_token_1 ON pos.pair_token (tenant_id, register_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.pair_token FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.pair_token ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.pair_token FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.pair_token USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.device_binding ADD FOREIGN KEY (tenant_id, device_id) REFERENCES pos.device (tenant_id, id);
ALTER TABLE pos.device_binding ADD FOREIGN KEY (tenant_id, register_id, outlet_id) REFERENCES pos.register (tenant_id, id, outlet_id);
ALTER TABLE pos.device_binding ADD FOREIGN KEY (tenant_id, drawer_id, outlet_id) REFERENCES pos.drawer (tenant_id, id, outlet_id);
ALTER TABLE pos.device_binding ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
ALTER TABLE pos.device_binding ADD FOREIGN KEY (tenant_id, pair_token_id, register_id) REFERENCES pos.pair_token (tenant_id, id, register_id);
CREATE UNIQUE INDEX ix_device_binding_1 ON pos.device_binding (tenant_id, device_id) WHERE unpaired_at IS NULL;
CREATE UNIQUE INDEX ix_device_binding_2 ON pos.device_binding (tenant_id, register_id) WHERE unpaired_at IS NULL;
CREATE UNIQUE INDEX ix_device_binding_3 ON pos.device_binding (tenant_id, drawer_id) WHERE unpaired_at IS NULL;
CREATE INDEX ix_device_binding_4 ON pos.device_binding (tenant_id, device_id);
CREATE INDEX ix_device_binding_5 ON pos.device_binding (tenant_id, register_id);
CREATE INDEX ix_device_binding_6 ON pos.device_binding (tenant_id, drawer_id);
CREATE INDEX ix_device_binding_7 ON pos.device_binding (tenant_id, outlet_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.device_binding FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.device_binding ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.device_binding FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.device_binding USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.device_epoch ADD FOREIGN KEY (tenant_id, binding_id, device_id, register_id, drawer_id, outlet_id) REFERENCES pos.device_binding (tenant_id, id, device_id, register_id, drawer_id, outlet_id);
ALTER TABLE pos.device_epoch ADD FOREIGN KEY (tenant_id, device_id) REFERENCES pos.device (tenant_id, id);
ALTER TABLE pos.device_epoch ADD FOREIGN KEY (tenant_id, register_id) REFERENCES pos.register (tenant_id, id);
ALTER TABLE pos.device_epoch ADD FOREIGN KEY (tenant_id, drawer_id) REFERENCES pos.drawer (tenant_id, id);
ALTER TABLE pos.device_epoch ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE UNIQUE INDEX ix_device_epoch_1 ON pos.device_epoch (tenant_id, binding_id) WHERE closed_at IS NULL;
CREATE INDEX ix_device_epoch_2 ON pos.device_epoch (tenant_id, binding_id);
CREATE INDEX ix_device_epoch_3 ON pos.device_epoch (tenant_id, drawer_id);
CREATE INDEX ix_device_epoch_4 ON pos.device_epoch (tenant_id, outlet_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.device_epoch FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.device_epoch ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.device_epoch FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.device_epoch USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.shift ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
ALTER TABLE pos.shift ADD FOREIGN KEY (tenant_id, register_id) REFERENCES pos.register (tenant_id, id);
ALTER TABLE pos.shift ADD FOREIGN KEY (tenant_id, drawer_id) REFERENCES pos.drawer (tenant_id, id);
ALTER TABLE pos.shift ADD FOREIGN KEY (tenant_id, device_epoch_id, register_id, drawer_id, outlet_id) REFERENCES pos.device_epoch (tenant_id, id, register_id, drawer_id, outlet_id);
ALTER TABLE pos.shift ADD FOREIGN KEY (tenant_id, cashier_id) REFERENCES pos.membership (tenant_id, id);
CREATE UNIQUE INDEX ix_shift_1 ON pos.shift (tenant_id, register_id) WHERE state IN ('open','counting','review');
CREATE UNIQUE INDEX ix_shift_2 ON pos.shift (tenant_id, drawer_id) WHERE state IN ('open','counting','review');
CREATE INDEX ix_shift_3 ON pos.shift (tenant_id, outlet_id, business_date);
CREATE INDEX ix_shift_4 ON pos.shift (tenant_id, register_id);
CREATE INDEX ix_shift_5 ON pos.shift (tenant_id, drawer_id);
CREATE INDEX ix_shift_6 ON pos.shift (tenant_id, device_epoch_id);
CREATE INDEX ix_shift_7 ON pos.shift (tenant_id, cashier_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.shift FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.shift ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.shift FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.shift USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.opening_count ADD FOREIGN KEY (tenant_id, shift_id) REFERENCES pos.shift (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.opening_count FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.opening_count ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.opening_count FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.opening_count USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.closing_count ADD FOREIGN KEY (tenant_id, shift_id) REFERENCES pos.shift (tenant_id, id);
ALTER TABLE pos.closing_count ADD FOREIGN KEY (tenant_id, counted_by_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_closing_count_1 ON pos.closing_count (tenant_id, counted_by_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.closing_count FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.closing_count ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.closing_count FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.closing_count USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.shift_close ADD FOREIGN KEY (tenant_id, shift_id) REFERENCES pos.shift (tenant_id, id);
ALTER TABLE pos.shift_close ADD FOREIGN KEY (tenant_id, reviewer_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_shift_close_1 ON pos.shift_close (tenant_id, reviewer_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.shift_close FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.shift_close ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.shift_close FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.shift_close USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.day_close ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
ALTER TABLE pos.day_close ADD FOREIGN KEY (tenant_id, closed_by_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_day_close_1 ON pos.day_close (tenant_id, closed_by_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.day_close FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.day_close ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.day_close FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.day_close USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.discrepancy ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.discrepancy ADD FOREIGN KEY (tenant_id, owner_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_discrepancy_1 ON pos.discrepancy (tenant_id, document_id);
CREATE INDEX ix_discrepancy_2 ON pos.discrepancy (tenant_id, owner_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.discrepancy FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.discrepancy ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.discrepancy FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.discrepancy USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.operation ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE INDEX ix_operation_1 ON pos.operation (tenant_id, outlet_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.operation FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.operation ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.operation FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.operation USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.document ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
ALTER TABLE pos.document ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE INDEX ix_document_1 ON pos.document (tenant_id, operation_id);
CREATE INDEX ix_document_2 ON pos.document (tenant_id, outlet_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.document FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.document ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.document FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.document USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.attachment_link ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.attachment_link ADD FOREIGN KEY (tenant_id, uploaded_by_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_attachment_link_1 ON pos.attachment_link (tenant_id, uploaded_by_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.attachment_link FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.attachment_link ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.attachment_link FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.attachment_link USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.audit_event ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
ALTER TABLE pos.audit_event ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.audit_event ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE INDEX ix_audit_event_1 ON pos.audit_event (tenant_id, outlet_id, occurred_at, id);
CREATE INDEX ix_audit_event_2 ON pos.audit_event (tenant_id, operation_id);
CREATE INDEX ix_audit_event_3 ON pos.audit_event (tenant_id, document_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.audit_event FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.audit_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.audit_event FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.audit_event USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.outbox ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
ALTER TABLE pos.outbox ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE INDEX ix_outbox_1 ON pos.outbox (tenant_id, next_attempt_at, id) WHERE state IN ('ready','leased');
CREATE INDEX ix_outbox_2 ON pos.outbox (tenant_id, operation_id);
CREATE INDEX ix_outbox_3 ON pos.outbox (tenant_id, outlet_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.outbox FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.outbox FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.outbox USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.consumer_inbox ADD FOREIGN KEY (tenant_id, outbox_id) REFERENCES pos.outbox (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.consumer_inbox FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.consumer_inbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.consumer_inbox FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.consumer_inbox USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.notification_job ADD FOREIGN KEY (tenant_id, audit_event_id) REFERENCES pos.audit_event (tenant_id, id);
CREATE INDEX ix_notification_job_1 ON pos.notification_job (tenant_id, next_attempt_at, id) WHERE state='queued';
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.notification_job FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.notification_job ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.notification_job FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.notification_job USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.delivery_attempt ADD FOREIGN KEY (tenant_id, notification_job_id) REFERENCES pos.notification_job (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.delivery_attempt FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.delivery_attempt ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.delivery_attempt FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.delivery_attempt USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE UNIQUE INDEX ix_catalog_version_1 ON pos.catalog_version (tenant_id) WHERE state='live';
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.catalog_version FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.catalog_version ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.catalog_version FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.catalog_version USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.import_batch ADD FOREIGN KEY (tenant_id, catalog_version_id) REFERENCES pos.catalog_version (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.import_batch FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.import_batch ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.import_batch FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.import_batch USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.import_row ADD FOREIGN KEY (tenant_id, import_batch_id) REFERENCES pos.import_batch (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.import_row FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.import_row ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.import_row FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.import_row USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.product FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.product ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.product FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.product USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.variant ADD FOREIGN KEY (tenant_id, product_id) REFERENCES pos.product (tenant_id, id);
CREATE INDEX ix_variant_1 ON pos.variant (tenant_id, product_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.variant FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.variant ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.variant FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.variant USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.catalog_item ADD FOREIGN KEY (tenant_id, catalog_version_id) REFERENCES pos.catalog_version (tenant_id, id);
ALTER TABLE pos.catalog_item ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
CREATE INDEX ix_catalog_item_1 ON pos.catalog_item (tenant_id, variant_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.catalog_item FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.catalog_item ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.catalog_item FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.catalog_item USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.unit_conversion ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.unit_conversion FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.unit_conversion ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.unit_conversion FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.unit_conversion USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.barcode ADD FOREIGN KEY (tenant_id, unit_conversion_id) REFERENCES pos.unit_conversion (tenant_id, id);
CREATE INDEX ix_barcode_1 ON pos.barcode (tenant_id, unit_conversion_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.barcode FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.barcode ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.barcode FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.barcode USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE UNIQUE INDEX ix_price_version_1 ON pos.price_version (tenant_id) WHERE state='live';
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.price_version FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.price_version ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.price_version FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.price_version USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.price_rule ADD FOREIGN KEY (tenant_id, price_version_id) REFERENCES pos.price_version (tenant_id, id);
ALTER TABLE pos.price_rule ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
ALTER TABLE pos.price_rule ADD FOREIGN KEY (tenant_id, unit_conversion_id) REFERENCES pos.unit_conversion (tenant_id, id);
CREATE INDEX ix_price_rule_1 ON pos.price_rule (tenant_id, price_version_id);
CREATE INDEX ix_price_rule_2 ON pos.price_rule (tenant_id, outlet_id);
CREATE INDEX ix_price_rule_3 ON pos.price_rule (tenant_id, unit_conversion_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.price_rule FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.price_rule ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.price_rule FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.price_rule USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.promotion FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.promotion ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.promotion FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.promotion USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.tax_rule ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.tax_rule FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.tax_rule ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.tax_rule FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.tax_rule USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.service_charge_rule ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.service_charge_rule FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.service_charge_rule ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.service_charge_rule FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.service_charge_rule USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.receipt_template ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.receipt_template FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.receipt_template ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.receipt_template FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.receipt_template USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.supplier FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.supplier ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.supplier FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.supplier USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.purchase_order ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.purchase_order ADD FOREIGN KEY (tenant_id, supplier_id) REFERENCES pos.supplier (tenant_id, id);
ALTER TABLE pos.purchase_order ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
ALTER TABLE pos.purchase_order ADD FOREIGN KEY (tenant_id, approval_id) REFERENCES pos.approval (tenant_id, id);
CREATE INDEX ix_purchase_order_1 ON pos.purchase_order (tenant_id, supplier_id);
CREATE INDEX ix_purchase_order_2 ON pos.purchase_order (tenant_id, outlet_id);
CREATE INDEX ix_purchase_order_3 ON pos.purchase_order (tenant_id, approval_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.purchase_order FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.purchase_order ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.purchase_order FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.purchase_order USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.po_line ADD FOREIGN KEY (tenant_id, purchase_order_id) REFERENCES pos.purchase_order (tenant_id, id);
ALTER TABLE pos.po_line ADD FOREIGN KEY (tenant_id, unit_conversion_id) REFERENCES pos.unit_conversion (tenant_id, id);
CREATE INDEX ix_po_line_1 ON pos.po_line (tenant_id, unit_conversion_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.po_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.po_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.po_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.po_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.goods_receipt ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.goods_receipt ADD FOREIGN KEY (tenant_id, purchase_order_id) REFERENCES pos.purchase_order (tenant_id, id);
ALTER TABLE pos.goods_receipt ADD FOREIGN KEY (tenant_id, stock_location_id) REFERENCES pos.stock_location (tenant_id, id);
CREATE INDEX ix_goods_receipt_1 ON pos.goods_receipt (tenant_id, stock_location_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.goods_receipt FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.goods_receipt ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.goods_receipt FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.goods_receipt USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.receipt_line ADD FOREIGN KEY (tenant_id, purchase_order_id) REFERENCES pos.purchase_order (tenant_id, id);
ALTER TABLE pos.receipt_line ADD FOREIGN KEY (tenant_id, goods_receipt_id, purchase_order_id) REFERENCES pos.goods_receipt (tenant_id, id, purchase_order_id);
ALTER TABLE pos.receipt_line ADD FOREIGN KEY (tenant_id, po_line_id, purchase_order_id) REFERENCES pos.po_line (tenant_id, id, purchase_order_id);
ALTER TABLE pos.receipt_line ADD FOREIGN KEY (tenant_id, lot_id) REFERENCES pos.lot (tenant_id, id);
CREATE INDEX ix_receipt_line_1 ON pos.receipt_line (tenant_id, purchase_order_id);
CREATE INDEX ix_receipt_line_2 ON pos.receipt_line (tenant_id, po_line_id);
CREATE INDEX ix_receipt_line_3 ON pos.receipt_line (tenant_id, lot_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.receipt_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.receipt_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.receipt_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.receipt_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.supplier_claim ADD FOREIGN KEY (tenant_id, receipt_line_id) REFERENCES pos.receipt_line (tenant_id, id);
ALTER TABLE pos.supplier_claim ADD FOREIGN KEY (tenant_id, replacement_id) REFERENCES pos.receipt_line (tenant_id, id);
CREATE INDEX ix_supplier_claim_1 ON pos.supplier_claim (tenant_id, receipt_line_id);
CREATE INDEX ix_supplier_claim_2 ON pos.supplier_claim (tenant_id, replacement_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.supplier_claim FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.supplier_claim ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.supplier_claim FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.supplier_claim USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.stock_location ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.stock_location FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.stock_location ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.stock_location FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.stock_location USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.lot ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
CREATE INDEX ix_lot_1 ON pos.lot (tenant_id, variant_id, expires_on, id) WHERE state='released';
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.lot FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.lot ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.lot FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.lot USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.serial_unit ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
ALTER TABLE pos.serial_unit ADD FOREIGN KEY (tenant_id, lot_id, variant_id) REFERENCES pos.lot (tenant_id, id, variant_id);
ALTER TABLE pos.serial_unit ADD FOREIGN KEY (tenant_id, stock_location_id) REFERENCES pos.stock_location (tenant_id, id);
CREATE INDEX ix_serial_unit_1 ON pos.serial_unit (tenant_id, lot_id);
CREATE INDEX ix_serial_unit_2 ON pos.serial_unit (tenant_id, stock_location_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.serial_unit FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.serial_unit ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.serial_unit FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.serial_unit USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.stock_balance ADD FOREIGN KEY (tenant_id, location_id) REFERENCES pos.stock_location (tenant_id, id);
ALTER TABLE pos.stock_balance ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
ALTER TABLE pos.stock_balance ADD FOREIGN KEY (tenant_id, lot_id, variant_id) REFERENCES pos.lot (tenant_id, id, variant_id);
CREATE UNIQUE INDEX ix_stock_balance_1 ON pos.stock_balance (tenant_id, location_id, variant_id) WHERE lot_id IS NULL;
CREATE UNIQUE INDEX ix_stock_balance_2 ON pos.stock_balance (tenant_id, location_id, variant_id, lot_id) WHERE lot_id IS NOT NULL;
CREATE INDEX ix_stock_balance_3 ON pos.stock_balance (tenant_id, location_id);
CREATE INDEX ix_stock_balance_4 ON pos.stock_balance (tenant_id, variant_id);
CREATE INDEX ix_stock_balance_5 ON pos.stock_balance (tenant_id, lot_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.stock_balance FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.stock_balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.stock_balance FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.stock_balance USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.stock_move ADD FOREIGN KEY (tenant_id, stock_balance_id, variant_id, location_id) REFERENCES pos.stock_balance (tenant_id, id, variant_id, location_id);
ALTER TABLE pos.stock_move ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
ALTER TABLE pos.stock_move ADD FOREIGN KEY (tenant_id, location_id) REFERENCES pos.stock_location (tenant_id, id);
ALTER TABLE pos.stock_move ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.stock_move ADD FOREIGN KEY (tenant_id, reversal_id) REFERENCES pos.stock_move (tenant_id, id);
CREATE UNIQUE INDEX ix_stock_move_1 ON pos.stock_move (tenant_id, reversal_id) WHERE reversal_id IS NOT NULL;
CREATE INDEX ix_stock_move_2 ON pos.stock_move (tenant_id, variant_id, location_id, occurred_at);
CREATE INDEX ix_stock_move_3 ON pos.stock_move (tenant_id, location_id);
CREATE INDEX ix_stock_move_4 ON pos.stock_move (tenant_id, reversal_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.stock_move FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.stock_move ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.stock_move FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.stock_move USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.stock_hold ADD FOREIGN KEY (tenant_id, stock_balance_id) REFERENCES pos.stock_balance (tenant_id, id);
ALTER TABLE pos.stock_hold ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
CREATE INDEX ix_stock_hold_1 ON pos.stock_hold (tenant_id, stock_balance_id);
CREATE INDEX ix_stock_hold_2 ON pos.stock_hold (tenant_id, document_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.stock_hold FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.stock_hold ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.stock_hold FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.stock_hold USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.stock_reservation ADD FOREIGN KEY (tenant_id, stock_balance_id) REFERENCES pos.stock_balance (tenant_id, id);
ALTER TABLE pos.stock_reservation ADD FOREIGN KEY (tenant_id, sale_line_id) REFERENCES pos.sale_line (tenant_id, id);
ALTER TABLE pos.stock_reservation ADD FOREIGN KEY (tenant_id, payment_attempt_id) REFERENCES pos.payment_attempt (tenant_id, id);
CREATE INDEX ix_stock_reservation_1 ON pos.stock_reservation (tenant_id, stock_balance_id);
CREATE INDEX ix_stock_reservation_2 ON pos.stock_reservation (tenant_id, sale_line_id);
CREATE INDEX ix_stock_reservation_3 ON pos.stock_reservation (tenant_id, payment_attempt_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.stock_reservation FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.stock_reservation ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.stock_reservation FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.stock_reservation USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.stock_count ADD FOREIGN KEY (tenant_id, stock_location_id) REFERENCES pos.stock_location (tenant_id, id);
ALTER TABLE pos.stock_count ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.stock_count ADD FOREIGN KEY (tenant_id, approval_id) REFERENCES pos.approval (tenant_id, id);
CREATE INDEX ix_stock_count_1 ON pos.stock_count (tenant_id, stock_location_id);
CREATE INDEX ix_stock_count_2 ON pos.stock_count (tenant_id, approval_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.stock_count FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.stock_count ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.stock_count FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.stock_count USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.count_line ADD FOREIGN KEY (tenant_id, stock_count_id) REFERENCES pos.stock_count (tenant_id, id);
ALTER TABLE pos.count_line ADD FOREIGN KEY (tenant_id, stock_balance_id) REFERENCES pos.stock_balance (tenant_id, id);
CREATE INDEX ix_count_line_1 ON pos.count_line (tenant_id, stock_balance_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.count_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.count_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.count_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.count_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.transfer ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.transfer ADD FOREIGN KEY (tenant_id, origin_id) REFERENCES pos.stock_location (tenant_id, id);
ALTER TABLE pos.transfer ADD FOREIGN KEY (tenant_id, destination_id) REFERENCES pos.stock_location (tenant_id, id);
ALTER TABLE pos.transfer ADD FOREIGN KEY (tenant_id, transit_id) REFERENCES pos.stock_location (tenant_id, id);
CREATE INDEX ix_transfer_1 ON pos.transfer (tenant_id, origin_id);
CREATE INDEX ix_transfer_2 ON pos.transfer (tenant_id, destination_id);
CREATE INDEX ix_transfer_3 ON pos.transfer (tenant_id, transit_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.transfer FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.transfer ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.transfer FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.transfer USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.transfer_line ADD FOREIGN KEY (tenant_id, transfer_id) REFERENCES pos.transfer (tenant_id, id);
ALTER TABLE pos.transfer_line ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
ALTER TABLE pos.transfer_line ADD FOREIGN KEY (tenant_id, lot_id, variant_id) REFERENCES pos.lot (tenant_id, id, variant_id);
CREATE INDEX ix_transfer_line_1 ON pos.transfer_line (tenant_id, variant_id);
CREATE INDEX ix_transfer_line_2 ON pos.transfer_line (tenant_id, lot_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.transfer_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.transfer_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.transfer_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.transfer_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.transfer_receipt ADD FOREIGN KEY (tenant_id, transfer_line_id) REFERENCES pos.transfer_line (tenant_id, id);
ALTER TABLE pos.transfer_receipt ADD FOREIGN KEY (tenant_id, received_by_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_transfer_receipt_1 ON pos.transfer_receipt (tenant_id, received_by_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.transfer_receipt FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.transfer_receipt ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.transfer_receipt FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.transfer_receipt USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.transit_balance ADD FOREIGN KEY (tenant_id, transfer_line_id) REFERENCES pos.transfer_line (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.transit_balance FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.transit_balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.transit_balance FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.transit_balance USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.offline_grant ADD FOREIGN KEY (tenant_id, device_epoch_id) REFERENCES pos.device_epoch (tenant_id, id);
ALTER TABLE pos.offline_grant ADD FOREIGN KEY (tenant_id, shift_id, device_epoch_id) REFERENCES pos.shift (tenant_id, id, device_epoch_id);
ALTER TABLE pos.offline_grant ADD FOREIGN KEY (tenant_id, catalog_version_id) REFERENCES pos.catalog_version (tenant_id, id);
ALTER TABLE pos.offline_grant ADD FOREIGN KEY (tenant_id, price_version_id) REFERENCES pos.price_version (tenant_id, id);
CREATE UNIQUE INDEX ix_offline_grant_1 ON pos.offline_grant (tenant_id, device_epoch_id) WHERE state IN ('active','draining');
CREATE INDEX ix_offline_grant_2 ON pos.offline_grant (tenant_id, device_epoch_id);
CREATE INDEX ix_offline_grant_3 ON pos.offline_grant (tenant_id, shift_id);
CREATE INDEX ix_offline_grant_4 ON pos.offline_grant (tenant_id, catalog_version_id);
CREATE INDEX ix_offline_grant_5 ON pos.offline_grant (tenant_id, price_version_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.offline_grant FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.offline_grant ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.offline_grant FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.offline_grant USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.grant_line ADD FOREIGN KEY (tenant_id, offline_grant_id) REFERENCES pos.offline_grant (tenant_id, id);
ALTER TABLE pos.grant_line ADD FOREIGN KEY (tenant_id, stock_balance_id) REFERENCES pos.stock_balance (tenant_id, id);
CREATE INDEX ix_grant_line_1 ON pos.grant_line (tenant_id, stock_balance_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.grant_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.grant_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.grant_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.grant_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.device_cursor ADD FOREIGN KEY (tenant_id, device_epoch_id) REFERENCES pos.device_epoch (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.device_cursor FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.device_cursor ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.device_cursor FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.device_cursor USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.sync_operation ADD FOREIGN KEY (tenant_id, device_id) REFERENCES pos.device (tenant_id, id);
ALTER TABLE pos.sync_operation ADD FOREIGN KEY (tenant_id, device_epoch_id, device_id, epoch) REFERENCES pos.device_epoch (tenant_id, id, device_id, epoch);
ALTER TABLE pos.sync_operation ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
ALTER TABLE pos.sync_operation ADD FOREIGN KEY (tenant_id, offline_grant_id, device_epoch_id) REFERENCES pos.offline_grant (tenant_id, id, device_epoch_id);
CREATE INDEX ix_sync_operation_1 ON pos.sync_operation (tenant_id, device_epoch_id, state, seq);
CREATE INDEX ix_sync_operation_2 ON pos.sync_operation (tenant_id, offline_grant_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.sync_operation FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.sync_operation ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.sync_operation FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.sync_operation USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.sales_order ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.sales_order ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
ALTER TABLE pos.sales_order ADD FOREIGN KEY (tenant_id, shift_id, outlet_id) REFERENCES pos.shift (tenant_id, id, outlet_id);
ALTER TABLE pos.sales_order ADD FOREIGN KEY (tenant_id, customer_id) REFERENCES pos.customer (tenant_id, id);
ALTER TABLE pos.sales_order ADD FOREIGN KEY (tenant_id, price_version_id) REFERENCES pos.price_version (tenant_id, id);
CREATE INDEX ix_sales_order_1 ON pos.sales_order (tenant_id, outlet_id, state, created_at);
CREATE INDEX ix_sales_order_2 ON pos.sales_order (tenant_id, shift_id);
CREATE INDEX ix_sales_order_3 ON pos.sales_order (tenant_id, customer_id);
CREATE INDEX ix_sales_order_4 ON pos.sales_order (tenant_id, price_version_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.sales_order FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.sales_order ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.sales_order FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.sales_order USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.sale_line ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
ALTER TABLE pos.sale_line ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
ALTER TABLE pos.sale_line ADD FOREIGN KEY (tenant_id, unit_conversion_id, variant_id) REFERENCES pos.unit_conversion (tenant_id, id, variant_id);
CREATE INDEX ix_sale_line_1 ON pos.sale_line (tenant_id, variant_id);
CREATE INDEX ix_sale_line_2 ON pos.sale_line (tenant_id, unit_conversion_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.sale_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.sale_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.sale_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.sale_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.order_snapshot ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.order_snapshot FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.order_snapshot ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.order_snapshot FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.order_snapshot USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.sale_line_lot ADD FOREIGN KEY (tenant_id, sale_line_id) REFERENCES pos.sale_line (tenant_id, id);
ALTER TABLE pos.sale_line_lot ADD FOREIGN KEY (tenant_id, lot_id) REFERENCES pos.lot (tenant_id, id);
ALTER TABLE pos.sale_line_lot ADD FOREIGN KEY (tenant_id, serial_unit_id) REFERENCES pos.serial_unit (tenant_id, id);
CREATE INDEX ix_sale_line_lot_1 ON pos.sale_line_lot (tenant_id, sale_line_id);
CREATE INDEX ix_sale_line_lot_2 ON pos.sale_line_lot (tenant_id, lot_id);
CREATE INDEX ix_sale_line_lot_3 ON pos.sale_line_lot (tenant_id, serial_unit_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.sale_line_lot FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.sale_line_lot ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.sale_line_lot FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.sale_line_lot USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.redemption ADD FOREIGN KEY (tenant_id, promotion_id) REFERENCES pos.promotion (tenant_id, id);
ALTER TABLE pos.redemption ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
CREATE UNIQUE INDEX ix_redemption_1 ON pos.redemption (tenant_id, promotion_id, voucher_digest) WHERE voucher_digest IS NOT NULL AND state<>'released';
CREATE INDEX ix_redemption_2 ON pos.redemption (tenant_id, promotion_id);
CREATE INDEX ix_redemption_3 ON pos.redemption (tenant_id, order_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.redemption FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.redemption ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.redemption FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.redemption USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.discount_allocation ADD FOREIGN KEY (tenant_id, sale_line_id) REFERENCES pos.sale_line (tenant_id, id);
ALTER TABLE pos.discount_allocation ADD FOREIGN KEY (tenant_id, redemption_id) REFERENCES pos.redemption (tenant_id, id);
ALTER TABLE pos.discount_allocation ADD FOREIGN KEY (tenant_id, approval_id) REFERENCES pos.approval (tenant_id, id);
CREATE INDEX ix_discount_allocation_1 ON pos.discount_allocation (tenant_id, sale_line_id);
CREATE INDEX ix_discount_allocation_2 ON pos.discount_allocation (tenant_id, redemption_id);
CREATE INDEX ix_discount_allocation_3 ON pos.discount_allocation (tenant_id, approval_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.discount_allocation FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.discount_allocation ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.discount_allocation FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.discount_allocation USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.bill_part ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.bill_part FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.bill_part ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.bill_part FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.bill_part USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.item_allocation ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
ALTER TABLE pos.item_allocation ADD FOREIGN KEY (tenant_id, bill_part_id, order_id) REFERENCES pos.bill_part (tenant_id, id, order_id);
ALTER TABLE pos.item_allocation ADD FOREIGN KEY (tenant_id, sale_line_id, order_id) REFERENCES pos.sale_line (tenant_id, id, order_id);
CREATE INDEX ix_item_allocation_1 ON pos.item_allocation (tenant_id, order_id);
CREATE INDEX ix_item_allocation_2 ON pos.item_allocation (tenant_id, sale_line_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.item_allocation FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.item_allocation ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.item_allocation FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.item_allocation USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.receipt ADD FOREIGN KEY (tenant_id, order_id, shift_id) REFERENCES pos.sales_order (tenant_id, id, shift_id);
ALTER TABLE pos.receipt ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
ALTER TABLE pos.receipt ADD FOREIGN KEY (tenant_id, shift_id, device_epoch_id) REFERENCES pos.shift (tenant_id, id, device_epoch_id);
ALTER TABLE pos.receipt ADD FOREIGN KEY (tenant_id, device_epoch_id) REFERENCES pos.device_epoch (tenant_id, id);
ALTER TABLE pos.receipt ADD FOREIGN KEY (tenant_id, receipt_template_id) REFERENCES pos.receipt_template (tenant_id, id);
CREATE INDEX ix_receipt_1 ON pos.receipt (tenant_id, shift_id);
CREATE INDEX ix_receipt_2 ON pos.receipt (tenant_id, receipt_template_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.receipt FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.receipt ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.receipt FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.receipt USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.merchant_account FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.merchant_account ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.merchant_account FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.merchant_account USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.payment_attempt ADD FOREIGN KEY (tenant_id, bill_part_id) REFERENCES pos.bill_part (tenant_id, id);
ALTER TABLE pos.payment_attempt ADD FOREIGN KEY (tenant_id, merchant_account_id) REFERENCES pos.merchant_account (tenant_id, id);
ALTER TABLE pos.payment_attempt ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
CREATE UNIQUE INDEX ix_payment_attempt_1 ON pos.payment_attempt (tenant_id, bill_part_id) WHERE state IN ('created','pending','unknown');
CREATE INDEX ix_payment_attempt_2 ON pos.payment_attempt (tenant_id, expires_at) WHERE state IN ('pending','unknown');
CREATE INDEX ix_payment_attempt_3 ON pos.payment_attempt (tenant_id, bill_part_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.payment_attempt FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.payment_attempt ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.payment_attempt FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.payment_attempt USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.provider_inbox ADD FOREIGN KEY (tenant_id, merchant_account_id) REFERENCES pos.merchant_account (tenant_id, id);
ALTER TABLE pos.provider_inbox ADD FOREIGN KEY (tenant_id, payment_attempt_id, merchant_account_id) REFERENCES pos.payment_attempt (tenant_id, id, merchant_account_id);
CREATE INDEX ix_provider_inbox_1 ON pos.provider_inbox (tenant_id, created_at) WHERE processed_at IS NULL;
CREATE INDEX ix_provider_inbox_2 ON pos.provider_inbox (tenant_id, payment_attempt_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.provider_inbox FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.provider_inbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.provider_inbox FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.provider_inbox USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.payment ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
ALTER TABLE pos.payment ADD FOREIGN KEY (tenant_id, shift_id) REFERENCES pos.shift (tenant_id, id);
ALTER TABLE pos.payment ADD FOREIGN KEY (tenant_id, payment_attempt_id, merchant_account_id) REFERENCES pos.payment_attempt (tenant_id, id, merchant_account_id);
ALTER TABLE pos.payment ADD FOREIGN KEY (tenant_id, merchant_account_id) REFERENCES pos.merchant_account (tenant_id, id);
CREATE UNIQUE INDEX ix_payment_1 ON pos.payment (tenant_id, merchant_account_id, transaction_id) WHERE merchant_account_id IS NOT NULL;
CREATE UNIQUE INDEX ix_payment_2 ON pos.payment (tenant_id, payment_attempt_id) WHERE payment_attempt_id IS NOT NULL;
CREATE INDEX ix_payment_3 ON pos.payment (tenant_id, received_at, id);
CREATE INDEX ix_payment_4 ON pos.payment (tenant_id, shift_id);
CREATE INDEX ix_payment_5 ON pos.payment (tenant_id, payment_attempt_id);
CREATE INDEX ix_payment_6 ON pos.payment (tenant_id, merchant_account_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.payment FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.payment ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.payment FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.payment USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.payment_allocation ADD FOREIGN KEY (tenant_id, payment_id) REFERENCES pos.payment (tenant_id, id);
ALTER TABLE pos.payment_allocation ADD FOREIGN KEY (tenant_id, bill_part_id) REFERENCES pos.bill_part (tenant_id, id);
CREATE INDEX ix_payment_allocation_1 ON pos.payment_allocation (tenant_id, bill_part_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.payment_allocation FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.payment_allocation ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.payment_allocation FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.payment_allocation USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.tender_evidence ADD FOREIGN KEY (tenant_id, payment_id, merchant_account_id) REFERENCES pos.payment (tenant_id, id, merchant_account_id);
ALTER TABLE pos.tender_evidence ADD FOREIGN KEY (tenant_id, merchant_account_id) REFERENCES pos.merchant_account (tenant_id, id);
ALTER TABLE pos.tender_evidence ADD FOREIGN KEY (tenant_id, attachment_link_id) REFERENCES pos.attachment_link (tenant_id, id);
CREATE INDEX ix_tender_evidence_1 ON pos.tender_evidence (tenant_id, payment_id);
CREATE INDEX ix_tender_evidence_2 ON pos.tender_evidence (tenant_id, attachment_link_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.tender_evidence FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.tender_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.tender_evidence FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.tender_evidence USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.cash_move ADD FOREIGN KEY (tenant_id, shift_id) REFERENCES pos.shift (tenant_id, id);
ALTER TABLE pos.cash_move ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.cash_move ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
ALTER TABLE pos.cash_move ADD FOREIGN KEY (tenant_id, payment_id) REFERENCES pos.payment (tenant_id, id);
ALTER TABLE pos.cash_move ADD FOREIGN KEY (tenant_id, refund_id) REFERENCES pos.refund (tenant_id, id);
ALTER TABLE pos.cash_move ADD FOREIGN KEY (tenant_id, approval_use_id) REFERENCES pos.approval_use (tenant_id, id);
ALTER TABLE pos.cash_move ADD FOREIGN KEY (tenant_id, attachment_link_id) REFERENCES pos.attachment_link (tenant_id, id);
ALTER TABLE pos.cash_move ADD FOREIGN KEY (tenant_id, reversal_id) REFERENCES pos.cash_move (tenant_id, id);
CREATE UNIQUE INDEX ix_cash_move_1 ON pos.cash_move (tenant_id, payment_id) WHERE payment_id IS NOT NULL AND reversal_id IS NULL;
CREATE UNIQUE INDEX ix_cash_move_2 ON pos.cash_move (tenant_id, refund_id) WHERE refund_id IS NOT NULL AND reversal_id IS NULL;
CREATE UNIQUE INDEX ix_cash_move_3 ON pos.cash_move (tenant_id, shift_id) WHERE category='opening' AND reversal_id IS NULL;
CREATE UNIQUE INDEX ix_cash_move_4 ON pos.cash_move (tenant_id, reversal_id) WHERE reversal_id IS NOT NULL;
CREATE INDEX ix_cash_move_5 ON pos.cash_move (tenant_id, shift_id);
CREATE INDEX ix_cash_move_6 ON pos.cash_move (tenant_id, document_id);
CREATE INDEX ix_cash_move_7 ON pos.cash_move (tenant_id, payment_id);
CREATE INDEX ix_cash_move_8 ON pos.cash_move (tenant_id, refund_id);
CREATE INDEX ix_cash_move_9 ON pos.cash_move (tenant_id, approval_use_id);
CREATE INDEX ix_cash_move_10 ON pos.cash_move (tenant_id, attachment_link_id);
CREATE INDEX ix_cash_move_11 ON pos.cash_move (tenant_id, reversal_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.cash_move FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.cash_move ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.cash_move FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.cash_move USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.return_case ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.return_case ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
ALTER TABLE pos.return_case ADD FOREIGN KEY (tenant_id, approval_id) REFERENCES pos.approval (tenant_id, id);
CREATE INDEX ix_return_case_1 ON pos.return_case (tenant_id, order_id);
CREATE INDEX ix_return_case_2 ON pos.return_case (tenant_id, approval_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.return_case FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.return_case ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.return_case FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.return_case USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.return_line ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
ALTER TABLE pos.return_line ADD FOREIGN KEY (tenant_id, return_case_id, order_id) REFERENCES pos.return_case (tenant_id, id, order_id);
ALTER TABLE pos.return_line ADD FOREIGN KEY (tenant_id, sale_line_id, order_id) REFERENCES pos.sale_line (tenant_id, id, order_id);
ALTER TABLE pos.return_line ADD FOREIGN KEY (tenant_id, stock_location_id) REFERENCES pos.stock_location (tenant_id, id);
ALTER TABLE pos.return_line ADD FOREIGN KEY (tenant_id, inspected_by_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_return_line_1 ON pos.return_line (tenant_id, order_id);
CREATE INDEX ix_return_line_2 ON pos.return_line (tenant_id, sale_line_id);
CREATE INDEX ix_return_line_3 ON pos.return_line (tenant_id, stock_location_id);
CREATE INDEX ix_return_line_4 ON pos.return_line (tenant_id, inspected_by_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.return_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.return_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.return_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.return_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.refund ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.refund ADD FOREIGN KEY (tenant_id, return_case_id) REFERENCES pos.return_case (tenant_id, id);
ALTER TABLE pos.refund ADD FOREIGN KEY (tenant_id, approval_id) REFERENCES pos.approval (tenant_id, id);
ALTER TABLE pos.refund ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
ALTER TABLE pos.refund ADD FOREIGN KEY (tenant_id, shift_id) REFERENCES pos.shift (tenant_id, id);
CREATE INDEX ix_refund_1 ON pos.refund (tenant_id, state, created_at);
CREATE INDEX ix_refund_2 ON pos.refund (tenant_id, return_case_id);
CREATE INDEX ix_refund_3 ON pos.refund (tenant_id, approval_id);
CREATE INDEX ix_refund_4 ON pos.refund (tenant_id, shift_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.refund FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.refund ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.refund FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.refund USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.refund_allocation ADD FOREIGN KEY (tenant_id, refund_id) REFERENCES pos.refund (tenant_id, id);
ALTER TABLE pos.refund_allocation ADD FOREIGN KEY (tenant_id, payment_id) REFERENCES pos.payment (tenant_id, id);
CREATE INDEX ix_refund_allocation_1 ON pos.refund_allocation (tenant_id, payment_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.refund_allocation FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.refund_allocation ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.refund_allocation FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.refund_allocation USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.payout_batch ADD FOREIGN KEY (tenant_id, merchant_account_id) REFERENCES pos.merchant_account (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.payout_batch FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.payout_batch ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.payout_batch FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.payout_batch USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.payout_line ADD FOREIGN KEY (tenant_id, payout_batch_id) REFERENCES pos.payout_batch (tenant_id, id);
ALTER TABLE pos.payout_line ADD FOREIGN KEY (tenant_id, payment_id) REFERENCES pos.payment (tenant_id, id);
ALTER TABLE pos.payout_line ADD FOREIGN KEY (tenant_id, refund_id) REFERENCES pos.refund (tenant_id, id);
CREATE INDEX ix_payout_line_1 ON pos.payout_line (tenant_id, payment_id);
CREATE INDEX ix_payout_line_2 ON pos.payout_line (tenant_id, refund_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.payout_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.payout_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.payout_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.payout_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.fee_component ADD FOREIGN KEY (tenant_id, payout_line_id) REFERENCES pos.payout_line (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.fee_component FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.fee_component ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.fee_component FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.fee_component USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.bank_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.bank_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.bank_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.bank_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.bank_match ADD FOREIGN KEY (tenant_id, bank_line_id) REFERENCES pos.bank_line (tenant_id, id);
ALTER TABLE pos.bank_match ADD FOREIGN KEY (tenant_id, payout_batch_id) REFERENCES pos.payout_batch (tenant_id, id);
ALTER TABLE pos.bank_match ADD FOREIGN KEY (tenant_id, matched_by_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_bank_match_1 ON pos.bank_match (tenant_id, payout_batch_id);
CREATE INDEX ix_bank_match_2 ON pos.bank_match (tenant_id, matched_by_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.bank_match FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.bank_match ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.bank_match FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.bank_match USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.customer FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.customer ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.customer FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.customer USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.consent ADD FOREIGN KEY (tenant_id, customer_id) REFERENCES pos.customer (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.consent FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.consent ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.consent FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.consent USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.points_ledger ADD FOREIGN KEY (tenant_id, customer_id) REFERENCES pos.customer (tenant_id, id);
ALTER TABLE pos.points_ledger ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
ALTER TABLE pos.points_ledger ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
ALTER TABLE pos.points_ledger ADD FOREIGN KEY (tenant_id, source_id) REFERENCES pos.points_ledger (tenant_id, id);
CREATE INDEX ix_points_ledger_1 ON pos.points_ledger (tenant_id, customer_id, expires_at);
CREATE INDEX ix_points_ledger_2 ON pos.points_ledger (tenant_id, order_id);
CREATE INDEX ix_points_ledger_3 ON pos.points_ledger (tenant_id, source_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.points_ledger FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.points_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.points_ledger FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.points_ledger USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.points_balance ADD FOREIGN KEY (tenant_id, customer_id) REFERENCES pos.customer (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.points_balance FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.points_balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.points_balance FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.points_balance USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.preorder ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
ALTER TABLE pos.preorder ADD FOREIGN KEY (tenant_id, deposit_ledger_id) REFERENCES pos.deposit_ledger (tenant_id, id);
ALTER TABLE pos.preorder ADD FOREIGN KEY (tenant_id, attachment_link_id) REFERENCES pos.attachment_link (tenant_id, id);
CREATE INDEX ix_preorder_1 ON pos.preorder (tenant_id, deposit_ledger_id);
CREATE INDEX ix_preorder_2 ON pos.preorder (tenant_id, attachment_link_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.preorder FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.preorder ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.preorder FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.preorder USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.serial_assignment ADD FOREIGN KEY (tenant_id, serial_unit_id) REFERENCES pos.serial_unit (tenant_id, id);
ALTER TABLE pos.serial_assignment ADD FOREIGN KEY (tenant_id, sale_line_id) REFERENCES pos.sale_line (tenant_id, id);
CREATE UNIQUE INDEX ix_serial_assignment_1 ON pos.serial_assignment (tenant_id, serial_unit_id) WHERE returned_at IS NULL;
CREATE INDEX ix_serial_assignment_2 ON pos.serial_assignment (tenant_id, serial_unit_id);
CREATE INDEX ix_serial_assignment_3 ON pos.serial_assignment (tenant_id, sale_line_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.serial_assignment FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.serial_assignment ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.serial_assignment FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.serial_assignment USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.warranty ADD FOREIGN KEY (tenant_id, serial_assignment_id) REFERENCES pos.serial_assignment (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.warranty FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.warranty ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.warranty FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.warranty USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.trade_in_receipt ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.trade_in_receipt ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
ALTER TABLE pos.trade_in_receipt ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
ALTER TABLE pos.trade_in_receipt ADD FOREIGN KEY (tenant_id, serial_unit_id) REFERENCES pos.serial_unit (tenant_id, id);
ALTER TABLE pos.trade_in_receipt ADD FOREIGN KEY (tenant_id, approval_id) REFERENCES pos.approval (tenant_id, id);
CREATE INDEX ix_trade_in_receipt_1 ON pos.trade_in_receipt (tenant_id, order_id);
CREATE INDEX ix_trade_in_receipt_2 ON pos.trade_in_receipt (tenant_id, variant_id);
CREATE INDEX ix_trade_in_receipt_3 ON pos.trade_in_receipt (tenant_id, serial_unit_id);
CREATE INDEX ix_trade_in_receipt_4 ON pos.trade_in_receipt (tenant_id, approval_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.trade_in_receipt FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.trade_in_receipt ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.trade_in_receipt FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.trade_in_receipt USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.recipe_version ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
CREATE UNIQUE INDEX ix_recipe_version_1 ON pos.recipe_version (tenant_id, variant_id) WHERE state='live';
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.recipe_version FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.recipe_version ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.recipe_version FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.recipe_version USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.ingredient_line ADD FOREIGN KEY (tenant_id, recipe_version_id) REFERENCES pos.recipe_version (tenant_id, id);
ALTER TABLE pos.ingredient_line ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
ALTER TABLE pos.ingredient_line ADD FOREIGN KEY (tenant_id, child_id) REFERENCES pos.recipe_version (tenant_id, id);
CREATE INDEX ix_ingredient_line_1 ON pos.ingredient_line (tenant_id, variant_id);
CREATE INDEX ix_ingredient_line_2 ON pos.ingredient_line (tenant_id, child_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.ingredient_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.ingredient_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.ingredient_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.ingredient_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.modifier_rule ADD FOREIGN KEY (tenant_id, recipe_version_id) REFERENCES pos.recipe_version (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.modifier_rule FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.modifier_rule ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.modifier_rule FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.modifier_rule USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.station ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.station FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.station ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.station FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.station USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.kitchen_ticket ADD FOREIGN KEY (tenant_id, station_id) REFERENCES pos.station (tenant_id, id);
ALTER TABLE pos.kitchen_ticket ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
CREATE INDEX ix_kitchen_ticket_1 ON pos.kitchen_ticket (tenant_id, station_id, state, created_at);
CREATE INDEX ix_kitchen_ticket_2 ON pos.kitchen_ticket (tenant_id, order_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.kitchen_ticket FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.kitchen_ticket ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.kitchen_ticket FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.kitchen_ticket USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.kitchen_ticket_line ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
ALTER TABLE pos.kitchen_ticket_line ADD FOREIGN KEY (tenant_id, kitchen_ticket_id, order_id) REFERENCES pos.kitchen_ticket (tenant_id, id, order_id);
ALTER TABLE pos.kitchen_ticket_line ADD FOREIGN KEY (tenant_id, sale_line_id, order_id) REFERENCES pos.sale_line (tenant_id, id, order_id);
ALTER TABLE pos.kitchen_ticket_line ADD FOREIGN KEY (tenant_id, recipe_version_id) REFERENCES pos.recipe_version (tenant_id, id);
CREATE INDEX ix_kitchen_ticket_line_1 ON pos.kitchen_ticket_line (tenant_id, order_id);
CREATE INDEX ix_kitchen_ticket_line_2 ON pos.kitchen_ticket_line (tenant_id, sale_line_id);
CREATE INDEX ix_kitchen_ticket_line_3 ON pos.kitchen_ticket_line (tenant_id, recipe_version_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.kitchen_ticket_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.kitchen_ticket_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.kitchen_ticket_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.kitchen_ticket_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.ingredient_issue ADD FOREIGN KEY (tenant_id, kitchen_ticket_line_id) REFERENCES pos.kitchen_ticket_line (tenant_id, id);
ALTER TABLE pos.ingredient_issue ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
ALTER TABLE pos.ingredient_issue ADD FOREIGN KEY (tenant_id, stock_move_id, stock_balance_id) REFERENCES pos.stock_move (tenant_id, id, stock_balance_id);
ALTER TABLE pos.ingredient_issue ADD FOREIGN KEY (tenant_id, stock_balance_id) REFERENCES pos.stock_balance (tenant_id, id);
CREATE INDEX ix_ingredient_issue_1 ON pos.ingredient_issue (tenant_id, kitchen_ticket_line_id);
CREATE INDEX ix_ingredient_issue_2 ON pos.ingredient_issue (tenant_id, variant_id);
CREATE INDEX ix_ingredient_issue_3 ON pos.ingredient_issue (tenant_id, stock_balance_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.ingredient_issue FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.ingredient_issue ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.ingredient_issue FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.ingredient_issue USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.production_batch ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.production_batch ADD FOREIGN KEY (tenant_id, recipe_version_id) REFERENCES pos.recipe_version (tenant_id, id);
CREATE INDEX ix_production_batch_1 ON pos.production_batch (tenant_id, recipe_version_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.production_batch FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.production_batch ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.production_batch FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.production_batch USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.material_issue ADD FOREIGN KEY (tenant_id, production_batch_id) REFERENCES pos.production_batch (tenant_id, id);
ALTER TABLE pos.material_issue ADD FOREIGN KEY (tenant_id, stock_move_id) REFERENCES pos.stock_move (tenant_id, id);
CREATE INDEX ix_material_issue_1 ON pos.material_issue (tenant_id, production_batch_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.material_issue FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.material_issue ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.material_issue FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.material_issue USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.output_lot ADD FOREIGN KEY (tenant_id, production_batch_id) REFERENCES pos.production_batch (tenant_id, id);
ALTER TABLE pos.output_lot ADD FOREIGN KEY (tenant_id, lot_id) REFERENCES pos.lot (tenant_id, id);
ALTER TABLE pos.output_lot ADD FOREIGN KEY (tenant_id, stock_move_id) REFERENCES pos.stock_move (tenant_id, id);
CREATE INDEX ix_output_lot_1 ON pos.output_lot (tenant_id, production_batch_id);
CREATE INDEX ix_output_lot_2 ON pos.output_lot (tenant_id, lot_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.output_lot FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.output_lot ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.output_lot FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.output_lot USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.waste_line ADD FOREIGN KEY (tenant_id, production_batch_id) REFERENCES pos.production_batch (tenant_id, id);
ALTER TABLE pos.waste_line ADD FOREIGN KEY (tenant_id, ingredient_issue_id) REFERENCES pos.ingredient_issue (tenant_id, id);
ALTER TABLE pos.waste_line ADD FOREIGN KEY (tenant_id, variant_id) REFERENCES pos.variant (tenant_id, id);
CREATE INDEX ix_waste_line_1 ON pos.waste_line (tenant_id, production_batch_id);
CREATE INDEX ix_waste_line_2 ON pos.waste_line (tenant_id, ingredient_issue_id);
CREATE INDEX ix_waste_line_3 ON pos.waste_line (tenant_id, variant_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.waste_line FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.waste_line ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.waste_line FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.waste_line USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.dining_table ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.dining_table FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.dining_table ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.dining_table FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.dining_table USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.table_session ADD FOREIGN KEY (tenant_id, dining_table_id) REFERENCES pos.dining_table (tenant_id, id);
ALTER TABLE pos.table_session ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
CREATE UNIQUE INDEX ix_table_session_1 ON pos.table_session (tenant_id, dining_table_id) WHERE closed_at IS NULL;
CREATE INDEX ix_table_session_2 ON pos.table_session (tenant_id, dining_table_id);
CREATE INDEX ix_table_session_3 ON pos.table_session (tenant_id, order_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.table_session FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.table_session ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.table_session FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.table_session USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.fulfillment ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
CREATE INDEX ix_fulfillment_1 ON pos.fulfillment (tenant_id, order_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.fulfillment FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.fulfillment ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.fulfillment FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.fulfillment USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.dispatch_attempt ADD FOREIGN KEY (tenant_id, fulfillment_id) REFERENCES pos.fulfillment (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.dispatch_attempt FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.dispatch_attempt ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.dispatch_attempt FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.dispatch_attempt USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.handover_evidence ADD FOREIGN KEY (tenant_id, fulfillment_id) REFERENCES pos.fulfillment (tenant_id, id);
ALTER TABLE pos.handover_evidence ADD FOREIGN KEY (tenant_id, dispatch_attempt_id) REFERENCES pos.dispatch_attempt (tenant_id, id);
ALTER TABLE pos.handover_evidence ADD FOREIGN KEY (tenant_id, attachment_link_id) REFERENCES pos.attachment_link (tenant_id, id);
CREATE INDEX ix_handover_evidence_1 ON pos.handover_evidence (tenant_id, dispatch_attempt_id);
CREATE INDEX ix_handover_evidence_2 ON pos.handover_evidence (tenant_id, attachment_link_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.handover_evidence FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.handover_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.handover_evidence FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.handover_evidence USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.resource ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
ALTER TABLE pos.resource ADD FOREIGN KEY (tenant_id, staff_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_resource_1 ON pos.resource (tenant_id, staff_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.resource FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.resource ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.resource FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.resource USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.booking ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
ALTER TABLE pos.booking ADD FOREIGN KEY (tenant_id, service_id) REFERENCES pos.variant (tenant_id, id);
ALTER TABLE pos.booking ADD FOREIGN KEY (tenant_id, customer_id) REFERENCES pos.customer (tenant_id, id);
CREATE INDEX ix_booking_1 ON pos.booking (tenant_id, outlet_id, starts_at);
CREATE INDEX ix_booking_2 ON pos.booking (tenant_id, service_id);
CREATE INDEX ix_booking_3 ON pos.booking (tenant_id, customer_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.booking FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.booking ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.booking FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.booking USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.resource_slot ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
ALTER TABLE pos.resource_slot ADD FOREIGN KEY (tenant_id, booking_id, outlet_id) REFERENCES pos.booking (tenant_id, id, outlet_id);
ALTER TABLE pos.resource_slot ADD FOREIGN KEY (tenant_id, resource_id, outlet_id) REFERENCES pos.resource (tenant_id, id, outlet_id);
CREATE INDEX ix_resource_slot_1 ON pos.resource_slot (tenant_id, resource_id, starts_at);
CREATE INDEX ix_resource_slot_2 ON pos.resource_slot (tenant_id, outlet_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.resource_slot FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.resource_slot ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.resource_slot FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.resource_slot USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.waitlist_entry ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
ALTER TABLE pos.waitlist_entry ADD FOREIGN KEY (tenant_id, customer_id) REFERENCES pos.customer (tenant_id, id);
ALTER TABLE pos.waitlist_entry ADD FOREIGN KEY (tenant_id, booking_id) REFERENCES pos.booking (tenant_id, id);
CREATE INDEX ix_waitlist_entry_1 ON pos.waitlist_entry (tenant_id, customer_id);
CREATE INDEX ix_waitlist_entry_2 ON pos.waitlist_entry (tenant_id, booking_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.waitlist_entry FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.waitlist_entry ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.waitlist_entry FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.waitlist_entry USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.work_order ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.work_order ADD FOREIGN KEY (tenant_id, order_id) REFERENCES pos.sales_order (tenant_id, id);
ALTER TABLE pos.work_order ADD FOREIGN KEY (tenant_id, booking_id) REFERENCES pos.booking (tenant_id, id);
CREATE INDEX ix_work_order_1 ON pos.work_order (tenant_id, state, due_at);
CREATE INDEX ix_work_order_2 ON pos.work_order (tenant_id, order_id);
CREATE INDEX ix_work_order_3 ON pos.work_order (tenant_id, booking_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.work_order FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.work_order ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.work_order FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.work_order USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.work_event ADD FOREIGN KEY (tenant_id, work_order_id) REFERENCES pos.work_order (tenant_id, id);
ALTER TABLE pos.work_event ADD FOREIGN KEY (tenant_id, staff_id) REFERENCES pos.membership (tenant_id, id);
ALTER TABLE pos.work_event ADD FOREIGN KEY (tenant_id, approval_id) REFERENCES pos.approval (tenant_id, id);
CREATE INDEX ix_work_event_1 ON pos.work_event (tenant_id, staff_id);
CREATE INDEX ix_work_event_2 ON pos.work_event (tenant_id, approval_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.work_event FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.work_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.work_event FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.work_event USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.inspection ADD FOREIGN KEY (tenant_id, work_order_id) REFERENCES pos.work_order (tenant_id, id);
ALTER TABLE pos.inspection ADD FOREIGN KEY (tenant_id, checked_by_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_inspection_1 ON pos.inspection (tenant_id, checked_by_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.inspection FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.inspection ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.inspection FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.inspection USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.claim_redemption ADD FOREIGN KEY (tenant_id, work_order_id) REFERENCES pos.work_order (tenant_id, id);
ALTER TABLE pos.claim_redemption ADD FOREIGN KEY (tenant_id, handled_by_id) REFERENCES pos.membership (tenant_id, id);
ALTER TABLE pos.claim_redemption ADD FOREIGN KEY (tenant_id, attachment_link_id) REFERENCES pos.attachment_link (tenant_id, id);
CREATE INDEX ix_claim_redemption_1 ON pos.claim_redemption (tenant_id, handled_by_id);
CREATE INDEX ix_claim_redemption_2 ON pos.claim_redemption (tenant_id, attachment_link_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.claim_redemption FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.claim_redemption ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.claim_redemption FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.claim_redemption USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.deposit_ledger ADD FOREIGN KEY (tenant_id, document_id) REFERENCES pos.document (tenant_id, id);
ALTER TABLE pos.deposit_ledger ADD FOREIGN KEY (tenant_id, payment_id) REFERENCES pos.payment (tenant_id, id);
ALTER TABLE pos.deposit_ledger ADD FOREIGN KEY (tenant_id, refund_id) REFERENCES pos.refund (tenant_id, id);
ALTER TABLE pos.deposit_ledger ADD FOREIGN KEY (tenant_id, customer_id) REFERENCES pos.customer (tenant_id, id);
ALTER TABLE pos.deposit_ledger ADD FOREIGN KEY (tenant_id, work_order_id) REFERENCES pos.work_order (tenant_id, id);
ALTER TABLE pos.deposit_ledger ADD FOREIGN KEY (tenant_id, source_id) REFERENCES pos.deposit_ledger (tenant_id, id);
ALTER TABLE pos.deposit_ledger ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
CREATE UNIQUE INDEX ix_deposit_ledger_1 ON pos.deposit_ledger (tenant_id, payment_id) WHERE payment_id IS NOT NULL AND delta>0;
CREATE INDEX ix_deposit_ledger_2 ON pos.deposit_ledger (tenant_id, document_id);
CREATE INDEX ix_deposit_ledger_3 ON pos.deposit_ledger (tenant_id, payment_id);
CREATE INDEX ix_deposit_ledger_4 ON pos.deposit_ledger (tenant_id, refund_id);
CREATE INDEX ix_deposit_ledger_5 ON pos.deposit_ledger (tenant_id, customer_id);
CREATE INDEX ix_deposit_ledger_6 ON pos.deposit_ledger (tenant_id, work_order_id);
CREATE INDEX ix_deposit_ledger_7 ON pos.deposit_ledger (tenant_id, source_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.deposit_ledger FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.deposit_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.deposit_ledger FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.deposit_ledger USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.deposit_balance ADD FOREIGN KEY (tenant_id, deposit_ledger_id) REFERENCES pos.deposit_ledger (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.deposit_balance FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.deposit_balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.deposit_balance FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.deposit_balance USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.deposit_allocation ADD FOREIGN KEY (tenant_id, deposit_ledger_id) REFERENCES pos.deposit_ledger (tenant_id, id);
ALTER TABLE pos.deposit_allocation ADD FOREIGN KEY (tenant_id, work_order_id) REFERENCES pos.work_order (tenant_id, id);
ALTER TABLE pos.deposit_allocation ADD FOREIGN KEY (tenant_id, bill_part_id) REFERENCES pos.bill_part (tenant_id, id);
ALTER TABLE pos.deposit_allocation ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
CREATE INDEX ix_deposit_allocation_1 ON pos.deposit_allocation (tenant_id, deposit_ledger_id);
CREATE INDEX ix_deposit_allocation_2 ON pos.deposit_allocation (tenant_id, work_order_id);
CREATE INDEX ix_deposit_allocation_3 ON pos.deposit_allocation (tenant_id, bill_part_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.deposit_allocation FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.deposit_allocation ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.deposit_allocation FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.deposit_allocation USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.package_entitlement ADD FOREIGN KEY (tenant_id, customer_id) REFERENCES pos.customer (tenant_id, id);
ALTER TABLE pos.package_entitlement ADD FOREIGN KEY (tenant_id, sale_line_id) REFERENCES pos.sale_line (tenant_id, id);
CREATE INDEX ix_package_entitlement_1 ON pos.package_entitlement (tenant_id, customer_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.package_entitlement FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.package_entitlement ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.package_entitlement FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.package_entitlement USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.package_usage ADD FOREIGN KEY (tenant_id, package_entitlement_id) REFERENCES pos.package_entitlement (tenant_id, id);
ALTER TABLE pos.package_usage ADD FOREIGN KEY (tenant_id, work_order_id) REFERENCES pos.work_order (tenant_id, id);
ALTER TABLE pos.package_usage ADD FOREIGN KEY (tenant_id, operation_id) REFERENCES pos.operation (tenant_id, id);
CREATE INDEX ix_package_usage_1 ON pos.package_usage (tenant_id, work_order_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.package_usage FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.package_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.package_usage FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.package_usage USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.commission_rule FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.commission_rule ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.commission_rule FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.commission_rule USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.contribution ADD FOREIGN KEY (tenant_id, work_order_id) REFERENCES pos.work_order (tenant_id, id);
ALTER TABLE pos.contribution ADD FOREIGN KEY (tenant_id, sale_line_id) REFERENCES pos.sale_line (tenant_id, id);
ALTER TABLE pos.contribution ADD FOREIGN KEY (tenant_id, staff_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_contribution_1 ON pos.contribution (tenant_id, work_order_id);
CREATE INDEX ix_contribution_2 ON pos.contribution (tenant_id, staff_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.contribution FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.contribution ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.contribution FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.contribution USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.commission_run ADD FOREIGN KEY (tenant_id, approval_id) REFERENCES pos.approval (tenant_id, id);
CREATE INDEX ix_commission_run_1 ON pos.commission_run (tenant_id, approval_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.commission_run FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.commission_run ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.commission_run FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.commission_run USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.commission_entry ADD FOREIGN KEY (tenant_id, commission_run_id) REFERENCES pos.commission_run (tenant_id, id);
ALTER TABLE pos.commission_entry ADD FOREIGN KEY (tenant_id, work_order_id) REFERENCES pos.work_order (tenant_id, id);
ALTER TABLE pos.commission_entry ADD FOREIGN KEY (tenant_id, contribution_id) REFERENCES pos.contribution (tenant_id, id);
ALTER TABLE pos.commission_entry ADD FOREIGN KEY (tenant_id, commission_rule_id) REFERENCES pos.commission_rule (tenant_id, id);
ALTER TABLE pos.commission_entry ADD FOREIGN KEY (tenant_id, reversal_id) REFERENCES pos.commission_entry (tenant_id, id);
CREATE UNIQUE INDEX ix_commission_entry_1 ON pos.commission_entry (tenant_id, contribution_id, commission_rule_id, kind) WHERE reversal_id IS NULL;
CREATE INDEX ix_commission_entry_2 ON pos.commission_entry (tenant_id, commission_run_id);
CREATE INDEX ix_commission_entry_3 ON pos.commission_entry (tenant_id, work_order_id);
CREATE INDEX ix_commission_entry_4 ON pos.commission_entry (tenant_id, commission_rule_id);
CREATE INDEX ix_commission_entry_5 ON pos.commission_entry (tenant_id, reversal_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.commission_entry FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.commission_entry ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.commission_entry FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.commission_entry USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE UNIQUE INDEX ix_subscription_1 ON pos.subscription (tenant_id) WHERE state<>'archived';
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.subscription FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.subscription ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.subscription FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.subscription USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.platform_invoice ADD FOREIGN KEY (tenant_id, subscription_id) REFERENCES pos.subscription (tenant_id, id);
CREATE UNIQUE INDEX ix_platform_invoice_1 ON pos.platform_invoice (tenant_id, provider_ref) WHERE provider_ref IS NOT NULL;
CREATE INDEX ix_platform_invoice_2 ON pos.platform_invoice (tenant_id, subscription_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.platform_invoice FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.platform_invoice ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.platform_invoice FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.platform_invoice USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.entitlement ADD FOREIGN KEY (tenant_id, subscription_id) REFERENCES pos.subscription (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.entitlement FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.entitlement ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.entitlement FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.entitlement USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.quota_usage ADD FOREIGN KEY (tenant_id, entitlement_id) REFERENCES pos.entitlement (tenant_id, id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.quota_usage FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.quota_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.quota_usage FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.quota_usage USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.support_ticket ADD FOREIGN KEY (tenant_id, opened_by_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_support_ticket_1 ON pos.support_ticket (tenant_id, opened_by_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.support_ticket FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.support_ticket ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.support_ticket FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.support_ticket USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.access_grant ADD FOREIGN KEY (tenant_id, support_ticket_id) REFERENCES pos.support_ticket (tenant_id, id);
ALTER TABLE pos.access_grant ADD FOREIGN KEY (tenant_id, approved_by_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_access_grant_1 ON pos.access_grant (tenant_id, support_ticket_id);
CREATE INDEX ix_access_grant_2 ON pos.access_grant (tenant_id, approved_by_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.access_grant FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.access_grant ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.access_grant FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.access_grant USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.access_audit ADD FOREIGN KEY (tenant_id, access_grant_id) REFERENCES pos.access_grant (tenant_id, id);
CREATE INDEX ix_access_audit_1 ON pos.access_audit (tenant_id, access_grant_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.access_audit FOR EACH ROW EXECUTE FUNCTION pos.guard_row('fixed');
ALTER TABLE pos.access_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.access_audit FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.access_audit USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.report_job ADD FOREIGN KEY (tenant_id, requested_by_id) REFERENCES pos.membership (tenant_id, id);
ALTER TABLE pos.report_job ADD FOREIGN KEY (tenant_id, outlet_id) REFERENCES pos.outlet (tenant_id, id);
CREATE INDEX ix_report_job_1 ON pos.report_job (tenant_id, requested_by_id);
CREATE INDEX ix_report_job_2 ON pos.report_job (tenant_id, outlet_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.report_job FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.report_job ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.report_job FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.report_job USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.projection_cursor FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.projection_cursor ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.projection_cursor FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.projection_cursor USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
ALTER TABLE pos.file_grant ADD FOREIGN KEY (tenant_id, report_job_id) REFERENCES pos.report_job (tenant_id, id);
ALTER TABLE pos.file_grant ADD FOREIGN KEY (tenant_id, membership_id) REFERENCES pos.membership (tenant_id, id);
CREATE INDEX ix_file_grant_1 ON pos.file_grant (tenant_id, report_job_id);
CREATE INDEX ix_file_grant_2 ON pos.file_grant (tenant_id, membership_id);
CREATE TRIGGER guard BEFORE UPDATE OR DELETE ON pos.file_grant FOR EACH ROW EXECUTE FUNCTION pos.guard_row('mutable');
ALTER TABLE pos.file_grant ENABLE ROW LEVEL SECURITY;
ALTER TABLE pos.file_grant FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_scope ON pos.file_grant USING (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid) WITH CHECK (tenant_id = nullif(current_setting('app.tenant_id',true),'')::uuid);
-- Every allocation must reserve both sides in the same transaction.
-- Counters are internal. Do not grant callers direct writes to the counters.
CREATE FUNCTION pos.allocate_funds() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog AS $$
DECLARE
  value_idr bigint;
BEGIN
  IF TG_TABLE_NAME = 'deposit_ledger' THEN
    IF NEW.delta < 0 THEN
      UPDATE pos.deposit_balance SET remaining=remaining+NEW.delta
       WHERE tenant_id=NEW.tenant_id AND deposit_ledger_id=NEW.source_id AND remaining+NEW.delta>=0;
      IF NOT FOUND THEN RAISE EXCEPTION 'deposit unavailable' USING ERRCODE='23514'; END IF;
      RETURN NEW;
    END IF;
    INSERT INTO pos.deposit_balance(tenant_id,deposit_ledger_id,original,remaining)
      VALUES(NEW.tenant_id,NEW.id,NEW.delta,NEW.delta);
    value_idr := NEW.delta;
  ELSE
    value_idr := NEW.amount;
  END IF;
  IF TG_TABLE_NAME IN ('payment_allocation','deposit_ledger') THEN
    UPDATE pos.payment
       SET allocated=allocated+value_idr,
           state=CASE WHEN allocated+value_idr=amount THEN 'applied' ELSE 'partial' END
     WHERE tenant_id=NEW.tenant_id AND id=NEW.payment_id
       AND value_idr>0 AND amount-allocated>=value_idr
       AND refunded=0 AND held_refund=0;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'payment unavailable' USING ERRCODE='23514';
    END IF;
  END IF;
  IF TG_TABLE_NAME = 'deposit_allocation' THEN
    UPDATE pos.deposit_balance SET remaining=remaining-value_idr
     WHERE tenant_id=NEW.tenant_id AND deposit_ledger_id=NEW.deposit_ledger_id AND remaining>=value_idr;
    IF NOT FOUND THEN RAISE EXCEPTION 'deposit unavailable' USING ERRCODE='23514'; END IF;
  END IF;
  IF TG_TABLE_NAME IN ('payment_allocation','deposit_allocation') THEN
    UPDATE pos.bill_part
       SET paid=paid+value_idr,
           state=CASE WHEN paid+value_idr=due THEN 'paid' ELSE 'open' END
     WHERE tenant_id=NEW.tenant_id AND id=NEW.bill_part_id AND state='open'
       AND value_idr>0 AND due-paid>=value_idr;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'bill unavailable' USING ERRCODE='23514';
    END IF;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION pos.allocate_funds() FROM PUBLIC;
CREATE TRIGGER apply_payment AFTER INSERT ON pos.payment_allocation
 FOR EACH ROW EXECUTE FUNCTION pos.allocate_funds();
CREATE TRIGGER recognize_deposit AFTER INSERT ON pos.deposit_ledger
 FOR EACH ROW EXECUTE FUNCTION pos.allocate_funds();
CREATE TRIGGER apply_deposit AFTER INSERT ON pos.deposit_allocation
 FOR EACH ROW EXECUTE FUNCTION pos.allocate_funds();

COMMIT;
