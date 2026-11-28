\set ON_ERROR_STOP on
BEGIN;
SET LOCAL search_path = pg_catalog, pg_temp;
SET LOCAL lock_timeout = '1ms';
\ir identity.sql
\ir inventory.sql
SELECT format('LOCK TABLE public.%I IN ACCESS EXCLUSIVE MODE NOWAIT',name)
FROM pg_temp.export_inventory WHERE kind='r' ORDER BY name
\gexec
DO $$ BEGIN
  IF EXISTS (SELECT FROM pg_policies WHERE schemaname='public') THEN
    RAISE EXCEPTION 'Unexpected existing public policy';
  END IF;
END $$;
CREATE ROLE baseballos_v3_export NOLOGIN NOSUPERUSER NOINHERIT NOCREATEDB
  NOCREATEROLE NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 4;
COMMENT ON ROLE baseballos_v3_export IS 'BaseballOS temporary source export e241f709cd36';
GRANT CONNECT ON DATABASE postgres TO baseballos_v3_export;
GRANT USAGE ON SCHEMA public, roster_history_repair, transaction_history_repair TO baseballos_v3_export;
SELECT format('GRANT SELECT ON %s public.%I TO baseballos_v3_export',
              CASE kind WHEN 'r' THEN 'TABLE' ELSE 'SEQUENCE' END,name)
FROM pg_temp.export_inventory ORDER BY name
\gexec
SELECT format('CREATE POLICY baseballos_v3_export_read ON public.%I FOR SELECT TO baseballos_v3_export USING (true)',name)
FROM pg_temp.export_inventory WHERE rls ORDER BY name
\gexec
\ir privileges.sql
COMMIT;
