DO $$
BEGIN
  IF current_database() <> 'postgres' OR
     (SELECT system_identifier FROM pg_catalog.pg_control_system()) <> 7632885393857617092 THEN
    RAISE EXCEPTION 'Unexpected database or cluster';
  END IF;
END $$;
