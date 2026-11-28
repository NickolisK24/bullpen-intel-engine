\set ON_ERROR_STOP on
BEGIN READ ONLY;
SET LOCAL search_path=pg_catalog,pg_temp;
\ir identity.sql
\ir marker.sql
DO $$ BEGIN
  IF current_user <> 'baseballos_v3_export' OR session_user <> current_user OR
     NOT EXISTS (SELECT FROM pg_roles WHERE rolname=current_user AND rolcanlogin
       AND rolvaliduntil BETWEEN now() AND now()+interval '7 hours') THEN
    RAISE EXCEPTION 'Dedicated time-limited login required';
  END IF;
END $$;
\ir privileges.sql
-- Exercise each SELECT without returning customer rows.
SELECT format('SELECT EXISTS (SELECT FROM public.%I LIMIT 1) AS readable',relname)
FROM pg_class WHERE relnamespace='public'::regnamespace AND relkind IN ('r','S') ORDER BY relname
\gexec
ROLLBACK;
