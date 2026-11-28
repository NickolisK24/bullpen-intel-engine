\set ON_ERROR_STOP on
BEGIN;
SET LOCAL search_path=pg_catalog,pg_temp;
\ir identity.sql
\ir marker.sql
\ir privileges.sql
SELECT :'expires'::timestamptz > clock_timestamp() AND
       :'expires'::timestamptz <= clock_timestamp()+interval '7 hours' AS valid
\gset
\if :valid
SET LOCAL password_encryption = 'scram-sha-256';
DO $$ BEGIN
  IF (SELECT rolcanlogin FROM pg_roles WHERE rolname='baseballos_v3_export') THEN
    RAISE EXCEPTION 'Export login is already active';
  END IF;
END $$;
\password baseballos_v3_export
ALTER ROLE baseballos_v3_export LOGIN VALID UNTIL :'expires';
\else
DO $$ BEGIN RAISE EXCEPTION 'Invalid expiry'; END $$;
\endif
COMMIT;
