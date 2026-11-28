DO $$
DECLARE r pg_roles%ROWTYPE;
BEGIN
  SELECT * INTO STRICT r FROM pg_roles WHERE rolname='baseballos_v3_export';
  IF r.rolsuper OR r.rolinherit OR r.rolcreaterole OR r.rolcreatedb OR r.rolreplication
     OR r.rolbypassrls OR EXISTS (SELECT FROM pg_auth_members WHERE member=r.oid OR roleid=r.oid)
     OR has_database_privilege(r.oid,current_database(),'CREATE')
     OR EXISTS (SELECT FROM pg_namespace WHERE has_schema_privilege(r.oid,oid,'CREATE')
       AND nspname !~ '^pg_(toast_)?temp_')
     OR NOT has_function_privilege(r.oid,'pg_catalog.pg_control_system()','EXECUTE')
     OR EXISTS (
       SELECT FROM pg_class c WHERE c.relnamespace='public'::regnamespace AND c.relkind='r'
         AND (NOT c.relrowsecurity OR NOT EXISTS (
           SELECT FROM pg_policy p WHERE p.polrelid=c.oid AND p.polname='baseballos_v3_export_read'
             AND p.polcmd='r' AND p.polpermissive AND p.polroles=ARRAY[r.oid]
             AND pg_get_expr(p.polqual,p.polrelid)='true'
         ) OR EXISTS (SELECT FROM pg_policy p WHERE p.polrelid=c.oid AND NOT p.polpermissive)))
     OR EXISTS (SELECT FROM pg_proc WHERE pronamespace IN
       ('roster_history_repair'::regnamespace,'transaction_history_repair'::regnamespace)
       AND has_function_privilege(r.oid,oid,'EXECUTE'))
     OR EXISTS (SELECT FROM pg_class WHERE relnamespace='public'::regnamespace
       AND ((relkind='r' AND (NOT has_table_privilege(r.oid,oid,'SELECT')
         OR has_table_privilege(r.oid,oid,'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER,MAINTAIN')
         OR has_any_column_privilege(r.oid,oid,'INSERT,UPDATE,REFERENCES')))
         OR (relkind='S' AND (NOT has_sequence_privilege(r.oid,oid,'SELECT')
         OR has_sequence_privilege(r.oid,oid,'USAGE,UPDATE'))))) THEN
    RAISE EXCEPTION 'Unsafe or incomplete export privileges';
  END IF;
END $$;
