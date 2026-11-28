\set ON_ERROR_STOP on
BEGIN;
SET LOCAL search_path=pg_catalog,pg_temp;
\ir identity.sql
\ir marker.sql
ALTER ROLE baseballos_v3_export NOLOGIN PASSWORD NULL;
COMMIT;
SELECT pg_terminate_backend(pid,5000) FROM pg_stat_activity WHERE usename='baseballos_v3_export';
BEGIN;
SET LOCAL search_path=pg_catalog,pg_temp;
SET LOCAL lock_timeout='1ms';
\ir identity.sql
\ir marker.sql
DO $$ BEGIN
  IF EXISTS (SELECT FROM pg_stat_activity WHERE usename='baseballos_v3_export') THEN
    RAISE EXCEPTION 'Export sessions still active';
  END IF;
END $$;
SELECT format('LOCK TABLE public.%I IN ACCESS EXCLUSIVE MODE NOWAIT',tablename)
FROM pg_policies WHERE schemaname='public' AND policyname='baseballos_v3_export_read'
AND roles=ARRAY['baseballos_v3_export']::name[] ORDER BY tablename
\gexec
SELECT format('DROP POLICY baseballos_v3_export_read ON public.%I',tablename)
FROM pg_policies WHERE schemaname='public' AND policyname='baseballos_v3_export_read'
AND roles=ARRAY['baseballos_v3_export']::name[] ORDER BY tablename
\gexec
REVOKE SELECT ON ALL TABLES IN SCHEMA public FROM baseballos_v3_export;
REVOKE SELECT ON ALL SEQUENCES IN SCHEMA public FROM baseballos_v3_export;
REVOKE USAGE ON SCHEMA public,roster_history_repair,transaction_history_repair FROM baseballos_v3_export;
REVOKE CONNECT ON DATABASE postgres FROM baseballos_v3_export;
DROP ROLE baseballos_v3_export;
COMMIT;
