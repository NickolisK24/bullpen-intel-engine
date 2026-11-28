DO $$ BEGIN
  IF shobj_description('baseballos_v3_export'::regrole,'pg_authid')
     IS DISTINCT FROM 'BaseballOS temporary source export e241f709cd36' THEN
    RAISE EXCEPTION 'Unexpected role identity';
  END IF;
END $$;
