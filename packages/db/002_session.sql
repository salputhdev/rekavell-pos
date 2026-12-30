BEGIN;
-- Auth metadata only. No grant on this table can establish membership.
CREATE TABLE public.pos_scope (
 session_id text NOT NULL REFERENCES public.session(id) ON DELETE CASCADE,
 request_key uuid NOT NULL, membership_id uuid NOT NULL, outlet_id uuid NOT NULL,
 tenant_id uuid NOT NULL, authz_version bigint NOT NULL CHECK(authz_version>0),
 seq bigint generated always as identity, PRIMARY KEY(session_id, request_key)
);
CREATE INDEX pos_scope_latest ON public.pos_scope(session_id,seq DESC);
GRANT SELECT,INSERT ON public.pos_scope TO pos_runtime;
GRANT USAGE ON SEQUENCE public.pos_scope_seq_seq TO pos_runtime;
COMMIT;
