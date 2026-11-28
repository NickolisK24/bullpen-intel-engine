-- Run psql from this package directory. Load metadata from the client only.
CREATE TEMP TABLE export_inventory (
  kind "char", name name PRIMARY KEY, rls boolean, forced boolean
) ON COMMIT DROP;
\copy pg_temp.export_inventory FROM 'inventory.tsv'
DO $$
BEGIN
  IF (SELECT array_agg(version_num::text) FROM public.alembic_version)
      IS DISTINCT FROM ARRAY['e241f709cd36'] THEN
    RAISE EXCEPTION 'Migration revision mismatch';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_temp.export_inventory i FULL JOIN (
      SELECT c.relname, c.relkind, c.relrowsecurity, c.relforcerowsecurity
      FROM pg_catalog.pg_class c JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
      WHERE n.nspname='public' AND c.relkind IN ('r','p','S','v','m','f')
    ) a ON a.relname=i.name
    WHERE (i.kind,i.rls,i.forced) IS DISTINCT FROM
          (a.relkind,a.relrowsecurity,a.relforcerowsecurity)
  ) OR EXISTS (
    SELECT FROM pg_class WHERE relnamespace IN
      ('roster_history_repair'::regnamespace,'transaction_history_repair'::regnamespace)
      AND relkind IN ('r','p','S','v','m','f')
  ) THEN RAISE EXCEPTION 'Export inventory mismatch'; END IF;
END $$;
