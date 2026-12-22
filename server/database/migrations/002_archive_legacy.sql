-- The original row stays accessible for audit. Older clients must restart on the new code.
CREATE FUNCTION meridian_reject_legacy_write() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Meridian Loop has migrated. Restart with the current application version.'
    USING ERRCODE = '55000';
END;
$$;

DO $$
BEGIN
  IF to_regclass('public.meridian_state') IS NOT NULL THEN
    CREATE TRIGGER meridian_state_archived
      BEFORE INSERT OR UPDATE OR DELETE OR TRUNCATE ON public.meridian_state
      FOR EACH STATEMENT EXECUTE FUNCTION meridian_reject_legacy_write();
  END IF;
END;
$$;
